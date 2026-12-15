import { FACTS, fmtDate, source } from "./facts";
import { netPayout } from "./sell";
import type { DatasetFile } from "./types";

const V = FACTS.valuation;
const S = FACTS.sell;
const round2 = (n: number) => Math.round(n * 100) / 100;

export type Segment = { n: number; p25: number; median: number; p75: number; share10kPlus: number };

/** Word-type keys in data/blog-facts.json and the label a reader sees. */
export const TYPE_LABELS: Record<string, string> = {
  "dictionary-1": "One dictionary word",
  acronym: "Acronym, 2-4 letters",
  mixed: "Digits, hyphen or IDN",
  "dictionary-2": "Two or three words",
  brandable: "Brandable (other letters-only, incl. rare or non-English words)",
};

/** Length bands (characters before the extension) as a reader sees them. */
export const lengthLabel = (band: string) => (band.includes("+") ? `${band.replace("+", "")} or more characters` : `${band} characters`);

/** Sedo's $99 appraisal as a share of a price, in percent (one decimal). */
export const appraisalSharePct = (price: number) => Math.round((V.sedoAppraisalFee.value / price) * 1000) / 10;

/** Upper quartile over lower quartile, one decimal: how wide a group's middle half is. */
export const spreadRatio = (s: { p25: number; p75: number }) => Math.round((s.p75 / s.p25) * 10) / 10;

/** Published groups whose middle half is too wide (or sample too thin) to price from: the paid-appraisal trigger. */
export function wideGroups(): Array<{ label: string; ratio: number; n: number }> {
  const t = V.appraisalTrigger;
  const out: Array<{ label: string; ratio: number; n: number }> = [];
  const add = (label: string, s: Segment) => {
    if (s.n < t.thinN || spreadRatio(s) >= t.wideRatio) out.push({ label, ratio: spreadRatio(s), n: s.n });
  };
  const SHORT: Record<string, string> = { "dictionary-1": "one-word .com", acronym: "acronym .com", mixed: "letters-with-digits .com", "dictionary-2": "two-word .com", brandable: "brandable .com" };
  for (const [k, s] of Object.entries(V.comByType)) add(SHORT[k], s);
  for (const [k, s] of Object.entries(V.comByLength)) add(`${k}-character .com`.replace("+-character", "+ character"), s);
  for (const [k, s] of Object.entries(V.byExtension)) if (k !== "com") add(k.startsWith("other") ? k : `.${k}`, s);
  return out;
}

/** The lowest price at which a fee is no more than `pct` percent of it. */
export const feeBreakEven = (fee: number, pct: number) => round2(fee / (pct / 100));

/** Commission routes used for the net-payout example, with the facts they come from. */
export function payoutRoutes() {
  return [
    { pct: S.namesiloCommissionPct.value, label: "NameSilo Marketplace", id: "nsBrokerBlog" as const },
    { pct: S.atomStandardPct.value, label: "Atom Standard", id: "atomCommission" as const },
    { pct: S.dynadotListingPct.value, label: "Dynadot listing", id: "dynadotMarket" as const },
    { pct: S.sedoStandardPct.value, label: "Sedo standard", id: "sedoMls" as const },
    { pct: S.afternicBasicNsPct.value, label: "Afternic Basic with GoDaddy nameservers", id: "afternicSell" as const },
    { pct: S.afternicBasicPct.value, label: "Afternic Basic", id: "afternicSell" as const },
    { pct: S.afternicBoostPct.value, label: "Afternic Boost", id: "afternicSell" as const },
  ];
}

/** Every number the valuation post computes (used by scripts/qa-blog.tsx). */
export function valuationComputed(): number[] {
  const out: number[] = [];
  const com = V.byExtension.com.median;
  for (const r of payoutRoutes()) out.push(netPayout(com, r.pct), netPayout(V.comByType["dictionary-2"].p25, r.pct));
  for (const seg of [...Object.values(V.comByType), ...Object.values(V.comByLength), ...Object.values(V.byExtension), V.all]) out.push(appraisalSharePct(seg.median), appraisalSharePct(seg.p25));
  out.push(feeBreakEven(V.sedoAppraisalFee.value, V.feeSharePct), appraisalSharePct(V.venueTableFloors.sedoAtomFrom));
  out.push(feeBreakEven(V.sawWrittenAppraisalFee.value, V.feeSharePct));
  out.push(Math.round(V.comByType["dictionary-1"].median / V.comByType["dictionary-2"].median), round2(V.byExtension.ai.median / com));
  for (const k of ["brandable", "acronym", "dictionary-1", "dictionary-2"] as const) out.push(Math.round((V.aiByType[k].median / V.comByType[k].median) * 10) / 10);
  out.push(Math.round((V.aiByType["dictionary-1"].n / V.byExtension.ai.n) * 100), Math.round((V.comByType["dictionary-1"].n / V.byExtension.com.n) * 1000) / 10);
  out.push(V.reports - 1);
  for (const seg of [...Object.values(V.comByType), ...Object.values(V.comByLength), ...Object.values(V.byExtension)]) out.push(spreadRatio(seg));
  for (const seg of Object.values(V.aiByType)) out.push(spreadRatio(seg));
  out.push(Math.round((1 - V.comByLength["15+"].median / V.comByLength["7-8"].median) * 100));
  out.push(Math.round((V.comByType["dictionary-2"].median / V.comByType.brandable.median - 1) * 100));
  out.push(V.byExtension.com.n + V.byExtension.ai.n);
  out.push(Math.round((1 - V.comByQuarter.q4.median / V.comByQuarter.q1.median) * 100));
  return out.map(round2);
}

