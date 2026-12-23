import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";
import { localeSitemapUrls } from "@/lib/i18n/sitemaps";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: { userAgent: "*", allow: "/" },
    // pruned-recrawl.xml: temporary list of pruned (noindex, follow) pages so they are recrawled sooner (remove around 2027-01-31).
    sitemap: [`${siteUrl}/sitemap.xml`, ...localeSitemapUrls(), `${siteUrl}/pruned-recrawl.xml`],
  };
}
