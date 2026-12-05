import manifest from "@/data/reports-manifest.json";

/** One generated PDF (written by scripts/build-pdfs.ts into data/reports-manifest.json). */
export type ReportManifestEntry = { slug: string; path: string; pages: number; bytes: number; sha256: string };

/** The committed manifest entry for a post's PDF, or null if none was generated. */
export function reportFor(slug: string): ReportManifestEntry | null {
  return (manifest.reports as ReportManifestEntry[]).find((r) => r.slug === slug) ?? null;
}

/** Visible article link text. */
export const reportLinkText = (pages: number) => `Download the full report (PDF, ${pages} pages)`;
