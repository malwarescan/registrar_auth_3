/**
 * Rule-based row tags (citations spec new-sites/TAGS-SPEC.md, 11 December 2026; modelled on renewalcalc's JumpTable badges).
 *
 * A tag is the output of a published rule over verified data, never placed by hand. Every rule runs over every row of a
 * table; a row without the verified fact simply gets no tag (no "Not verified" badge, no absence tag). Superlatives name
 * every row at the minimum.
 */

export type TagSlug =
  | "lowest-commission"
  | "no-escrow-fee"
  | "no-listing-fee"
  | "no-minimum"
  | "no-retainer"
  | "confidential-acquisition"
  | "published-fees"
  | "buyer-side"
  | "seller-side";

/** A verified statement: the page, its exact words and the date it was read. */
export type TagEvidence = { url: string; quote: string; checked: string };

/** `positive` = a perk; `warning` = a factual measurement against the row (renewalcalc's trap, largest jump). Styled differently (rule 11). */
export type TagTone = "positive" | "warning";

export type TagDef = { slug: TagSlug; label: string; /** Sentence lead for the summary line under a table. */ summary: string; rule: string; tone: TagTone };

/** Vocabulary in display order. Rules are printed on the page ("How tags are assigned"). */
export const TAG_DEFS: TagDef[] = [
  {
    slug: "lowest-commission",
    label: "lowest commission",
    summary: "Lowest commission",
    rule: "the seller commission equals the lowest verified seller commission in the comparison; every route at that rate is tagged",
    tone: "positive",
  },
  { slug: "no-escrow-fee", label: "no escrow fee", summary: "No escrow fee", rule: "the marketplace's own page states there is no escrow or transaction fee on marketplace sales", tone: "positive" },
  { slug: "no-listing-fee", label: "no listing fee", summary: "No listing fee", rule: "the marketplace's own page states there is no fee to list", tone: "positive" },
  { slug: "no-minimum", label: "no minimum fee", summary: "No minimum fee", rule: "the marketplace's own page states there is no minimum commission or fee", tone: "positive" },
  // Broker tags (premium-domain-brokers post, 11 December 2026).
  { slug: "no-retainer", label: "no retainer", summary: "No retainer or upfront fee", rule: "the broker's own page states there is no retainer or upfront fee: it is paid only when a deal completes", tone: "positive" },
  {
    slug: "confidential-acquisition",
    label: "confidential acquisition",
    summary: "Confidential acquisition",
    rule: "the broker's own page states that it approaches the owner without revealing the buyer's identity",
    tone: "positive",
  },
  { slug: "published-fees", label: "published fees", summary: "Published fees", rule: "the broker's own page states its commission as a number", tone: "positive" },
  { slug: "buyer-side", label: "buyer-side", summary: "Buyer-side brokerage", rule: "the broker's own page states that it acquires domains for buyers", tone: "positive" },
  { slug: "seller-side", label: "seller-side", summary: "Seller-side brokerage", rule: "the broker's own page states that it sells domains for their owners", tone: "positive" },
];

/** Tags that come from a sourced statement (every tag except the computed lowest-commission). */
export const STATEMENT_TAGS = TAG_DEFS.map((d) => d.slug).filter((s): s is Exclude<TagSlug, "lowest-commission"> => s !== "lowest-commission");

export const tagDef = (slug: TagSlug) => TAG_DEFS.find((t) => t.slug === slug)!;

/**
 * One row's inputs. `pct` is the seller commission the lowest-commission rule compares (undefined = not a listing
 * commission, e.g. a pay link). Evidence keys are the statement tags; `scope` narrows a tag in the summary line
 * (e.g. Sedo's no-minimum applies to .com and other Category I extensions).
 */
export type TagInput = {
  /** Short name used in summary sentences ("Porkbun", "NameSilo Marketplace"). */
  who: string;
  pct?: number;
  /** How the summary sentence prints the commission when one number would mislead (a row covering several listing levels). */
  pctText?: string;
  /** Date the commission was read (printed beside the lowest-commission sentence). */
  checked?: string;
  evidence?: Partial<Record<Exclude<TagSlug, "lowest-commission">, TagEvidence>>;
  scope?: Partial<Record<TagSlug, string>>;
};

/** The lowest commission among the inputs that have one. */
export const lowestPct = (rows: TagInput[]) => Math.min(...rows.flatMap((r) => (r.pct === undefined ? [] : [r.pct])));

/**
 * Tags for each row. `floor` is the minimum the lowest-commission rule compares against; it defaults to the minimum in
 * these rows, and a page can pass a wider comparison set's minimum (so a table that leaves out the cheapest marketplace
 * never tags a higher rate "lowest").
 */
export function computeTags(rows: TagInput[], floor = lowestPct(rows)): TagSlug[][] {
  return rows.map((r) => {
    const out: TagSlug[] = [];
    if (r.pct !== undefined && r.pct === floor) out.push("lowest-commission");
    for (const slug of STATEMENT_TAGS) if (r.evidence?.[slug]) out.push(slug);
    return out;
  });
}

