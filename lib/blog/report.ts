/**
 * The PDF report published with every approved post (brief of 6 December 2026). The report is a companion to
 * the live article, not new content: every statement, value, label and source below is read from the post's
 * own blocks, tables, sources and dataset. Rendered by scripts/build-pdfs.ts, checked by scripts/qa-reports.tsx.
 */
import { getSiteUrl, SITE_NAME } from "@/lib/site";
import { fmtDate } from "./facts";
import { listPosts, renderPost } from "./posts";
import { POST_TOPICS } from "./related";
import { closingDisclosure, parseInline, plainText } from "./render";
import { reportPath } from "./report-path";
import type { BlogBlock, DatasetFile, RenderedPost, ResolvedSource } from "./types";

export { reportPath };

export { reportFor, reportLinkText, type ReportManifestEntry } from "./report-manifest";

/* ------------------------------------------------------------------ charts */

/** How a chart reads a number out of a table cell. The printed value label is always the token as the cell shows it. */
export type ValueKind = "money" | "pct" | "count" | "day";

export type ChartSpec = {
  /** The table is the post's table whose first column header is this. */
  table: string;
  /** Columns charted as series (exact header text). */
  columns: string[];
  kind: ValueKind;
  title: string;
  /** Value axis label, with its unit. */
  axis: string;
  /** Rows (by first cell, plain text) to leave out of the chart; they stay in the full table. */
  excludeRows?: RegExp;
  /** How a row's first cell is shown as a category label. */
  rowLabel?: (cell: string) => string;
};

