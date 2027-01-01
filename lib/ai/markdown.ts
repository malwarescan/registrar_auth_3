/**
 * One lookup for every Markdown copy (AI layer 2026-12-29): HTML path → Markdown body, from the same builders the
 * .md routes use. /llms-full.txt and scripts/qa-ai-layer.ts read it.
 */
import { ANSWERS, answerPath, getAnswer } from "@/lib/answers/answers";
import { answerToMarkdown } from "@/lib/answers/render";
import { blogPostPath, getPost, listPosts } from "@/lib/blog/posts";
import { postToMarkdown } from "@/lib/blog/render";
import { GUIDES, getGuide } from "@/lib/guides/guides";
import { guideToMarkdown } from "@/lib/guides/markdown";
import { PAGE_MD_PATH, pageMarkdown } from "@/lib/pages/markdown";
import { PAGE_MD, type PageMd } from "./paths";

export type MarkdownKind = "page" | "tool" | "guide" | "blog" | "answer";

/** Every English page with a Markdown copy, in llms-full.txt order: answers, guides, blog, tools, other pages. */
export function englishMarkdownPages(): { path: string; kind: MarkdownKind }[] {
  return [
    ...ANSWERS.map((a) => ({ path: answerPath(a.slug), kind: "answer" as const })),
    ...GUIDES.map((g) => ({ path: `/guides/${g.slug}`, kind: "guide" as const })),
    ...listPosts().map((p) => ({ path: blogPostPath(p.slug), kind: "blog" as const })),
    { path: "/appraisal", kind: "tool" as const },
    { path: "/compare", kind: "tool" as const },
    { path: "/seller-proceeds", kind: "tool" as const },
    ...PAGE_MD.filter((p) => p !== "appraisal" && p !== "compare" && p !== "seller-proceeds").map((p) => ({ path: PAGE_MD_PATH[p], kind: "page" as const })),
  ].filter((p) => p.path !== "/blog" || listPosts().length > 0);
}

export function englishMarkdownFor(path: string): string | null {
  const page = (Object.keys(PAGE_MD_PATH) as PageMd[]).find((p) => PAGE_MD_PATH[p] === path);
  if (page) return pageMarkdown(page);
  const [kind, slug, extra] = path.split("/").filter(Boolean);
  if (!slug || extra) return null;
  if (kind === "answers") {
    const a = getAnswer(slug);
    return a ? answerToMarkdown(a) : null;
  }
  if (kind === "guides") {
    const g = getGuide(slug);
    return g ? guideToMarkdown(g) : null;
  }
  if (kind === "blog") {
    const post = getPost(slug);
    return post ? postToMarkdown(post) : null;
  }
  return null;
}
