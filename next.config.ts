import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";
import { reportHeaders } from "./lib/blog/report-path";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  fallbacks: {
    document: "/offline",
  },
});

const nextConfig: NextConfig = {
  turbopack: {},
  async rewrites() {
    return {
      // Markdown twin of harness-layout guides (see app/guides-md/[slug]/route.ts).
      beforeFiles: [
        { source: "/guides/:slug.md", destination: "/guides-md/:slug" },
        { source: "/blog/:slug.md", destination: "/blog-md/:slug" },
        { source: "/answers/:slug.md", destination: "/answers-md/:slug" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    // Each /reports/<slug>.pdf names its article as canonical (Link header) and is served as application/pdf.
    return reportHeaders();
  },
  async redirects() {
    return [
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
