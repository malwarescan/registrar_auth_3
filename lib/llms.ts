import { blogPostPath, listPosts } from "@/lib/blog/posts";
import { GUIDES } from "@/lib/guides/guides";
import { hasMarkdown } from "@/lib/guides/markdown";
import { OPERATOR_DISCLOSURE, SITE_DESCRIPTION, SITE_NAME, getSiteUrl } from "@/lib/site";

/** /llms.txt (llmstxt.org format): guides and published blog posts, with their Markdown twins. */
export function buildLlmsTxt(includeDrafts?: boolean): string {
  const site = getSiteUrl();
  const posts = listPosts(includeDrafts);
  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION} ${OPERATOR_DISCLOSURE}`,
    "",
    "## Guides",
    "",
    ...GUIDES.map((g) => `- [${g.question}](${site}/guides/${g.slug}${hasMarkdown(g) ? ".md" : ""}): ${g.metaDescription}`),
  ];
  if (posts.length) {
    lines.push("", "## Blog", "", ...posts.map((p) => `- [${p.title}](${site}${blogPostPath(p.slug)}.md): ${p.description}`));
  }
  return lines.join("\n") + "\n";
}
