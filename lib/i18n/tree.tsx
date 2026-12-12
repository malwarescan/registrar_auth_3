import { Fragment, cloneElement, createElement, isValidElement, type ReactElement, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { PageShell } from "@/components/layout/PageShell";
import { SideNav } from "@/components/layout/SideNav";
import { BottomNav } from "@/components/layout/BottomNav";
import { CopyPageButton } from "@/components/ui/CopyPageButton";
import { SearchPageClient } from "@/components/search/SearchPageClient";
import { LanguageBanner } from "@/components/layout/LanguageBanner";
import { LanguageLinks } from "@/components/layout/LanguageLinks";
import { jsonLdString } from "@/lib/site";
import { localizeHref, type Locale } from "./config";
import { lookup, quoteTranslation, recordMiss, translatePlain } from "./catalog";
import { buildSegment, formatArg, parseTemplate, tokenize, type Arg, type Part, type TemplateNode } from "./segments";
import { localizeJsonLd } from "./jsonld";
import { t } from "./messages";

/**
 * Localizes a rendered English page tree. The English page component runs unchanged (same records,
 * same numbers); its element tree is expanded (server components called, client components kept as
 * references) and every visible text run, attribute and JSON-LD string is swapped for the committed
 * translation of its masked key (lib/i18n/segments.ts). Text marked data-verbatim (source titles,
 * quotes) stays English inside lang="en" with a labelled translation beside it.
 */

export type TreeContext = { locale: Locale; path: string };

const CLIENT_REFERENCE = Symbol.for("react.client.reference");
const MEMO = Symbol.for("react.memo");
const FORWARD_REF = Symbol.for("react.forward_ref");
const LAZY = Symbol.for("react.lazy");

/** Client components rendered by the pages (plain functions under vitest, client references under RSC). */
const KNOWN_CLIENT = new Set<unknown>([SideNav, BottomNav, CopyPageButton, SearchPageClient, LanguageBanner, LanguageLinks, Link, Image]);

const INLINE_TAGS = new Set([
  "a", "abbr", "b", "bdi", "bdo", "br", "cite", "code", "data", "dfn", "em", "i", "kbd", "mark", "q", "s",
  "samp", "small", "span", "strong", "sub", "sup", "time", "u", "var", "wbr", "img", "label",
]);
/** Inline elements whose content is never translated (kept whole as an empty ICU tag). */
const ATOMIC_TAGS = new Set(["code", "kbd", "samp", "img", "br", "wbr", "var", "svg"]);
const SKIP_TAGS = new Set(["script", "style", "pre", "code", "svg", "noscript", "template", "textarea"]);
/** ReactNode props of client components that carry server-rendered page content. */
const SLOT_PROPS = ["intro", "guides"] as const;
const TEXT_ATTRS = ["aria-label", "title", "alt", "placeholder"] as const;

type AnyProps = Record<string, unknown> & { children?: ReactNode };
type El = ReactElement<AnyProps>;

function isClientType(type: unknown): boolean {
  if (KNOWN_CLIENT.has(type)) return true;
  return Boolean(type && (typeof type === "function" || typeof type === "object") && (type as { $$typeof?: symbol }).$$typeof === CLIENT_REFERENCE);
}

function isPromise(value: unknown): value is Promise<unknown> {
  return Boolean(value && typeof (value as { then?: unknown }).then === "function");
}

// ---------------------------------------------------------------------------------------------
// 1. Expand: call server components, keep client components, localize JSON-LD and client props.

async function expand(node: ReactNode | Promise<ReactNode>, ctx: TreeContext): Promise<ReactNode> {
  if (isPromise(node)) return expand(await node, ctx);
  if (node == null || typeof node === "boolean" || typeof node === "string" || typeof node === "number") return node;
  if (Array.isArray(node)) return Promise.all(node.map((child) => expand(child, ctx)));
  if (!isValidElement(node)) return node;
  const el = node as El;
  const type = el.type as unknown;

  if (type === "script" && el.props.type === "application/ld+json") {
    const html = (el.props.dangerouslySetInnerHTML as { __html?: string } | undefined)?.__html;
    if (!html) return el;
    const data = JSON.parse(html) as Record<string, unknown>;
    return cloneElement(el, { dangerouslySetInnerHTML: { __html: jsonLdString(localizeJsonLd(data, ctx)) } } as AnyProps);
  }
  if (type === PageShell) {
    // The shell's chrome (header, footer, nav) takes its strings from lib/i18n/messages; only the page body is translated here.
    return expand(PageShell({ ...(el.props as Parameters<typeof PageShell>[0]), locale: ctx.locale }), ctx);
  }
  if (type === CopyPageButton) {
    const href = String(el.props.mdHref ?? "");
    return cloneElement(el, { mdHref: localizeHref(href, ctx.locale) });
  }
  if (typeof type === "string" || type === Fragment || isClientType(type)) {
    // Server-rendered slots passed to a client component (SearchPageClient's intro and guides) are page content.
    const slots: AnyProps = {};
    if (isClientType(type)) for (const key of SLOT_PROPS) if (isValidElement(el.props[key])) slots[key] = await expand(el.props[key] as ReactNode, ctx);
    if (el.props.children === undefined) return Object.keys(slots).length ? cloneElement(el, slots) : el;
    return cloneElement(el, { ...slots, children: await expand(el.props.children, ctx) });
  }
  if (typeof type === "function") {
    const rendered = (type as (props: AnyProps) => ReactNode | Promise<ReactNode>)(el.props);
    return expand(rendered, ctx);
  }
  if (type && typeof type === "object") {
    const tagged = type as { $$typeof?: symbol; type?: unknown; render?: (props: AnyProps, ref: unknown) => ReactNode; _init?: (p: unknown) => unknown; _payload?: unknown };
    if (tagged.$$typeof === MEMO) return expand(createElement(tagged.type as never, el.props), ctx);
    if (tagged.$$typeof === FORWARD_REF && tagged.render) return expand(tagged.render(el.props, null), ctx);
    if (tagged.$$typeof === LAZY && tagged._init) return expand(createElement(tagged._init(tagged._payload) as never, el.props), ctx);
  }
  return el;
}

// ---------------------------------------------------------------------------------------------
// 2. Translate the expanded tree.

function flatten(children: ReactNode): ReactNode[] {
  const out: ReactNode[] = [];
  const visit = (node: ReactNode) => {
    if (node == null || typeof node === "boolean") return;
    if (Array.isArray(node)) return node.forEach(visit);
    if (isValidElement(node) && node.type === Fragment) return visit((node.props as AnyProps).children);
    // A bare <span> (lib/blog Inline wraps every text run in one) is transparent: its text joins the sentence.
    if (isValidElement(node) && node.type === "span" && Object.keys(node.props as AnyProps).every((key) => key === "children")) return visit((node.props as AnyProps).children);
    out.push(node);
  };
  visit(children);
  return out;
}

function tagOf(el: El): string | null {
  return typeof el.type === "string" ? el.type : null;
}

function isVerbatim(el: El): boolean {
  return Boolean(el.props["data-verbatim"]);
}

function isEnglishMarked(el: El): boolean {
  return el.props.lang === "en";
}

function isInline(node: ReactNode): boolean {
  if (typeof node === "string" || typeof node === "number") return true;
  if (!isValidElement(node)) return false;
  const el = node as El;
  if (isVerbatim(el) || isEnglishMarked(el)) return true;
  const tag = tagOf(el);
  if (tag) {
    if (!INLINE_TAGS.has(tag)) return false;
    if (ATOMIC_TAGS.has(tag)) return true;
    return flatten(el.props.children).every(isInline);
  }
  if (el.type === Link) return flatten(el.props.children).every(isInline);
  return false;
}

function isAtomic(el: El): boolean {
  const tag = tagOf(el);
  if (isVerbatim(el) || isEnglishMarked(el)) return true;
  if (tag && ATOMIC_TAGS.has(tag)) return true;
  if (el.props.translate === "no" || el.props["data-i18n-skip"] != null) return true;
  // Elements with no text inside (icons) are kept whole.
  return !flatten(el.props.children).some((child) => typeof child === "string" || typeof child === "number" || isValidElement(child));
}

function hasLetters(node: ReactNode): boolean {
  if (typeof node === "string") return /\p{L}/u.test(node);
  if (typeof node === "number") return false;
  if (!isValidElement(node)) return false;
  const el = node as El;
  if (isVerbatim(el) || isEnglishMarked(el)) return false;
  return flatten(el.props.children).some(hasLetters);
}

function translatedProps(el: El, ctx: TreeContext): AnyProps {
  const next: AnyProps = {};
  for (const attr of TEXT_ATTRS) {
    const value = el.props[attr];
    if (typeof value === "string" && /\p{L}/u.test(value)) {
      next[attr] = translatePlain(value, ctx.locale, { path: ctx.path, where: `@${attr}` }).text;
    }
  }
  const href = el.props.href;
  if (typeof href === "string" && (tagOf(el) === "a" || el.type === Link) && href.startsWith("/") && !href.startsWith("//")) {
    const localized = localizeHref(href, ctx.locale);
    if (localized !== href) next.href = localized;
    else if (!/\.(json|jsonl|csv|xml|txt|ttl|yaml|pdf|md|rss)$/.test(href.split(/[?#]/)[0]) && !href.startsWith("/api/")) next.hrefLang = "en";
  }
  return next;
}

function withKeys(nodes: ReactNode[]): ReactNode[] {
  if (nodes.length < 2) return nodes;
  return nodes.map((node, index) => (isValidElement(node) && node.key == null ? cloneElement(node, { key: `i18n-${index}` }) : node));
}

function verbatimNote(el: El, ctx: TreeContext, key?: string): ReactNode[] {
  const text = textOf(el);
  const english = cloneElement(el, { lang: "en", ...(key ? { key: `${key}-en` } : {}) });
  if (!/\p{L}/u.test(text)) return [english];
  const result = translatePlain(text, ctx.locale, { path: ctx.path, where: "verbatim" });
  return [
    english,
    " ",
    createElement(
      "span",
      { key: key ? `${key}-tr` : "tr", className: "i18n-translation", "data-i18n-translation": "" },
      `(${t(ctx.locale, "i18n.translationLabel")} ${result.text})`
    ),
  ];
}

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement(node)) return textOf((node.props as AnyProps).children);
  return "";
}

/** Translate a run of inline nodes as one segment. */
function translateRun(run: ReactNode[], ctx: TreeContext): ReactNode[] {
  if (!run.some(hasLetters)) {
    // Prices, numbers and dates only: same values, locale formatting.
    return run.map((node) => (typeof node === "string" || typeof node === "number" ? formatBare(String(node), ctx) : translateNode(node, ctx)));
  }
  const tags: El[] = [];
  const parts: Part[] = [];
  const walk = (nodes: ReactNode[]) => {
    for (const node of nodes) {
      if (typeof node === "string" || typeof node === "number") {
        parts.push(...tokenize(String(node)));
      } else if (isValidElement(node)) {
        const el = node as El;
        const g = tags.length;
        tags.push(el);
        parts.push({ kind: "open", g });
        if (!isAtomic(el)) walk(mergeText(flatten(el.props.children)));
        parts.push({ kind: "close", g });
      }
    }
  };
  walk(mergeText(run));
  const segment = buildSegment(parts);

  const first = run[0];
  const last = run[run.length - 1];
  const leading = typeof first === "string" && /^\s/.test(first) ? " " : "";
  const trailing = typeof last === "string" && /\s$/.test(last) ? " " : "";
  // Only names, prices, numbers, dates or quotes: the key itself is the template (values formatted for the locale).
  const template = segment.hasWords ? lookup(ctx.locale, segment.key) : segment.key;
  if (template == null) {
    recordMiss({ locale: ctx.locale, key: segment.key, example: run.map(textOf).join("").replace(/\s+/g, " ").trim(), path: ctx.path, where: "html" });
    const original = run.map((node) => (isValidElement(node) ? cloneElement(node as El, translatedProps(node as El, ctx)) : node));
    return [leading, createElement("span", { lang: "en", "data-i18n-missing": "" }, ...withKeys(original)), trailing];
  }
  const render = (nodes: TemplateNode[]): ReactNode[] =>
    nodes.flatMap((node): ReactNode[] => {
      if (node.kind === "text") return [node.s];
      if (node.kind === "arg") {
        const arg = segment.args[node.name] as Arg | undefined;
        if (arg?.type === "q") {
          return [
            createElement("span", { key: `${node.name}-en`, lang: "en", "data-verbatim": "quote" }, arg.raw),
            " ",
            createElement("span", { key: `${node.name}-tr`, className: "i18n-translation", "data-i18n-translation": "" }, quoteTranslation(arg.inner, ctx.locale, { path: ctx.path, where: "html" })),
          ];
        }
        return [arg ? formatArg(arg, ctx.locale) : ""];
      }
      const el = tags[node.g];
      if (!el) return render(node.children);
      if (isVerbatim(el)) return verbatimNote(el, ctx, `g${node.g}`);
      if (isAtomic(el)) return [cloneElement(el, { key: `g${node.g}`, ...translatedProps(el, ctx) })];
      return [cloneElement(el, { key: `g${node.g}`, ...translatedProps(el, ctx), children: withKeys(render(node.children)) } as AnyProps)];
    });
  return [leading, ...render(parseTemplate(template)), trailing].filter((node) => node !== "");
}

/** Adjacent strings and numbers become one text node, so ".{tld}" or "{n} years" tokenize as a whole. */
function mergeText(nodes: ReactNode[]): ReactNode[] {
  const out: ReactNode[] = [];
  for (const node of nodes) {
    const prev = out[out.length - 1];
    if ((typeof node === "string" || typeof node === "number") && (typeof prev === "string" || typeof prev === "number")) {
      out[out.length - 1] = `${prev}${node}`;
    } else out.push(node);
  }
  return out;
}

function formatBare(text: string, ctx: TreeContext): string {
  const parts = tokenize(text);
  if (!parts.some((part) => part.kind === "arg")) return text;
  return parts.map((part) => (part.kind === "text" ? part.s : part.kind === "arg" ? formatArg(part.arg, ctx.locale) : "")).join("");
}

function translateChildren(children: ReactNode, ctx: TreeContext): ReactNode {
  const list = flatten(children);
  if (list.length === 0) return children;
  const out: ReactNode[] = [];
  let run: ReactNode[] = [];
  const flush = () => {
    if (!run.length) return;
    const directText = run.some((node) => typeof node === "string" && /\p{L}/u.test(node));
    if (directText) out.push(...translateRun(run, ctx));
    else {
      // Only elements carry words (nav chips, a lone <strong>): each element is its own segment.
      for (const node of run) {
        if (!isValidElement(node)) out.push(typeof node === "string" || typeof node === "number" ? formatBare(String(node), ctx) : node);
        else {
          const el = node as El;
          if (isVerbatim(el)) out.push(...verbatimNote(el, ctx));
          else if (isAtomic(el)) out.push(cloneElement(el, translatedProps(el, ctx)));
          else out.push(cloneElement(el, { ...translatedProps(el, ctx), children: translateChildren(el.props.children, ctx) }));
        }
      }
    }
    run = [];
  };
  for (const node of list) {
    if (isInline(node)) run.push(node);
    else {
      flush();
      out.push(translateNode(node, ctx));
    }
  }
  flush();
  const keyed = withKeys(out);
  return keyed.length === 1 ? keyed[0] : keyed;
}

function translateNode(node: ReactNode, ctx: TreeContext): ReactNode {
  if (node == null || typeof node === "boolean") return node;
  if (typeof node === "string" || typeof node === "number") return translateRun([node], ctx);
  if (Array.isArray(node)) return translateChildren(node, ctx);
  if (!isValidElement(node)) return node;
  const el = node as El;
  const tag = tagOf(el);
  if (isVerbatim(el)) return verbatimNote(el, ctx);
  if (isEnglishMarked(el)) return el;
  if (tag && (SKIP_TAGS.has(tag) || el.props.translate === "no" || el.props["data-i18n-skip"] != null)) return el;
  if (el.props.dangerouslySetInnerHTML) return el;
  const props = translatedProps(el, ctx);
  if (isClientType(el.type)) for (const key of SLOT_PROPS) if (isValidElement(el.props[key])) props[key] = translateNode(el.props[key] as ReactNode, ctx);
  if (el.props.children === undefined) return Object.keys(props).length ? cloneElement(el, props) : el;
  return cloneElement(el, { ...props, children: translateChildren(el.props.children, ctx) });
}

/** Localize a whole English page (the element its page component returned). */
export async function localizeTree(page: ReactNode | Promise<ReactNode>, ctx: TreeContext): Promise<ReactNode> {
  const expanded = await expand(page, ctx);
  return translateNode(expanded, ctx);
}
