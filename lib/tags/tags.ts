/**
 * Rule-based row tags (citations spec new-sites/TAGS-SPEC.md, 11 December 2026; modelled on renewalcalc's JumpTable badges).
 *
 * A tag is the output of a published rule over verified data, never placed by hand. Every rule runs over every row of a
 * table; a row without the verified fact simply gets no tag (no "Not verified" badge, no absence tag). Superlatives name
 * every row at the minimum.
 */

export type TagSlug = "lowest-commission" | "no-escrow-fee" | "no-listing-fee" | "no-minimum";

/** A verified statement: the page, its exact words and the date it was read. */
export type TagEvidence = { url: string; quote: string; checked: string };

export type TagDef = { slug: TagSlug; label: string; /** Sentence lead for the summary line under a table. */ summary: string; rule: string };

/** Vocabulary in display order. Rules are printed on the page ("How tags are assigned"). */
export const TAG_DEFS: TagDef[] = [
  {
    slug: "lowest-commission",
    label: "lowest commission",
    summary: "Lowest commission",
    rule: "the seller commission equals the lowest verified seller commission in the comparison; every route at that rate is tagged",
  },
  { slug: "no-escrow-fee", label: "no escrow fee", summary: "No escrow fee", rule: "the marketplace's own page states there is no escrow or transaction fee on marketplace sales" },
  { slug: "no-listing-fee", label: "no listing fee", summary: "No listing fee", rule: "the marketplace's own page states there is no fee to list" },
  { slug: "no-minimum", label: "no minimum fee", summary: "No minimum fee", rule: "the marketplace's own page states there is no minimum commission or fee" },
];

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
    for (const slug of ["no-escrow-fee", "no-listing-fee", "no-minimum"] as const) if (r.evidence?.[slug]) out.push(slug);
    return out;
  });
}

const joinAnd = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const pctText = (n: number) => `${n}%`;

/**
 * One sentence per tag that fires, naming every tagged row (and the rate, for lowest-commission):
 * "Lowest commission: Porkbun (7%). No listing fee: Atom Standard and Dynadot."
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
        hit.map((r) => (def.slug === "lowest-commission" ? `${r.who} (${pctText(r.pct!)})` : r.who) + (!shared && r.scope?.[def.slug] ? ` (${r.scope[def.slug]})` : "")),
      ),
    ];
    return [`${def.summary}: ${joinAnd(names)}${shared ? `, on ${shared}` : ""}.`];
  });
}

/** Markdown/plain-text form of a cell's badges: " · lowest commission · no escrow fee". */
export const tagsAsText = (tags: TagSlug[]) => tags.map((t) => ` · ${tagDef(t).label}`).join("");
