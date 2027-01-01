import type { MetadataRoute } from "next";
import { listPosts, renderPost } from "@/lib/blog/posts";
import { GUIDES } from "@/lib/guides/guides";
import { ANSWERS, ANSWERS_PATH, answerPath } from "@/lib/answers/answers";
import { getSiteUrl } from "@/lib/site";
import { SELLER_PROCEEDS_PATH } from "@/lib/seller-proceeds/page-copy";
import { FEES_CHECKED } from "@/lib/seller-proceeds/venues";
import { absoluteLanguages } from "@/lib/i18n/metadata";

/** Last real content change to the compare, about and methodology pages. Bump when their copy changes. */
const STATIC_PAGES_UPDATED = "2026-11-05";
/** Last real content change to the home page (2026-12-14: marketplace answers and selling/broker links). */
const HOME_UPDATED = "2026-12-14";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const latestGuide = GUIDES.map((g) => g.dateModified).sort().at(-1) ?? STATIC_PAGES_UPDATED;

  // /portfolio (per-user saved list) and /ask (not launched) are noindexed and left out.
  // /domain/* reports are on-demand and noindexed, so they are not listed either.
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: HOME_UPDATED, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/compare`, lastModified: STATIC_PAGES_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/about`, lastModified: STATIC_PAGES_UPDATED, changeFrequency: "yearly", priority: 0.4 },
    { url: `${siteUrl}/methodology`, lastModified: STATIC_PAGES_UPDATED, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteUrl}/appraisal`, lastModified: "2026-12-27", changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}${SELLER_PROCEEDS_PATH}`, lastModified: FEES_CHECKED, changeFrequency: "monthly", priority: 0.8 },
  ];

  const guideRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/guides`, lastModified: latestGuide, changeFrequency: "weekly", priority: 0.7 },
    ...GUIDES.map((g) => ({
      url: `${siteUrl}/guides/${g.slug}`,
      lastModified: g.dateModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];

  // Drafts stay out: only approved posts are listed, and /blog only once one exists.
  const posts = listPosts().map(renderPost);
  const blogRoutes: MetadataRoute.Sitemap = posts.length
    ? [
        { url: `${siteUrl}/blog`, lastModified: posts.map((p) => p.dateModified).sort().at(-1), changeFrequency: "weekly", priority: 0.6 },
        ...posts.map((p) => ({ url: `${siteUrl}${p.path}`, lastModified: p.dateModified, changeFrequency: "monthly" as const, priority: 0.6 })),
      ]
    : [];

  const answerRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}${ANSWERS_PATH}`, lastModified: ANSWERS.map((a) => a.dateModified).sort().at(-1), changeFrequency: "weekly", priority: 0.7 },
    ...ANSWERS.map((a) => ({ url: `${siteUrl}${answerPath(a.slug)}`, lastModified: a.dateModified, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];

  // English pages with translations list the full hreflang set (the localized URLs are in /sitemaps/<locale>.xml).
  return [...staticRoutes, ...guideRoutes, ...blogRoutes, ...answerRoutes].map((entry) => {
    const path = entry.url.slice(siteUrl.length) || "/";
    const languages = absoluteLanguages(path === "/" ? "/" : path.replace(/\/$/, ""));
    return languages ? { ...entry, alternates: { languages } } : entry;
  });
}
