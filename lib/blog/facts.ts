import data from "@/data/blog-facts.json";
import type { ResolvedSource, SourceKind } from "./types";

/** Typed access to data/blog-facts.json: the only place a post's numbers and sources come from. */
export const FACTS = data;
export type SourceId = keyof typeof data.sources;

export const NOT_VERIFIED = "Not verified";

type SourceRecord = { url: string; label: string; checked: string; kind?: SourceKind; quote?: string };

/** namesilo.com and saw.com (any subdomain): the owner's sites. Linked only on posts with linkOwner. */
const OWNER_HOST = /(^|\.)(namesilo\.com|saw\.com)$/i;
/** Standards bodies, registries and Google's own documentation. */
const NEUTRAL_HOST =
  /(^|\.)(icann\.org|iana\.org|wipo\.int|registry\.google|radix\.website|identity\.digital|verisign\.com|arin\.net|ripe\.net|publicinterestregistry\.org|support\.google\.com|developers\.google\.com)$/i;

const host = (url: string) => {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
};

const RECORDS = data.sources as Record<string, SourceRecord>;
/** Owner material hosted elsewhere (e.g. NameSilo's or SAW's YouTube videos) is tagged kind "owner" in the store. */
const OWNER_URLS = new Set(Object.values(RECORDS).filter((s) => s.kind === "owner").map((s) => s.url));

export const isOwnerUrl = (url: string) => OWNER_HOST.test(host(url)) || OWNER_URLS.has(url);

/** A namesilo.com/saw.com homepage (path "/" or empty, no query). Never linked anywhere. */
export const isOwnerHomepage = (url: string) => {
  if (!OWNER_HOST.test(host(url))) return false;
  const u = new URL(url);
  return (u.pathname === "/" || u.pathname === "") && !u.search;
};

export function sourceKind(url: string, explicit?: SourceKind): SourceKind {
  if (explicit) return explicit;
  if (isOwnerUrl(url)) return "owner";
  return NEUTRAL_HOST.test(host(url)) ? "neutral" : "vendor";
}

export function source(id: string): ResolvedSource {
  const s = RECORDS[id];
  if (!s) throw new Error(`Unknown blog source: ${id}`);
  return { id, url: s.url, label: s.label, checked: s.checked, kind: sourceKind(s.url, s.kind), linked: true };
}

/** [label](url) for inline prose. Owner links are turned back into plain text on posts without linkOwner. */
export const cite = (label: string, id: SourceId) => `[${label}](${source(id).url})`;

/** [label](url), checked D Month YYYY: the date always comes from the source record, never typed by hand. */
export const citeAt = (label: string, id: SourceId) => `${cite(label, id)}, checked ${fmtDate(source(id).checked)}`;

/** "3 December 2026" from "2026-12-03". */
export function fmtDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${d} ${months[m - 1]} ${y}`;
}

/** "$1,500" for whole dollars, "$52.00"-style when cents matter. */
export function usd(n: number, cents = !Number.isInteger(n)): string {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: 2 })}`;
}

export const pct = (n: number) => `${n}%`;