const SEGMENT_ROWS = () => {
  const rows: Array<{ group: string; segment: string } & Segment> = [];
  rows.push({ group: "all", segment: "all reported sales", ...V.all });
  for (const [k, s] of Object.entries(V.byExtension)) rows.push({ group: "extension", segment: k.startsWith("other") ? k : `.${k}`, ...s });
  for (const [k, s] of Object.entries(V.comByLength)) rows.push({ group: "com_length", segment: lengthLabel(k), ...s });
  for (const [k, s] of Object.entries(V.comByType)) rows.push({ group: "com_word_type", segment: TYPE_LABELS[k], ...s });
  for (const [k, s] of Object.entries(V.aiByType)) rows.push({ group: "ai_word_type", segment: TYPE_LABELS[k], ...s });
  for (const [k, s] of Object.entries(V.byVenue)) rows.push({ group: "venue", segment: k, n: s.n, p25: s.p25, median: s.median, p75: s.p75, share10kPlus: s.share10kPlus });
  const Q: Record<string, string> = { q1: "reports dated January-March 2026", q2: "reports dated April-June 2026", q3: "reports dated July-September 2026", q4: "reports dated October-December 2026" };
  for (const [k, s] of Object.entries(V.byQuarter)) rows.push({ group: "quarter", segment: Q[k], ...s });
  for (const [k, s] of Object.entries(V.comByQuarter)) rows.push({ group: "com_quarter", segment: Q[k], ...s });
  return rows;
};

/** The machine-readable table published at /data/<slug>.json and .csv: aggregates only. */
export function valuationDataset(slug: string): DatasetFile {
  const archive = source("dnjArchive");
  return {
    title: "Reported domain sales, 2026: median and quartiles by extension, length and word type",
    description: `Aggregates of the ${V.n.toLocaleString("en-US")} domain sales DNJournal reported in its ${V.reports} biweekly sales reports covering ${fmtDate(V.periodFrom)} to ${fmtDate(V.periodTo)}. Reported sales are a voluntary, high-end sample: ${Math.round(V.share2000PlusPct)}% are $2,000 or more, so the low end of the market is not represented.`,
    dateModified: source("dnjLatest16").checked,
    method:
      "Each report's chart and table rows (a domain cell and a USD cell; for foreign-currency sales the USD conversion DNJournal shows) plus sales named with a price in the report text, one row per domain per report, a name repeated at the same price in a later report dropped. Amounts written as '$N million' in report text were skipped (the tables carry the largest sales). Text amounts at or above a report's 20th-highest charted price were dropped as likely references to older sales or totals (this can also drop a real sale mentioned only in text). Extension = public suffix; length = characters before the extension; word type from an English word list (the top 25,000 words of the OpenSubtitles 2018 50k frequency list, kept only if the word or its stem is in the web2 dictionary): numeric; one dictionary word (3+ letters, one listed word); acronym (any other 2-4 letter name); two or three words (5+ letters, each part a listed word or a short function word such as 'of'); brandable (other letters-only, incl. rarer words and longer phrases); mixed (digits, hyphen or IDN). Venue (added 16 December 2026): the chart\'s Where Sold cell, or the heading of an Additional <venue> Sales table; sales named only in report text have none. Quarter: the report\'s date. Quartiles: Python statistics.quantiles, inclusive method. Segments under 20 sales are omitted.",
    sampleFrame: `DNJournal domain sales reports listed in its 2026 archive plus the latest report (${V.reports} reports, sales periods ${V.periodFrom} to ${V.periodTo}). Not a census: DNJournal says many sales are kept private, and its tables start near $2,000 (about $1,000 for one venue).`,
    n: V.n,
    columns: [
      { name: "group", unit: "text", definition: "all, extension, com_length (.com by characters), com_word_type (.com by word type), ai_word_type (.ai by word type), venue (where DNJournal says the sale closed), quarter or com_quarter (by report date)" },
      { name: "segment", unit: "text", definition: "The extension, length band or word type" },
      { name: "n", unit: "sales", definition: "Reported sales in the segment" },
      { name: "p25_usd", unit: "USD", definition: "25th percentile reported price" },
      { name: "median_usd", unit: "USD", definition: "Median reported price" },
      { name: "p75_usd", unit: "USD", definition: "75th percentile reported price" },
      { name: "share_10k_plus_pct", unit: "percent", definition: "Share of the segment's sales at $10,000 or more" },
    ],
    rows: SEGMENT_ROWS().map((r) => ({ group: r.group, segment: r.segment, n: r.n, p25_usd: r.p25, median_usd: r.median, p75_usd: r.p75, share_10k_plus_pct: r.share10kPlus })),
    sources: ["dnjArchive", "dnjLatest", "dnjYtd", "dnjVerification", "dnjLatest16"].map((id) => ({ url: source(id).url, checked: source(id).checked })),
    license: "CC BY 4.0",
    url: `/data/${slug}.json`,
  };
}

const csvCell = (v: string | number) => (typeof v === "number" ? String(v) : /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export function datasetCsv(file: DatasetFile): string {
  const names = file.columns.map((c) => c.name);
  return [names.join(","), ...file.rows.map((r) => names.map((n) => csvCell(r[n])).join(","))].join("\n") + "\n";
}
