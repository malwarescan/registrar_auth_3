import data from "@/data/blog-facts.json";
import type { ResolvedSource } from "./types";

/** Typed access to data/blog-facts.json: the only place a post's numbers and sources come from. */
export const FACTS = data;
export type SourceId = keyof typeof data.sources;

export const NOT_VERIFIED = "Not verified";

export function source(id: string): ResolvedSource {
  const s = (data.sources as Record<string, { url: string; label: string; checked: string }>)[id];
  if (!s) throw new Error(`Unknown blog source: ${id}`);
  return { id, ...s };
}

/** [label](url) for inline prose. */
export const cite = (label: string, id: SourceId) => `[${label}](${source(id).url})`;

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
