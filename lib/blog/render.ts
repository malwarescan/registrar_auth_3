import { mentionsIn } from "@/lib/entities";
import { NAMES_SAW, OPERATOR, OPERATOR_DISCLOSURE, ORG_ID, SAW_DISCLOSURE, SITE_NAME, WEBSITE_ID, getSiteUrl } from "@/lib/site";
import { fmtDate } from "./facts";
import { BLOG_PATH } from "./posts";
import { reportFor } from "./report-manifest";
import { reportPath } from "./report-path";
import { cellBadge, tagsAsText } from "@/lib/tags/tags";
import type { BlogBlock, RenderedPost } from "./types";

export type InlinePart = { kind: "text" | "bold"; text: string } | { kind: "link"; text: string; href: string };

/** Splits [label](href) and **bold** out of block text. */
export function parseInline(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  const pattern = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index! > last) parts.push({ kind: "text", text: text.slice(last, match.index) });
    if (match[1]) parts.push({ kind: "link", text: match[1], href: match[2] });
    else parts.push({ kind: "bold", text: match[3] });
    last = match.index! + match[0].length;
  }
  if (last < text.length) parts.push({ kind: "text", text: text.slice(last) });
  return parts;
}

/** Block text with markup removed: what a reader (and the QA gates) actually read. */
export const plainText = (text: string) =>
  parseInline(text)
    .map((part) => part.text)
    .join("");

/** Organization byline (no invented authors). */
export const BYLINE = `${SITE_NAME} research`;

/** Closing disclosure, shown at the end of every post after the sources. */
export const CLOSING_DISCLOSURE = `${OPERATOR_DISCLOSURE} ${OPERATOR.name} sells domain registrations and runs the NameSilo Marketplace mentioned in some posts. Every fee, period and capability here, NameSilo's included, comes from the official page listed under Sources with the date it was checked; anything we could not confirm on an official page says "Not verified".`;

/** The post's closing disclosure: CLOSING_DISCLOSURE, plus the Saw.com line on posts that name Saw.com. */
export function closingDisclosure(post: { blocks: BlogBlock[]; title?: string; description?: string }): string {
  const text = [post.title ?? "", post.description ?? "", ...post.blocks.flatMap(blockRawText)].join(" ");
  return NAMES_SAW.test(text) ? `${CLOSING_DISCLOSURE} ${SAW_DISCLOSURE}` : CLOSING_DISCLOSURE;
}

/** Heading of the compact list at the bottom of every post (anchor id "sources"). */
export const SOURCES_HEADING = "Sources & methodology";

/** Every text field of a block, markup included. */
export function blockRawText(block: BlogBlock): string[] {
  switch (block.type) {
    case "p":
    case "h2":
      return [block.text];
    case "list":
      return block.items;
    case "table":
      return [block.caption, ...block.columns, ...block.rows.flat()];
    case "faq":
      return block.items.flatMap((item) => [item.question, item.answer]);
  }
}

