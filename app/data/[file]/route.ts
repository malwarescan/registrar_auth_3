import { getPost, listPosts } from "@/lib/blog/posts";
import { datasetCsv } from "@/lib/blog/valuation";

/**
 * A post's dataset at /data/<slug>.json and /data/<slug>.csv. Served only while the post itself is served
 * (approved, or any post in preview), so a draft's table never goes live before its post.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return listPosts()
    .filter((post) => post.dataset)
    .flatMap((post) => [{ file: `${post.slug}.json` }, { file: `${post.slug}.csv` }]);
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const m = /^(.+)\.(json|csv)$/.exec(file);
  const post = m ? getPost(m[1]) : null;
  if (!m || !post?.dataset) return new Response("Not found", { status: 404 });
  const data = post.dataset.build(post.slug);
  const headers = { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=3600" };
  if (m[2] === "csv") return new Response(datasetCsv(data), { headers: { ...headers, "Content-Type": "text/csv; charset=utf-8" } });
  return new Response(JSON.stringify(data, null, 1) + "\n", { headers: { ...headers, "Content-Type": "application/json; charset=utf-8" } });
}
