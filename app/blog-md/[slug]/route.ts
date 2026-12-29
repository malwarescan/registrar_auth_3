import { blogPostPath, getPost, listPosts } from "@/lib/blog/posts";
import { postToMarkdown } from "@/lib/blog/render";
import { markdownResponse, notFoundResponse } from "@/lib/ai/headers";

/** Markdown twin of a blog post, served at /blog/<slug>.md via a rewrite in next.config.ts. */
export const dynamicParams = false;

export function generateStaticParams() {
  return listPosts().map((post) => ({ slug: post.slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return notFoundResponse();
  return markdownResponse(postToMarkdown(post), blogPostPath(slug));
}