const joinAnd = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const pctText = (n: number) => `${n}%`;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const day = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};

/** "8 and 11 December 2026" when the dates share a month, else each date in full. */
const days = (isos: string[]) => {
  const sameMonth = isos.every((d) => d.slice(0, 7) === isos[0].slice(0, 7));
  return sameMonth ? `${joinAnd(isos.map((d) => String(Number(d.slice(8)))))} ${day(isos[0]).replace(/^\d+ /, "")}` : joinAnd(isos.map(day));
};

/**
 * One sentence per tag that fires, naming every tagged row with its commission (rule 8) and the date the statement was
 * read (rule 12): "Lowest commission: Porkbun (7%); checked 8 December 2026. No listing fee: Atom Standard (7.5%) and
 * Dynadot (10%); checked 11 December 2026."
 */
export function tagSummaries(rows: TagInput[], tags: TagSlug[][]): string[] {
  return TAG_DEFS.flatMap((def) => {
    const hit = rows.flatMap((r, i) => (tags[i].includes(def.slug) ? [r] : []));
    if (!hit.length) return [];
    const scopes = [...new Set(hit.map((r) => r.scope?.[def.slug] ?? ""))];
    // One shared scope is printed once, after the names; otherwise each name carries its own.
    const shared = scopes.length === 1 && scopes[0] ? scopes[0] : "";
    const names = [
      ...new Set(
        hit.map((r) => {
          const inner = [r.pctText ?? (r.pct === undefined ? "" : pctText(r.pct)), !shared ? r.scope?.[def.slug] ?? "" : ""].filter(Boolean).join(", ");
          return inner ? `${r.who} (${inner})` : r.who;
        }),
      ),
    ];
    const dates = [
      ...new Set(hit.flatMap((r) => (def.slug === "lowest-commission" ? (r.checked ? [r.checked] : []) : r.evidence?.[def.slug] ? [r.evidence[def.slug]!.checked] : []))),
    ].sort();
    return [`${def.summary}: ${joinAnd(names)}${shared ? `, on ${shared}` : ""}${dates.length ? `; checked ${days(dates)}` : ""}.`];
  });
}

/** Column index per tag (-1 = the row-name cell). Each tag sits in the cell holding the value it is about. */
export type TagCols = Partial<Record<TagSlug, number>>;

/** Which badge goes in which cell: `badges[row][col]`; `sentenceOnly` = tags stated once under the table instead. */
export type BadgePlan = { badges: Array<Record<number, TagSlug>>; sentenceOnly: TagSlug[] };

/**
 * Badge placement (TAGS-SPEC rules 9 and 10):
 * - a tag that fires on more than half the table's rows is not badged; its summary sentence says it once;
 * - lowest-commission is not badged when one row holds it, that row is the table's first and the table is sorted by
 *   commission (the sort already shows it; ties are still badged);
 * - at most one badge per cell; a second tag for the same cell is carried by the summary sentence (vocabulary order wins).
 * `pcts` are the rows' commissions in table order (undefined for rows without one).
 */
export function planBadges(tags: TagSlug[][], cols: TagCols, pcts: Array<number | undefined> = []): BadgePlan {
  const n = tags.length;
  const sentenceOnly = TAG_DEFS.map((d) => d.slug).filter((slug) => tags.filter((t) => t.includes(slug)).length > n / 2);
  const lowestRows = tags.flatMap((t, i) => (t.includes("lowest-commission") ? [i] : []));
  const known = pcts.filter((p): p is number => p !== undefined);
  const sorted = known.every((p, i) => i === 0 || p >= known[i - 1]);
  if (lowestRows.length === 1 && lowestRows[0] === 0 && pcts[0] !== undefined && sorted && !sentenceOnly.includes("lowest-commission")) sentenceOnly.push("lowest-commission");
  const badges = tags.map((t) => {
    const cells: Record<number, TagSlug> = {};
    for (const d of TAG_DEFS) {
      if (!t.includes(d.slug) || sentenceOnly.includes(d.slug)) continue;
      const c = cols[d.slug];
      if (c !== undefined && cells[c] === undefined) cells[c] = d.slug;
    }
    return cells;
  });
  return { badges, sentenceOnly };
}

/** Printed with every "How tags are assigned" block, so the placement rules are on the page too. */
export const TAG_PLACEMENT_NOTE =
  "Each badge sits in the cell holding the value it is about, at most one per cell. A tag that applies to more than half the rows of a table, or that the table's order already shows, is stated once in the sentence under the table instead, as is a second tag for an occupied cell; the sentences name every tagged row with its commission and the date the source was read.";

/** Markdown/plain-text form of a cell's badge: " · no listing fee". */
export const tagsAsText = (tags: TagSlug[]) => tags.map((t) => ` · ${tagDef(t).label}`).join("");

/** The badge in one cell, as a list (empty when none). */
export const cellBadge = (plan: BadgePlan | undefined, row: number, col: number): TagSlug[] => {
  const t = plan?.badges[row]?.[col];
  return t ? [t] : [];
};
