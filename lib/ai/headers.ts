/**
 * Response headers for the AI layer (2026-12-29): the Markdown copies (<url>.md), /llms.txt and /llms-full.txt are for AI
 * agents and stay crawlable (robots.txt allows every bot), but carry X-Robots-Tag "googlebot: noindex" so Google indexes
 * the HTML page only. HTML pages never send it (scripts/qa-ai-layer.ts).
 */
import { getSiteUrl } from "@/lib/site";

export const AI_ROBOTS_TAG = "googlebot: noindex";
export const MARKDOWN_CONTENT_TYPE = "text/markdown; charset=utf-8";
export const TEXT_CONTENT_TYPE = "text/plain; charset=utf-8";

/** A Markdown copy: names its HTML page as canonical (Link header). `path` is the HTML page's path. */
export function markdownResponse(body: string, path: string, contentLanguage?: string): Response {
  return new Response(body, {
    headers: {
      "Content-Type": MARKDOWN_CONTENT_TYPE,
      ...(contentLanguage ? { "Content-Language": contentLanguage } : {}),
      Link: `<${getSiteUrl()}${path}>; rel="canonical"`,
      "X-Robots-Tag": AI_ROBOTS_TAG,
    },
  });
}

/** /llms.txt and /llms-full.txt. */
export function llmsResponse(body: string): Response {
  return new Response(body, { headers: { "Content-Type": TEXT_CONTENT_TYPE, "X-Robots-Tag": AI_ROBOTS_TAG } });
}

export const notFoundResponse = () => new Response("Not found", { status: 404 });
