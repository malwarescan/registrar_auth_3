import { OPERATOR, OPERATOR_DISCLOSURE, ORG_ID, SITE_NAME, WEBSITE_ID, getSiteUrl } from "@/lib/site";
import { fmtDate } from "./facts";
import { BLOG_PATH } from "./posts";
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
        `*${block.caption}*`,
        "",
        `| ${block.columns.map(cell).join(" | ")} |`,
        `|${block.columns.map(() => "---").join("|")}|`,
        ...block.rows.map((row) => `| ${row.map((value) => cell(inlineMarkdown(value, site))).join(" | ")} |`),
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
      [`Canonical: ${site}${post.path}`, `By: ${BYLINE}`, `Published: ${post.datePublished}`, `Updated: ${post.dateModified}`].join("\n"),
      ...post.blocks.map((block) => blockToMarkdown(block, site)),
      "## Sources",
      post.sources.map((s) => `- [${s.label}](${s.url}), checked ${fmtDate(s.checked)}`).join("\n"),
      `> ${CLOSING_DISCLOSURE}`,
    ].join("\n\n") + "\n"
  );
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
