/**
 * Verified inputs for the marketplace row tags on the selling pages (where-to-sell post, broker-fees post, /answers sell pages).
 *
 * Commission rates come from data/blog-facts.json (the answers store, lib/answers/facts.ts, states the same values;
 * scripts/qa-tags.tsx checks they agree). Statement tags carry the page's exact words and the date it was read with a plain
 * GET; captures: citations/tld_hubs/analysis/namemog-tags-2026-12-11/manifest.jsonl (11 December 2026) and
 * namemog-compare-2026-12-08/manifest.json (Sedo price list, 8 December 2026; it returned HTTP 503 on 11 December).
 * A statement from a page that answered with a bot challenge supports no tag.
 */
import { FACTS } from "@/lib/blog/facts";
import { lowestPct, type TagEvidence, type TagInput } from "./tags";

const S = FACTS.sell;

const ev = (url: string, quote: string, checked: string): TagEvidence => ({ url, quote, checked });

export const EVIDENCE = {
  namesiloNoEscrow: ev(
    "https://www.namesilo.com/blog/en/domain-investing/how-to-use-a-domain-broker-to-buy-a-taken-domain-anonymously",
    "NameSilo Marketplace charges sellers 7.5% with no escrow fees.",
    "2026-12-11",
  ),
  atomStandardNoListing: ev(
    "https://www.atom.com/help/article/what-are-standard-plus-and-premium-listings",
    "No Listing fees & low commissions: pay 7.5% commission when one of your Standard domains sells",
    "2026-12-11",
  ),
  atomPlusNoListing: ev(
    "https://www.atom.com/help/article/what-are-standard-plus-and-premium-listings",
    "No listing fees & a flat 15% commission when one of your Plus domains sell",
    "2026-12-11",
  ),
  dynadotNoListing: ev("https://www.dynadot.com/help/question/open-marketplace", "Commission is 10% of the sale price; there's no listing fee.", "2026-12-11"),
  sedoNoMinimum: ev("https://sedo.com/us/what-we-offer/price-list/", "Top Level Domains (TLD) - Category I  No minimum fee", "2026-12-08"),
} as const;

const SEDO_SCOPE = ".com and other Category I extensions";

/** One entry per marketplace listing route; `pct` is its seller listing commission. */
export const MARKETPLACES = {
  porkbun: { who: "Porkbun", pct: S.porkbunMarketplacePct.value },
  namesilo: { who: "NameSilo Marketplace", pct: S.namesiloCommissionPct.value, evidence: { "no-escrow-fee": EVIDENCE.namesiloNoEscrow } },
  atomStandard: { who: "Atom Standard", pct: S.atomStandardPct.value, evidence: { "no-listing-fee": EVIDENCE.atomStandardNoListing } },
  atomPlus: { who: "Atom Plus", pct: S.atomPlusPct.value, evidence: { "no-listing-fee": EVIDENCE.atomPlusNoListing } },
  sawSelf: { who: "Saw.com self brokerage", pct: S.sawMarketplacePct.value },
  dynadot: { who: "Dynadot", pct: S.dynadotListingPct.value, evidence: { "no-listing-fee": EVIDENCE.dynadotNoListing } },
  namecheap: { who: "Namecheap Market", pct: S.namecheapBuyNowPct.value },
  sedo: { who: "Sedo", pct: S.sedoStandardPct.value, evidence: { "no-minimum": EVIDENCE.sedoNoMinimum }, scope: { "no-minimum": SEDO_SCOPE } },
  sedoParked: { who: "Sedo parked Buy Now", pct: S.sedoParkedBuyNowPct.value, evidence: { "no-minimum": EVIDENCE.sedoNoMinimum }, scope: { "no-minimum": SEDO_SCOPE } },
  sedoMls: { who: "SedoMLS", pct: S.sedoMlsPct.value, evidence: { "no-minimum": EVIDENCE.sedoNoMinimum }, scope: { "no-minimum": SEDO_SCOPE } },
  afternicBasicNs: { who: "Afternic Basic with GoDaddy nameservers", pct: S.afternicBasicNsPct.value },
  afternicBoostNs: { who: "Afternic Boost with GoDaddy nameservers", pct: S.afternicBoostNsPct.value },
  afternicBasic: { who: "Afternic Basic", pct: S.afternicBasicPct.value },
  afternicBoost: { who: "Afternic Boost", pct: S.afternicBoostPct.value },
} satisfies Record<string, TagInput>;

export type MarketplaceKey = keyof typeof MARKETPLACES;

/**
 * The comparison set for "lowest commission" on every selling page: the lowest listing rate of each marketplace the pages
 * track (Porkbun, NameSilo, Atom, Saw.com, Dynadot, Namecheap, Sedo, Afternic). A page whose table leaves a marketplace out
 * still compares against this floor, so it never calls a higher rate the lowest.
 */
export const LISTING_SET: MarketplaceKey[] = ["porkbun", "namesilo", "atomStandard", "sawSelf", "dynadot", "namecheap", "sedo", "afternicBasicNs"];
export const LOWEST_LISTING_PCT = lowestPct(LISTING_SET.map((k) => MARKETPLACES[k]));

/** A marketplace row that covers several listing levels (e.g. one "Atom" row): the lowest rate and every level's statements. */
export function combined(who: string, keys: MarketplaceKey[], scope?: TagInput["scope"]): TagInput {
  const parts = keys.map((k) => MARKETPLACES[k] as TagInput);
  return {
    who,
    pct: lowestPct(parts),
    evidence: Object.assign({}, ...parts.map((p) => p.evidence ?? {})),
    scope: Object.assign({}, ...parts.map((p) => p.scope ?? {}), scope ?? {}),
  };
}
