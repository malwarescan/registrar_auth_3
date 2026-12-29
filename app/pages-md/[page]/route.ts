import { PAGE_MD, type PageMd } from "@/lib/ai/paths";
import { PAGE_MD_PATH, pageMarkdown } from "@/lib/pages/markdown";
import { markdownResponse, notFoundResponse } from "@/lib/ai/headers";

/** Markdown copies of the home page (/index.md) and the other non-article pages (/<page>.md), via rewrites in next.config.ts. */
export const dynamicParams = false;

export function generateStaticParams() {
  return PAGE_MD.filter((page) => pageMarkdown(page) !== null).map((page) => ({ page }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const md = (PAGE_MD as readonly string[]).includes(page) ? pageMarkdown(page as PageMd) : null;
  if (!md) return notFoundResponse();
  return markdownResponse(md, PAGE_MD_PATH[page as PageMd]);
}
