import { GUIDES, getGuide } from "@/lib/guides/guides";
import { guideToMarkdown } from "@/lib/guides/markdown";
import { markdownResponse, notFoundResponse } from "@/lib/ai/headers";

/** Markdown twin of every guide, served at /guides/<slug>.md via a rewrite in next.config.ts. */
export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return notFoundResponse();
  return markdownResponse(guideToMarkdown(guide), `/guides/${guide.slug}`);
}
