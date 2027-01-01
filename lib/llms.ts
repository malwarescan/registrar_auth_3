import { blogPostPath, listPosts } from "@/lib/blog/posts";
import { GUIDES } from "@/lib/guides/guides";
import { ANSWERS, answerPath } from "@/lib/answers/answers";
import { OPERATOR_DISCLOSURE, SITE_DESCRIPTION, SITE_NAME, getSiteUrl } from "@/lib/site";
import { LOCALES, LOCALE_INFO, localizedPath } from "@/lib/i18n/config";
import { markdownUrlFor } from "@/lib/ai/paths";
import { englishMarkdownFor, englishMarkdownPages } from "@/lib/ai/markdown";
import { appraisalIntro, exampleAppraisals } from "@/lib/appraisal/page-copy";
import * as C from "@/lib/pages/copy";
import { INTRO } from "@/lib/seller-proceeds/page-copy";

/** Inline Markdown → plain text: [label](url) → label, **bold** → bold. */
const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\s+/g, " ").trim();

/**
 * One line of an answer: the first sentence, plus the first later sentence with a figure when the first has none
 * (the llms.txt line carries the key number); the figure sentence alone when both would make a long line.
 */
export function oneLine(text: string | string[]): string {
  const source = plain(Array.isArray(text) ? text.join(" ") : text);
  const sentences = source.split(/(?<=[.?!])\s+(?=[A-Z0-9$"“(])/);
  const first = sentences[0] ?? source;
  if (/\d/.test(first)) return first;
  const figure = sentences.slice(1).find((s) => /\d/.test(s));
  if (!figure) return first;
  if (first.length + figure.length < 350) return `${first} ${figure}`;
  return figure.length < 350 ? figure : first;
}

/** The appraisal intro's first sentence and its worked example (the pizza.com score). */
const appraisalLine = () => {
  const sentences = appraisalIntro(exampleAppraisals()).split(/(?<=\.)\s+(?=[A-Z])/);
  return `${sentences[0]} ${sentences.at(-1)}`;
};

const mdUrl = (path: string) => `${getSiteUrl()}${markdownUrlFor(path)}`;

/**
 * /llms.txt (llmstxt.org format), AI layer 2026-12-29: a short answer index. One line per page:
 * `- [Question](<page>.md): one-line answer with the key number`, every link the page's Markdown copy.
 */
export function buildLlmsTxt(includeDrafts?: boolean): string {
  const site = getSiteUrl();
  const posts = listPosts(includeDrafts);
  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION} ${OPERATOR_DISCLOSURE}`,
    "",
    `Every link below is the page's Markdown copy; the HTML page is the same URL without ".md". All English copies in one file: ${site}/llms-full.txt`,
    "",
    "## Answers",
    "",
    ...ANSWERS.map((a) => `- [${a.question}](${mdUrl(answerPath(a.slug))}): ${oneLine(a.answer)}`),
    "",
    "## Guides",
    "",
    ...GUIDES.map((g) => `- [${g.question}](${mdUrl(`/guides/${g.slug}`)}): ${oneLine(g.answer)}`),
  ];
  if (posts.length) lines.push("", "## Blog", "", ...posts.map((p) => `- [${p.title}](${mdUrl(blogPostPath(p.slug))}): ${p.metaDescription}`));
  lines.push(
    "",
    "## Tools",
    "",
    `- [Free domain appraisal](${mdUrl("/appraisal")}): ${appraisalLine()}`,
    `- [Domain seller proceeds calculator](${mdUrl("/seller-proceeds")}): ${oneLine(INTRO)}`,
    `- [${C.COMPARE_H1}](${mdUrl("/compare")}): ${C.COMPARE_DESCRIPTION}`,
    `- [Domain name search and scoring](${mdUrl("/")}): ${oneLine(C.HOME_INTRO)}`,
    "",
    "## About",
    "",
    `- [${C.METHODOLOGY_H1}](${mdUrl("/methodology")}): ${oneLine(C.METHODOLOGY_INTRO)}`,
    `- [${C.ABOUT_H1}](${mdUrl("/about")}): ${oneLine(C.ABOUT_INTRO)}`,
  );
  // One line per language root (Wave B: home, three selling posts and two guides are translated).
  lines.push("", "## Other languages", "", ...LOCALES.map((locale) => `- [${LOCALE_INFO[locale].name}](${site}${localizedPath("/", locale)})`));
  return lines.join("\n") + "\n";
}

/**
 * /llms-full.txt: every English Markdown copy (answers, guides, blog posts, tools, then the other pages), each headed by
 * its canonical URL and separated by `---`. Localized copies stay at their own .md URLs.
 */
export function buildLlmsFullTxt(): string {
  const site = getSiteUrl();
  const docs = englishMarkdownPages().flatMap(({ path }) => {
    const md = englishMarkdownFor(path);
    return md ? [`Canonical: ${site}${path === "/" ? "/" : path}\nMarkdown: ${mdUrl(path)}\n\n${md.trim()}`] : [];
  });
  const head = [`# ${SITE_NAME}: all pages in Markdown`, "", `> ${SITE_DESCRIPTION} ${OPERATOR_DISCLOSURE}`, "", `${docs.length} pages. Short index: ${site}/llms.txt`].join("\n");
  return [head, ...docs].join("\n\n---\n\n") + "\n";
}
