import { getSiteUrl } from "@/lib/site";
import { ENABLED_ROUTES, LOCALES, localizedPath, type Locale } from "./config";
import { absoluteLanguages } from "./metadata";

/**
 * Per-locale sitemaps (/sitemaps/es.xml …): every enabled localized page with the full reciprocal
 * xhtml:link alternate set (en, es, pt-BR, de, x-default). The English sitemap.xml carries the same set
 * on the English pages (app/sitemap.ts), and robots.txt lists every sitemap.
 */
export type LocaleSitemapEntry = { loc: string; alternates: Record<string, string> };

export function localeSitemapEntries(locale: Locale): LocaleSitemapEntry[] {
  const site = getSiteUrl();
  return ENABLED_ROUTES[locale].map((path) => ({ loc: `${site}${localizedPath(path, locale)}`, alternates: absoluteLanguages(path)! }));
}

const esc = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function renderLocaleSitemap(locale: Locale): string {
  const urls = localeSitemapEntries(locale).map(
    (entry) =>
      `<url>\n<loc>${esc(entry.loc)}</loc>\n${Object.entries(entry.alternates)
        .map(([code, href]) => `<xhtml:link rel="alternate" hreflang="${code}" href="${esc(href)}" />`)
        .join("\n")}\n</url>`
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
}

export const localeSitemapUrls = () => LOCALES.map((locale) => `${getSiteUrl()}/sitemaps/${locale}.xml`);
