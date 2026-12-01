import { GUIDES, getGuide } from "@/lib/guides/guides";
import { guideToMarkdown, hasMarkdown } from "@/lib/guides/markdown";
import { getSiteUrl } from "@/lib/site";

/** Markdown twin of a guide, served at /guides/<slug>.md via a rewrite in next.config.ts. */
export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.filter(hasMarkdown).map((g) => ({ slug: g.slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide || !hasMarkdown(guide)) return new Response("Not found", { status: 404 });
  return new Response(guideToMarkdown(guide), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Link: `<${getSiteUrl()}/guides/${guide.slug}>; rel="canonical"`,
      "X-Robots-Tag": "noindex",
    },
  });
}