/** Charts per post, only where a table has a numeric series. Posts without an entry get no chart page. */
export const REPORT_CHARTS: Record<string, ChartSpec[]> = {
  "who-owns-this-domain-what-a-lookup-shows": [
    { table: "Registrar", columns: ["Names"], kind: "count", title: "Names in the sample, by registrar", axis: "Names (count)" },
    {
      table: "Rank band",
      columns: ["Organisation or name shown", "Proxy service", "Redacted"],
      kind: "pct",
      title: "What the registrant block showed, by Tranco rank band",
      axis: "Share of answered lookups (%)",
    },
  ],
  "what-a-domain-is-worth-2026-reported-sales": [
    {
      table: "Name type (.com)",
      columns: ["Lower quartile", "Median", "Upper quartile"],
      kind: "money",
      title: ".com reported sale prices by name type: lower quartile, median and upper quartile",
      axis: "Reported sale price (USD)",
    },
    { table: "Extension", columns: ["Median"], kind: "money", title: "Median reported sale price by extension", axis: "Median reported sale price (USD)" },
    { table: "Extension", columns: ["$10k+"], kind: "pct", title: "Share of reported sales at $10,000 or more, by extension", axis: "Share of the extension's reported sales (%)" },
    { table: "Length", columns: ["Median"], kind: "money", title: "Median reported .com sale price by length", axis: "Median reported sale price (USD)" },
  ],
  "domain-flipping-sell-through-break-even": [
    {
      table: "Route (commission)",
      columns: ["Sale at $500", "Sale at $2,000", "Sale at $10,000"],
      kind: "pct",
      title: "Break-even yearly sell-through at a $19.99 .com renewal, by route and sale price",
      axis: "Break-even sell-through (% of names per year)",
    },
    { table: "Renewal input", columns: ["Break-even sell-through"], kind: "pct", title: "Break-even sell-through at a $2,000 sale through 15%, by renewal price", axis: "Break-even sell-through (% of names per year)" },
    { table: "Paid per name", columns: ["Break-even sell-through"], kind: "pct", title: "Break-even sell-through at a $2,000 sale through 15%, by price paid per name", axis: "Break-even sell-through (% of names per year)" },
  ],
  "premium-domain-price-renewal-10-year-cost": [
    {
      table: "Year",
      columns: [
        "Standard .com, no premium",
        "Aftermarket .com, you pay the Escrow.com fee",
        "Aftermarket .com, fee split 50/50",
        "Aftermarket .com, price only (no buyer-side fee)",
        "Registry premium, renews at the uniform .tech price",
        "Registry premium, renews at the premium price",
      ],
      kind: "money",
      title: "Cumulative cost of a $5,000 name by year held",
      axis: "Cumulative cost (USD)",
      rowLabel: (cell) => `Year ${cell}`,
    },
    {
      table: "Recurring premium, per year",
      columns: ["10-year cost of the recurring premium", "Aftermarket .com price with the same 10-year cost"],
      kind: "money",
      title: "Break-even: recurring registry premium against a one-time aftermarket .com price over 10 years",
      axis: "Cost or price (USD)",
    },
  ],
  "parked-domain-meaning-for-sale-parking-revenue": [
    {
      table: "Sale price",
      columns: [
        "Sedo Buy Now, parked with Sedo (10%)",
        "SedoMLS Platinum or Premium, sold outside the partner network (15%)",
        "SedoMLS Platinum or Premium, sold through a partner (20%)",
      ],
      kind: "money",
      title: "What the seller keeps after commission on a Sedo sale",
      axis: "Seller keeps, at most (USD)",
    },
  ],
  "buy-listed-domain-buy-now-lease-to-own-or-broker": [
    {
      table: "Route",
      columns: ["On $2,000", "On $10,000"],
      kind: "money",
      title: "Total paid for the domain by route, at two example agreed prices",
      axis: "Total paid (USD)",
      excludeRows: /^(Atom payment plan|Afternic Lease to Own)/,
    },
    {
      table: "Agreed price and plan length",
      columns: ["Share of the price"],
      kind: "pct",
      title: "Escrow.com holding plan: Holding Fee in total as a share of the agreed price",
      axis: "Holding Fee in total (% of the agreed price)",
    },
  ],
  "paying-for-a-domain-through-escrow": [
    { table: "Asking price", columns: ["Standard fee", "Domain Concierge fee"], kind: "money", title: "Escrow.com fee by asking price: standard and Domain Concierge", axis: "Fee (USD)" },
    { table: "Asking price", columns: ["Effective rate"], kind: "pct", title: "Escrow.com standard fee as a share of the asking price", axis: "Effective rate (% of the price)" },
  ],
  "udrp-or-buy-the-domain": [
    {
      table: "WIPO case type",
      columns: ["WIPO fee", "Highest asking price that costs no more to buy"],
      kind: "money",
      title: "WIPO fee against the highest asking price that costs no more to buy through escrow",
      axis: "Fee or price (USD)",
    },
  ],
  "where-to-sell-a-domain-commissions-and-payouts": [
    { table: "Route", columns: ["$500"], kind: "money", title: "Amount the seller keeps after the commission on a $500 sale", axis: "Seller keeps (USD)" },
    { table: "Route", columns: ["$5,000"], kind: "money", title: "Amount the seller keeps after the commission on a $5,000 sale", axis: "Seller keeps (USD)" },
    { table: "Route", columns: ["$50,000"], kind: "money", title: "Amount the seller keeps after the commission on a $50,000 sale", axis: "Seller keeps (USD)" },
    { table: "Commission", columns: ["Matches $5,000 at 7%"], kind: "money", title: "Sale price needed to keep what a 7% sale of $5,000 at Porkbun keeps, by commission", axis: "Sale price needed (USD)" },
  ],
  "reach-a-domain-owner-when-whois-is-redacted": [
    {
      table: "Request received on",
      columns: ["Acknowledged by", "Answer due by"],
      kind: "day",
      title: "Latest acknowledgement and answer under section 10.5, by day of receipt",
      axis: "Calendar days from receipt",
    },
  ],
};

const TOKEN: Record<ValueKind, RegExp> = {
  money: /\$\d[\d,]*(?:\.\d+)?/,
  pct: /\d+(?:\.\d+)?%/,
  count: /^\d[\d,]*/,
  day: /\bday \d+\b/i,
};
const PREFIX = /^(up to|about)\s+/i;

