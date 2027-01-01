/**
 * AI layer URLs (2026-12-29): every indexable HTML page has a Markdown copy at <url>.md, and the home page at /index.md.
 * Pure path helpers, safe to import from page metadata, route handlers and next.config.ts.
 */

/** Non-article English pages whose Markdown copy lives at /<page>.md (app/pages-md/[page]/route.ts). */
export const PAGE_MD = ["index", "about", "methodology", "compare", "appraisal", "seller-proceeds", "guides", "blog", "answers"] as const;
export type PageMd = (typeof PAGE_MD)[number];

/** "/" → "/index.md"; "/answers/x" → "/answers/x.md"; "/es" → "/es/index.md". */
export function markdownUrlFor(path: string): string {
  const clean = path.length > 1 ? path.replace(/\/$/, "") : path;
  if (clean === "/") return "/index.md";
  if (/^\/(es|pt-br|de)$/.test(clean)) return `${clean}/index.md`;
  return `${clean}.md`;
}

/** "/index.md" → "/"; "/about.md" → "/about"; null when the path isn't a Markdown copy URL. */
export function htmlPathFor(mdPath: string): string | null {
  if (!mdPath.endsWith(".md")) return null;
  if (mdPath === "/index.md") return "/";
  const localeHome = mdPath.match(/^\/(es|pt-br|de)\/index\.md$/);
  if (localeHome) return `/${localeHome[1]}`;
  return mdPath.slice(0, -3);
}
