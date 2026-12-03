import { blogPostPath, getPost, listPosts } from "@/lib/blog/posts";
import { postToMarkdown } from "@/lib/blog/render";
import { getSiteUrl } from "@/lib/site";

/** Markdown twin of a blog post, served at /blog/<slug>.md via a rewrite in next.config.ts. */
export const dynamicParams = false;

export function generateStaticParams() {
  return listPosts().map((post) => ({ slug: post.slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return new Response("Not found", { status: 404 });
  return new Response(postToMarkdown(post), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Link: `<${getSiteUrl()}${blogPostPath(slug)}>; rel="canonical"`,
      "X-Robots-Tag": "noindex",
    },
  });
}
