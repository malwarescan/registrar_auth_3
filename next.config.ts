import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";
import { reportHeaders } from "./lib/blog/report-path";
import { PAGE_MD } from "./lib/ai/paths";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  fallbacks: {
    document: "/offline",
  },
});

const LOCALE_PREFIXES = ["es", "pt-br", "de"] as const;

/**
 * Machine files (post datasets at /data/<slug>.json|csv, JSON API responses) stay crawlable and downloadable but carry
 * X-Robots-Tag: noindex so the article holds the search result (GSC deep analysis 2026-12-17). The AI layer (Markdown
 * copies at <url>.md, /llms.txt, /llms-full.txt) sets "X-Robots-Tag: googlebot: noindex" in its own routes (lib/ai/headers.ts).
 */
export const NOINDEX_SOURCES = ["/data/:path*", "/api/:path*"];

const nextConfig: NextConfig = {
  turbopack: {},
  experimental: {
    // Two root layouts (app/(en) and app/[locale]): unmatched URLs get app/global-not-found.tsx.
    globalNotFound: true,
  },
  async rewrites() {
    return {
      // Markdown twin of harness-layout guides (see app/guides-md/[slug]/route.ts).
      beforeFiles: [
        { source: "/guides/:slug.md", destination: "/guides-md/:slug" },
        { source: "/blog/:slug.md", destination: "/blog-md/:slug" },
        { source: "/answers/:slug.md", destination: "/answers-md/:slug" },
        // Home (/index.md) and the other non-article pages (/about.md, /appraisal.md, ...): app/pages-md/[page]/route.ts.
        ...PAGE_MD.map((page) => ({ source: `/${page}.md`, destination: `/pages-md/${page}` })),
        // Localized Markdown twins (lib/i18n/markdown.ts); only enabled pages answer, everything else 404s.
        ...LOCALE_PREFIXES.flatMap((locale) => [
          { source: `/${locale}/blog/:slug.md`, destination: `/i18n-md/${locale}/blog/:slug` },
          { source: `/${locale}/guides/:slug.md`, destination: `/i18n-md/${locale}/guides/:slug` },
          { source: `/${locale}/index.md`, destination: `/i18n-md/${locale}/home` },
        ]),
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    // Each /reports/<slug>.pdf names its article as canonical (Link header) and is served as application/pdf.
    // Localized pages announce their language (Bing, Seznam and Baidu read Content-Language).
    const contentLanguage = LOCALE_PREFIXES.flatMap((locale) => {
      const value = locale === "pt-br" ? "pt-BR" : locale;
      return [
        { source: `/${locale}`, headers: [{ key: "Content-Language", value }] },
        { source: `/${locale}/:path*`, headers: [{ key: "Content-Language", value }] },
      ];
    });
    const noindex = NOINDEX_SOURCES.map((source) => ({ source, headers: [{ key: "X-Robots-Tag", value: "noindex" }] }));
    return [...contentLanguage, ...noindex, ...(await reportHeaders())];
  },
  async redirects() {
    return [
      {
        // Canonical host: www.namemog.com gets one 301 to the apex, path and query kept (2026-12-19).
        source: "/:path*",
        has: [{ type: "host", value: "www.namemog.com" }],
        destination: "https://namemog.com/:path*",
        statusCode: 301,
      },
      {
        // Guide re-angled from "SEO relevance" to a used-domain history audit (2026-11-05).
        source: "/guides/how-to-check-domain-name-seo-relevance",
        destination: "/guides/how-to-check-a-used-domains-history-before-buying",
        statusCode: 301,
      },
    ];
  },
};

export default withPWA(nextConfig);
