import { ANSWERS, answerPath, getAnswer } from "@/lib/answers/answers";
import { answerToMarkdown } from "@/lib/answers/render";
import { markdownResponse, notFoundResponse } from "@/lib/ai/headers";

/** Markdown twin of an answer, served at /answers/<slug>.md via a rewrite in next.config.ts. */
export const dynamicParams = false;

export function generateStaticParams() {
  return ANSWERS.map((a) => ({ slug: a.slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = getAnswer(slug);
  if (!a) return notFoundResponse();
  return markdownResponse(answerToMarkdown(a), answerPath(a.slug));
}