/** External hrefs the post's body links inline, in order of first appearance. */
export function inlineLinks(blocks: BlogBlock[]): string[] {
  const urls = blocks.flatMap(blockRawText).flatMap((t) => parseInline(t).flatMap((p) => (p.kind === "link" && /^https?:\/\//.test(p.href) ? [p.href] : [])));
  return [...new Set(urls)];
}

/** Every external URL the article links: inline links, then the linked entries of the Sources list. */
export function linkedUrls(post: RenderedPost): string[] {
  return [...new Set([...inlineLinks(post.blocks), ...post.sources.filter((s) => s.linked).map((s) => s.url)])];
}

export function tableOfContents(blocks: BlogBlock[]) {
  return blocks.flatMap((block) => (block.type === "h2" ? [{ id: block.id, text: block.text }] : []));
}

const inlineMarkdown = (text: string, site: string) => text.replace(/\]\((\/[^)\s]*)\)/g, (_, href) => `](${site}${href})`);
const cell = (value: string) => value.replace(/\|/g, "\\|").replace(/\n/g, " ");

export function blockToMarkdown(block: BlogBlock, site: string): string {
  switch (block.type) {
    case "p":
      return inlineMarkdown(block.text, site);
    case "h2":
      return `## ${block.text}`;
    case "list":
      return block.items.map((item, index) => `${block.ordered ? `${index + 1}.` : "-"} ${inlineMarkdown(item, site)}`).join("\n");
    case "table":
      return [
        `*${inlineMarkdown(block.caption, site)}*`,
        "",
        `| ${block.columns.map(cell).join(" | ")} |`,
        `|${block.columns.map(() => "---").join("|")}|`,
        ...block.rows.map(
          (row, r) => `| ${row.map((value, c) => cell(inlineMarkdown(value, site) + tagsAsText(cellBadge(block.tags?.plan, r, c)))).join(" | ")} |`
        ),
      ].join("\n");
    case "faq":
      return block.items.map((item) => `### ${item.question}\n\n${inlineMarkdown(item.answer, site)}`).join("\n\n");
  }
}

export function postToMarkdown(post: RenderedPost) {
  const site = getSiteUrl();
  return (
    [
      `# ${post.title}`,
      [
        `Canonical: ${site}${post.path}`,
        `By: ${BYLINE}`,
        `Published: ${post.datePublished}`,
        `Updated: ${post.dateModified}`,
        ...(reportFor(post.slug) ? [`Report (PDF, ${reportFor(post.slug)!.pages} pages): ${site}${reportPath(post.slug)}`] : []),
      ].join("\n"),
      ...post.blocks.map((block) => blockToMarkdown(block, site)),
      `## ${SOURCES_HEADING}`,
      post.sources.map((s) => `- ${s.linked ? `[${s.label}](${s.url})` : s.label}, checked ${fmtDate(s.checked)}`).join("\n"),
      `> ${closingDisclosure(post)}`,
    ].join("\n\n") + "\n"
  );
}

/** schema.org Dataset for a post that publishes its table as JSON and CSV. */
export function datasetNode(post: RenderedPost, url: string, site: string) {
  const file = post.dataset!.build(post.slug);
  const base = `${site}/data/${post.slug}`;
  return {
    "@type": "Dataset",
    "@id": `${url}#dataset`,
    name: file.title,
    description: file.description,
    url,
    creator: { "@id": ORG_ID() },
    license: "https://creativecommons.org/licenses/by/4.0/",
    isAccessibleForFree: true,
    dateModified: file.dateModified,
    temporalCoverage: post.dataset!.temporalCoverage,
    variableMeasured: post.dataset!.variableMeasured,
    measurementTechnique: file.method,
    isBasedOn: file.sources.map((s) => s.url),
    citation: { "@id": `${url}#article` },
    distribution: [
      { "@type": "DataDownload", contentUrl: `${base}.json`, encodingFormat: "application/json", dateModified: file.dateModified },
      { "@type": "DataDownload", contentUrl: `${base}.csv`, encodingFormat: "text/csv", dateModified: file.dateModified },
      ...(reportFor(post.slug) ? [{ "@type": "DataDownload", contentUrl: `${site}${reportPath(post.slug)}`, encodingFormat: "application/pdf", name: `${post.title} (PDF report)`, dateModified: post.dateModified }] : []),
    ],
  };
}

export function postJsonLd(post: RenderedPost) {
  const site = getSiteUrl();
  const url = `${site}${post.path}`;
  const faqs = post.blocks.flatMap((block) => (block.type === "faq" ? block.items : []));
  const org = { "@id": ORG_ID() };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: post.title,
        description: post.description,
        datePublished: post.datePublished,
        dateModified: post.dateModified,
        mainEntityOfPage: url,
        isPartOf: { "@id": WEBSITE_ID() },
        inLanguage: "en",
        author: org,
        publisher: org,
        citation: linkedUrls(post),
        ...(post.dataset ? { isBasedOn: { "@id": `${url}#dataset` } } : {}),
        ...(reportFor(post.slug)
          ? { encoding: { "@type": "MediaObject", encodingFormat: "application/pdf", contentUrl: `${site}${reportPath(post.slug)}`, name: `${post.title} (PDF report)` } }
          : {}),
        mentions: mentionsIn([post.title, post.description, ...post.blocks.flatMap(blockRawText).map(plainText)].join("\n")),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${site}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${site}${BLOG_PATH}` },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
      ...(post.dataset ? [datasetNode(post, url, site)] : []),
      ...(faqs.length
        ? [
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              isPartOf: { "@id": url },
              mainEntity: faqs.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: plainText(item.answer) } })),
            },
          ]
        : []),
    ],
  };
}
