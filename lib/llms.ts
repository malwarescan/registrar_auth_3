import { blogPostPath, listPosts } from "@/lib/blog/posts";
import { GUIDES } from "@/lib/guides/guides";
import { hasMarkdown } from "@/lib/guides/markdown";
import { ANSWERS, answerPath } from "@/lib/answers/answers";
import { OPERATOR_DISCLOSURE, SITE_DESCRIPTION, SITE_NAME, getSiteUrl } from "@/lib/site";
import { LOCALES, LOCALE_INFO, localizedPath } from "@/lib/i18n/config";

/** /llms.txt (llmstxt.org format): guides, published blog posts and /answers pages, with their Markdown twins. */
export function buildLlmsTxt(includeDrafts?: boolean): string {
  const site = getSiteUrl();
  const posts = listPosts(includeDrafts);
  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION} ${OPERATOR_DISCLOSURE}`,
    "",
    "## Tools",
    "",
    `- [Free domain appraisal](${site}/appraisal): a 0–100 value score for any domain name, with the points for extension, length, words, characters, pronounceability and registration age`,
    "",
    "## Guides",
    "",
    ...GUIDES.map((g) => `- [${g.question}](${site}/guides/${g.slug}${hasMarkdown(g) ? ".md" : ""}): ${g.metaDescription}`),
  ];
  if (posts.length) {
    lines.push("", "## Blog", "", ...posts.map((p) => `- [${p.title}](${site}${blogPostPath(p.slug)}.md): ${p.description}`));
  }
  lines.push("", "## Answers", "", ...ANSWERS.map((a) => `- [${a.question}](${site}${answerPath(a.slug)}.md): ${a.metaDescription}`));
  // One line per language root (Wave B: home, three selling posts and two guides are translated).
  lines.push("", "## Other languages", "", ...LOCALES.map((locale) => `- [${LOCALE_INFO[locale].name}](${site}${localizedPath("/", locale)})`));
  return lines.join("\n") + "\n";
}