/** A cell's charted value: its single stated number, or null when the cell is not one plain amount. */
export function cellValue(cell: string, kind: ValueKind): { value: number; label: string } | null {
  const text = plainText(cell).trim();
  if (/not verified/i.test(text)) return null;
  const prefix = text.match(PREFIX)?.[0] ?? "";
  const rest = text.slice(prefix.length);
  const m = rest.match(TOKEN[kind]);
  if (!m) return null;
  // Allowed around the token: nothing, a trailing parenthetical, or (day kind) a weekday name before it.
  const before = rest.slice(0, m.index).trim();
  const after = rest.slice(m.index! + m[0].length).trim();
  const beforeOk = before === "" || (kind === "day" && /^[A-Z][a-z]+day \($/.test(before));
  const afterOk = after === "" || /^\(.*\)$/.test(after) || (kind === "day" && after === ")");
  if (!beforeOk || !afterOk) return null;
  const value = Number(m[0].replace(/[^\d.]/g, ""));
  return Number.isFinite(value) ? { value, label: `${prefix}${m[0]}` } : null;
}

/* ------------------------------------------------------------------ model */

export type SourceRef = { label: string; url: string | null; checked: string };
export type ReportTable = { heading: string; caption: string; columns: string[]; rows: string[][]; sources: SourceRef[] };
export type ReportChart = {
  title: string;
  axis: string;
  kind: ValueKind;
  categoryHeader: string;
  categories: string[];
  series: Array<{ name: string; points: Array<{ value: number; label: string } | null> }>;
  /** Rows of the table left out of the chart (not one plain amount, or excluded); they are in the full table. */
  omitted: string[];
  tableNumber: number;
  tableCaption: string;
  sources: SourceRef[];
};
export type ReportFinding = { text: string; sources: SourceRef[] };
export type ReportModel = {
  slug: string;
  title: string;
  /** Lead with inline markup (owner links already plain text on posts without linkOwner). */
  lead: string;
  leadPlain: string;
  subject: string;
  keywords: string[];
  siteName: string;
  siteUrl: string;
  articleUrl: string;
  pdfUrl: string;
  datePublished: string;
  dateModified: string;
  findings: ReportFinding[];
  charts: ReportChart[];
  tables: ReportTable[];
  method: Array<{ heading: string; blocks: BlogBlock[] }>;
  dataset: (DatasetFile & { temporalCoverage: string; jsonUrl: string; csvUrl: string }) | null;
  sources: SourceRef[];
  disclosure: string;
};

const LINK = /\[[^\]]+\]\((https?:\/\/[^)\s]+)\)/g;

/** Split prose into sentences without breaking inside link markup or after "e.g." style abbreviations. */
export function splitSentences(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "[" || c === "(") depth++;
    else if ((c === "]" || c === ")") && depth > 0) depth--;
    else if (depth === 0 && /[.!?]/.test(c) && text[i + 1] === " " && /[A-Z[]/.test(text[i + 2] ?? "") && !/\b(e\.g|i\.e|vs)$/.test(text.slice(start, i))) {
      out.push(text.slice(start, i + 1).trim());
      start = i + 2;
    }
  }
  if (start < text.length) out.push(text.slice(start).trim());
  return out.filter(Boolean);
}

/** Absolute URLs for the article's internal links, so they work from the PDF. */
export const absolutize = (text: string, site: string) => text.replace(/\]\((\/[^)\s]*)\)/g, (_, href) => `](${site}${href})`);

const firstColumn = (table: Extract<BlogBlock, { type: "table" }>) => table.columns[0];

