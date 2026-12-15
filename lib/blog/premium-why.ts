import { FACTS, fmtDate, source } from "./facts";
import { TYPE_LABELS, datasetCsv } from "./valuation";
import type { DatasetFile } from "./types";

const V = FACTS.valuation;
const round1 = (n: number) => Math.round(n * 10) / 10;

export type Feature = { key: string; label: string; n: number; p25: number; median: number; p75: number; share10kPlus: number };

/** The name features compared in the "why premium" post: each a published segment of the 2026 reported-sales dataset. */
export function premiumFeatures(): Feature[] {
  const L = V.comByLength;
  const T = V.comByType;
  const A = V.aiByType;
  return [
    { key: "com_3", label: ".com, 3 characters", ...L["3"] },
    { key: "com_4", label: ".com, 4 characters", ...L["4"] },
    { key: "com_one_word", label: `.com, ${TYPE_LABELS["dictionary-1"].toLowerCase()}`, ...T["dictionary-1"] },
    { key: "com_acronym", label: ".com acronym, 2-4 letters", ...T.acronym },
    { key: "ai_one_word", label: `.ai, ${TYPE_LABELS["dictionary-1"].toLowerCase()}`, ...A["dictionary-1"] },
    { key: "com_all", label: "All .com sales", ...V.byExtension.com },
    { key: "com_two_words", label: ".com, two or three words", ...T["dictionary-2"] },
    { key: "com_brandable", label: ".com, brandable (invented word)", ...T.brandable },
    { key: "com_15plus", label: ".com, 15 or more characters", ...L["15+"] },
  ].sort((a, b) => b.median - a.median);
}

/** Median of a feature over the all-.com median, one decimal ("2.3 times"). */
export const timesCom = (median: number) => round1(median / V.byExtension.com.median);

/** Every number the post computes (scripts/qa-blog.tsx adds these to the allowed set). */
export function premiumWhyComputed(): number[] {
  const out: number[] = [];
  for (const f of premiumFeatures()) out.push(timesCom(f.median));
  const P = FACTS.premium.radixPricePoints;
  out.push(P.value.reduce((n, p) => n + p.registrations, 0));
  out.push(round1((P.value.reduce((n, p) => n + p.registrations, 0) / P.newPremiumRegistrations) * 100));
  out.push(round1(V.comByType["dictionary-1"].median / V.comByType.brandable.median));
  return out;
}

/** /data/<slug>.json and .csv: the feature medians (aggregates only). */
export function premiumWhyDataset(slug: string): DatasetFile {
  const archive = source("dnjArchive");
  return {
    title: "What makes a domain premium: 2026 reported-sale medians by name feature",
    description: `Median and quartiles of DNJournal-reported domain sales (${V.n.toLocaleString("en-US")} sales, ${fmtDate(V.periodFrom)} to ${fmtDate(V.periodTo)}) for the name features that drive aftermarket premiums, with each median as a multiple of the all-.com median.`,
    dateModified: source("dnjLatest16").checked,
    method:
      "Segments of the reported-sales dataset published with the domain-value post on this site (same parsing, classification and inclusive quartiles). times_com_median = segment median / all-.com median, one decimal. Registry premium prices are not in this file; they are quoted from the registries' own documents in the post.",
    sampleFrame: `DNJournal biweekly domain sales reports, sales periods ${V.periodFrom} to ${V.periodTo} (archive checked ${archive.checked}).`,
    n: V.n,
    columns: [
      { name: "segment", unit: "text", definition: "Name feature (extension, length or word type)" },
      { name: "n", unit: "sales", definition: "Reported sales in the segment" },
      { name: "p25_usd", unit: "USD", definition: "25th percentile reported price" },
      { name: "median_usd", unit: "USD", definition: "Median reported price" },
      { name: "p75_usd", unit: "USD", definition: "75th percentile reported price" },
      { name: "share_10k_plus_pct", unit: "percent", definition: "Share of the segment's sales at $10,000 or more" },
      { name: "times_com_median", unit: "ratio", definition: "Segment median divided by the median of all reported .com sales" },
    ],
    rows: premiumFeatures().map((f) => ({ segment: f.label, n: f.n, p25_usd: f.p25, median_usd: f.median, p75_usd: f.p75, share_10k_plus_pct: f.share10kPlus, times_com_median: timesCom(f.median) })),
    sources: ["dnjArchive", "dnjLatest", "dnjLatest16"].map((id) => ({ url: source(id).url, checked: source(id).checked })),
    license: "CC BY 4.0",
    url: `/data/${slug}.json`,
  };
}

export { datasetCsv };
