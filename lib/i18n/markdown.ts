import { getPost } from "@/lib/blog/posts";
import { postToMarkdown } from "@/lib/blog/render";
import { getGuide } from "@/lib/guides/guides";
import { guideToMarkdown } from "@/lib/guides/markdown";
import { getSiteUrl } from "@/lib/site";
import { pageMarkdown } from "@/lib/pages/markdown";
import { LOCALE_INFO, isEnabled, localizedPath, markdownPathFor, pageForMarkdownPath, type Locale } from "./config";
import { lookup, quoteText, recordMiss } from "./catalog";
import { buildSegment, formatArg, parseTemplate, tokenize, type Part, type TemplateNode } from "./segments";
import { t } from "./messages";

/**
 * Markdown mirrors per locale (/es/blog/<slug>.md, /es/guides/<slug>.md): the English mirror of the same
 * page, translated line by line through the same catalogs. Tables keep their shape (one segment per
 * cell), link targets stay verbatim (site links move to the localized page when it exists), and machine
 * metadata values (dates, URLs) stay as they are.
 */

export function englishMarkdown(path: string): string | null {
  if (path === "/") return pageMarkdown("index");
  const [kind, slug] = path.split("/").filter(Boolean);
  if (kind === "blog" && slug) {
    const post = getPost(slug);
    return post ? postToMarkdown(post) : null;
  }
  if (kind === "guides" && slug) {
    const guide = getGuide(slug);
    return guide ? guideToMarkdown(guide) : null;
  }
  return null;
}

type MdTag = { open: string; close: string; atomic?: string };

/** Inline Markdown → parts with ICU tags for links, bold and code. */
function inlineParts(source: string, tags: MdTag[]): Part[] {
  const parts: Part[] = [];
  const re = /\[([^\]]*)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`/g;
  let last = 0;
  for (let match = re.exec(source); match; match = re.exec(source)) {
    if (match.index > last) parts.push(...tokenize(source.slice(last, match.index)));
    const g = tags.length;
    if (match[2] !== undefined) {
      tags.push({ open: "[", close: `](${match[2]})` });
      parts.push({ kind: "open", g }, ...tokenize(match[1]), { kind: "close", g });
    } else if (match[3] !== undefined) {
      tags.push({ open: "**", close: "**" });
      parts.push({ kind: "open", g }, ...tokenize(match[3]), { kind: "close", g });
    } else {
      tags.push({ open: "", close: "", atomic: match[0] });
      parts.push({ kind: "open", g }, { kind: "close", g });
    }
    last = match.index + match[0].length;
  }
  if (last < source.length) parts.push(...tokenize(source.slice(last)));
  return parts;
}

function translateInline(source: string, locale: Locale, path: string): string {
  if (!/\p{L}/u.test(source)) {
    return tokenize(source)
      .map((part) => (part.kind === "text" ? part.s : part.kind === "arg" ? formatArg(part.arg, locale) : ""))
      .join("");
  }
  const tags: MdTag[] = [];
  const segment = buildSegment(inlineParts(source, tags));
  const leading = source.match(/^\s*/)![0];
  const trailing = source.match(/\s*$/)![0];
  if (!segment.hasWords) return source;
  const template = lookup(locale, segment.key);
  // A whole-line link ("[label](url)", as in the home page's Markdown lists): the page translates the label on its own.
  const whole = template == null ? source.trim().match(/^\[([^\]]+)\]\(([^)\s]+)\)$/) : null;
  if (whole && lookup(locale, buildSegment(inlineParts(whole[1], [])).key) != null)
    return `${leading}[${translateInline(whole[1], locale, path)}](${whole[2]})${trailing}`;
  if (template == null) {
    recordMiss({ locale, key: segment.key, example: source.trim(), path, where: "md" });
    return source;
  }
  const render = (nodes: TemplateNode[]): string =>
    nodes
      .map((node) => {
        if (node.kind === "text") return node.s;
        if (node.kind === "arg") {
          const arg = segment.args[node.name];
          return arg ? formatArg(arg, locale, quoteText(locale, { path, where: "md" })) : "";
        }
        const tag = tags[node.g];
        if (!tag) return render(node.children);
        return tag.atomic ?? `${tag.open}${render(node.children)}${tag.close}`;
      })
      .join("");
  return `${leading}${render(parseTemplate(template))}${trailing}`;
}

function localizeUrls(markdown: string, locale: Locale): string {
  const site = getSiteUrl().replace(/[.]/g, "\\.");
  return markdown.replace(new RegExp(`${site}(/[^\\s)#?|]*)?`, "g"), (url, rawPath: string | undefined) => {
    const path = rawPath || "/";
    if (isEnabled(path, locale)) return url.replace(path === "/" ? /\/?$/ : path, localizedPath(path, locale));
    const md = path.endsWith(".md") ? pageForMarkdownPath(path) : null;
    if (md && isEnabled(md, locale) && markdownPathFor(md) === path) return url.replace(path, localizedPath(path, locale));
    return url;
  });
}

export function translateMarkdown(markdown: string, locale: Locale, path: string): string {
  const out: string[] = [];
  let fenced = false;
  for (const line of markdown.split("\n")) {
    if (/^```/.test(line)) {
      fenced = !fenced;
      out.push(line);
      continue;
    }
    if (fenced || !line.trim() || /^\s*\|?\s*:?-{3,}/.test(line) || /^-{3,}$/.test(line.trim())) {
      out.push(line);
      continue;
    }
    // Machine metadata lines ("- generated_at: …", "- public_id: …") stay as they are.
    if (/^- [a-z_]+(?: [a-z_]+)*: /.test(line)) {
      out.push(line);
      continue;
    }
    const heading = line.match(/^(#{1,6}) (.*)$/);
    if (heading) {
      out.push(`${heading[1]} ${translateInline(heading[2], locale, path)}`);
      continue;
    }
    if (line.trim().startsWith("|")) {
      const cells = line.split(/(?<!\\)\|/);
      out.push(cells.map((cell, index) => (index === 0 || index === cells.length - 1 ? cell : translateInline(cell, locale, path))).join("|"));
      continue;
    }
    const item = line.match(/^(\s*(?:[-*]|\d+\.)\s+|>\s?)(.*)$/);
    if (item) {
      const field = item[2].match(/^([A-Za-z][^:*[\]`]{1,60}): (.+)$/);
      if (field) {
        // "Label: value" record lines: the label and the value are separate segments; machine values stay as they are.
        const value = field[2];
        const machine = /^(true|false|null)$/.test(value) || (/^[a-z0-9_.,:/-]+$/.test(value) && /[_,\d]/.test(value));
        out.push(`${item[1]}${translateInline(field[1], locale, path)}: ${machine ? value : translateInline(value, locale, path)}`);
        continue;
      }
      out.push(`${item[1]}${translateInline(item[2], locale, path)}`);
      continue;
    }
    out.push(translateInline(line, locale, path));
  }
  return localizeUrls(out.join("\n"), locale);
}

export function localizedMarkdown(locale: Locale, path: string): string | null {
  if (!isEnabled(path, locale) || !markdownPathFor(path)) return null;
  const english = englishMarkdown(path);
  if (english == null) return null;
  const header = `<!-- ${LOCALE_INFO[locale].hreflang}: ${t(locale, "i18n.footerNote")} English: ${getSiteUrl()}${markdownPathFor(path)} -->\n\n`;
  return header + translateMarkdown(english, locale, path);
}