export function buildReportModel(slug: string): ReportModel {
  const raw = listPosts(false).find((p) => p.slug === slug);
  if (!raw || raw.status !== "approved") throw new Error(`No approved post: ${slug}`);
  const post: RenderedPost = renderPost(raw);
  // Raw blocks keep every source link (owner pages included) so a statement's source can be named even where
  // the article shows that source as plain text. Same block order as the rendered post.
  const rawBlocks = raw.build().blocks;
  const site = getSiteUrl();
  const articleUrl = `${site}${post.path}`;

  const ref = (s: ResolvedSource): SourceRef => ({ label: s.label, url: s.linked ? s.url : null, checked: s.checked });
  const byUrl = new Map(post.sources.map((s) => [s.url, s]));
  const refsIn = (texts: string[]): SourceRef[] => {
    const seen = new Set<string>();
    const out: SourceRef[] = [];
    for (const t of texts)
      for (const m of t.matchAll(LINK)) {
        const s = byUrl.get(m[1]);
        if (s && !seen.has(s.id)) {
          seen.add(s.id);
          out.push(ref(s));
        }
      }
    return out;
  };
  const rawText = (b: BlogBlock): string[] =>
    b.type === "p" || b.type === "h2" ? [b.text] : b.type === "list" ? b.items : b.type === "table" ? [b.caption, ...b.rows.flat()] : b.items.map((i) => i.answer);

  // The H2 section each block sits in, and the sources its section links.
  const sectionOf: string[] = [];
  let current = "Answer";
  post.blocks.forEach((b) => {
    if (b.type === "h2") current = b.text;
    sectionOf.push(current);
  });
  const sectionSources = (heading: string) => refsIn(rawBlocks.filter((_, i) => sectionOf[i] === heading).flatMap(rawText));

  const lead = post.blocks[0]?.type === "p" ? post.blocks[0].text : "";
  const rawLead = rawBlocks[0]?.type === "p" ? rawBlocks[0].text : "";
  const leadPlain = plainText(lead);

  // Key findings: the lead's sentences that state a number, verbatim, each with the sources it links.
  const findings = splitSentences(rawLead)
    .filter((s) => /\d/.test(plainText(s)))
    .map((s) => ({ text: plainText(s), sources: refsIn([s]) }));

  // Tables, in article order.
  const tables: ReportTable[] = [];
  const tableIndex = new Map<Extract<BlogBlock, { type: "table" }>, number>();
  post.blocks.forEach((b, i) => {
    if (b.type !== "table") return;
    const raw = rawBlocks[i] as Extract<BlogBlock, { type: "table" }>;
    const own = refsIn(rawText(raw));
    tables.push({
      heading: sectionOf[i],
      caption: absolutize(b.caption, site),
      columns: b.columns,
      rows: b.rows.map((r) => r.map((c) => absolutize(c, site))),
      sources: own.length ? own : sectionSources(sectionOf[i]),
    });
    tableIndex.set(b, tables.length);
  });

  const charts: ReportChart[] = (REPORT_CHARTS[slug] ?? []).map((spec) => {
    const table = post.blocks.find((b): b is Extract<BlogBlock, { type: "table" }> => b.type === "table" && firstColumn(b) === spec.table);
    if (!table) throw new Error(`${slug}: no table with first column "${spec.table}"`);
    const cols = spec.columns.map((c) => {
      const i = table.columns.indexOf(c);
      if (i < 0) throw new Error(`${slug}: table "${spec.table}" has no column "${c}"`);
      return i;
    });
    const kept: string[][] = [];
    const omitted: string[] = [];
    for (const row of table.rows) {
      const label = plainText(row[0]);
      const values = cols.map((i) => cellValue(row[i], spec.kind));
      if (spec.excludeRows?.test(label) || values.some((v) => v === null)) omitted.push(label);
      else kept.push(row);
    }
    if (!kept.length) throw new Error(`${slug}: chart "${spec.title}" has no plottable rows`);
    const n = tableIndex.get(table)!;
    return {
      title: spec.title,
      axis: spec.axis,
      kind: spec.kind,
      categoryHeader: table.columns[0],
      categories: kept.map((r) => (spec.rowLabel ? spec.rowLabel(plainText(r[0])) : plainText(r[0]))),
      series: cols.map((i, k) => ({ name: spec.columns[k], points: kept.map((r) => cellValue(r[i], spec.kind)) })),
      omitted,
      tableNumber: n,
      tableCaption: plainText(table.caption),
      sources: tables[n - 1].sources,
    };
  });

  // Method, sample frame and limits: the post's own method sections (prose and lists; their tables are under Tables).
  const method: ReportModel["method"] = [];
  post.blocks.forEach((b, i) => {
    if (b.type === "h2" && /how .*(built|sample)|method|limits/i.test(b.text)) {
      const blocks: BlogBlock[] = [];
      for (let j = i + 1; j < post.blocks.length && post.blocks[j].type !== "h2"; j++) if (post.blocks[j].type !== "table") blocks.push(post.blocks[j]);
      method.push({ heading: b.text, blocks: blocks.map((x) => (x.type === "p" ? { ...x, text: absolutize(x.text, site) } : x.type === "list" ? { ...x, items: x.items.map((t) => absolutize(t, site)) } : x)) });
    }
  });

  const dataset = post.dataset
    ? { ...post.dataset.build(slug), temporalCoverage: post.dataset.temporalCoverage, jsonUrl: `${site}/data/${slug}.json`, csvUrl: `${site}/data/${slug}.csv` }
    : null;

  return {
    slug,
    title: post.title,
    lead: absolutize(lead, site),
    leadPlain,
    subject: plainText(splitSentences(lead)[0] ?? lead),
    keywords: (POST_TOPICS[slug] ?? []).map((t) => t.replace(/-/g, " ")),
    siteName: SITE_NAME,
    siteUrl: site,
    articleUrl,
    pdfUrl: `${site}${reportPath(slug)}`,
    datePublished: post.datePublished,
    dateModified: post.dateModified,
    findings,
    charts,
    tables,
    method,
    dataset,
    sources: post.sources.map(ref),
    disclosure: closingDisclosure(post),
  };
}

/** "Label, checked 5 December 2026" for each source. */
export const sourceLine = (s: SourceRef) => `${s.label}, checked ${fmtDate(s.checked)}`;

/** Inline parts with internal links made absolute: shared by the print template. */
export const inlineParts = (text: string) => parseInline(text);
