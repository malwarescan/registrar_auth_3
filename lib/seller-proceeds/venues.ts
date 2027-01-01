/**
 * Seller proceeds calculator (1 January 2027): what a seller keeps at each venue for a sale price. Every rate and minimum is
 * a number from lib/answers/facts.ts (N), so it carries its source page, that page's own words and the date it was checked;
 * nothing here is typed in by hand. Fees are the seller's commission taken out of the sale price; payout, currency and
 * transfer costs are not included (Saw.com's payment-plan minimum adds the domain transfer cost, printed beside the fee).
 */
import { N, SRC, fmtDate, type NumKey, type SrcId } from "@/lib/answers/facts";

export type SaleRoute = "marketplace" | "broker";
/** Lease-to-own or payment-plan term, in months (the top of each Afternic discount band); 0 = paid in full. */
export const TERMS = [0, 12, 24, 36, 60] as const;
export type Term = (typeof TERMS)[number];

/** Rate as a number key, or tiers by price (Atom Premium). */
type Tier = { upTo: number | null; pct: NumKey };
export type SellerOption = {
  id: string;
  venue: string;
  option: string;
  route: SaleRoute;
  /** One line on how the rate is set, printed under the option. */
  rule: string;
  rate: { pct: NumKey } | { tiers: Tier[] };
  min?: NumKey;
  /** Extra text printed with the minimum (e.g. "none on .com"). */
  minNote?: string;
  sources: SrcId[];
};

const r2 = (n: number) => Math.round(n * 100) / 100;
export const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
export const pct = (k: NumKey) => `${N[k].n.toLocaleString("en-US", { maximumFractionDigits: 2 })}%`;

const ATOM_TIERS: Tier[] = [
  { upTo: N.atomPremiumTo1.n, pct: "atomPremium1" },
  { upTo: N.atomPremiumTo2.n, pct: "atomPremium2" },
  { upTo: N.atomPremiumTo3.n, pct: "atomPremium3" },
  { upTo: null, pct: "atomPremium4" },
];

/** Options sold through a marketplace listing (Buy Now, offers or auction), then broker-negotiated sales. Alphabetical by venue. */
export const OPTIONS: SellerOption[] = [
  { id: "afternic-basic-ns", venue: "Afternic", option: "Basic, GoDaddy Aftermarket nameservers", route: "marketplace", rule: "Reduced rate for names pointed to GoDaddy Aftermarket nameservers", rate: { pct: "afternicBasicNsSc" }, min: "afternicMinSc", sources: ["afternicSellSc"] },
  { id: "afternic-boost-ns", venue: "Afternic", option: "Boost, GoDaddy Aftermarket nameservers", route: "marketplace", rule: "Boost plan on GoDaddy Aftermarket nameservers; Boost is set for the whole account", rate: { pct: "afternicBoostNsSc" }, min: "afternicMinSc", sources: ["afternicSellSc", "afternicLtoBlog"] },
  { id: "afternic-basic", venue: "Afternic", option: "Basic, default rate", route: "marketplace", rule: "Standard rate for names on other nameservers", rate: { pct: "afternicBasicSc" }, min: "afternicMinSc", sources: ["afternicSellSc"] },
  { id: "afternic-boost", venue: "Afternic", option: "Boost, default rate", route: "marketplace", rule: "Boost plan on other nameservers", rate: { pct: "afternicBoostSc" }, min: "afternicMinSc", sources: ["afternicSellSc"] },
  { id: "atom-standard", venue: "Atom", option: "Standard listing", route: "marketplace", rule: "No listing fee; non-exclusive", rate: { pct: "atomStandardSc" }, sources: ["atomListingsSc"] },
  { id: "atom-plus", venue: "Atom", option: "Plus listing", route: "marketplace", rule: "Flat rate, with added marketing", rate: { pct: "atomPlusSc" }, sources: ["atomListingsSc"] },
  {
    id: "atom-premium",
    venue: "Atom",
    option: "Premium listing",
    route: "marketplace",
    rule: `${pct("atomPremium1")} up to ${money(N.atomPremiumTo1.n)}, ${pct("atomPremium2")} to ${money(N.atomPremiumTo2.n)}, ${pct("atomPremium3")} to ${money(N.atomPremiumTo3.n)}, ${pct("atomPremium4")} above`,
    rate: { tiers: ATOM_TIERS },
    sources: ["atomCommissionSc"],
  },
  { id: "dynadot-listing", venue: "Dynadot", option: "marketplace listing or auction", route: "marketplace", rule: "No listing fee", rate: { pct: "dynadotListing" }, sources: ["dynadotMarket", "dynadotOpenMarketplace"] },
  { id: "saw-self", venue: "Saw.com", option: "Self Brokerage", route: "marketplace", rule: "Saw.com reports: the owner runs the sale on Saw.com's platform", rate: { pct: "sawSelf" }, min: "sawSelfMin", sources: ["sawFeeSchedule", "sawFaq"] },
  { id: "sedo-parked", venue: "Sedo", option: "Buy Now, parked with Sedo", route: "marketplace", rule: "Buy Now sale of a name parked with Sedo or on its sales landing page", rate: { pct: "sedoParkedSc" }, minNote: "none on .com", sources: ["sedoPriceListSc"] },
  { id: "sedo-offer", venue: "Sedo", option: "Make Offer, auction or unparked Buy Now", route: "marketplace", rule: "Sold directly through the Sedo marketplace", rate: { pct: "sedoOfferSc" }, minNote: "none on .com", sources: ["sedoPriceListSc"] },
  { id: "sedo-mls", venue: "Sedo", option: "sale through a SedoMLS partner", route: "marketplace", rule: "Buyer came from the SedoMLS partner network", rate: { pct: "sedoMlsSc" }, minNote: "none on .com", sources: ["sedoPriceListSc"] },
  { id: "spaceship", venue: "Spaceship", option: "SellerHub", route: "marketplace", rule: "Names from any registrar, no additional fees", rate: { pct: "spaceshipSeller" }, sources: ["spaceshipSellerHub"] },
  { id: "dynadot-inbound", venue: "Dynadot", option: "seller brokerage, inbound offers", route: "broker", rule: "Dynadot's brokers handle an offer that came in", rate: { pct: "dynadotSellerPct" }, min: "dynadotSellerMin", sources: ["dynadotSellBroker"] },
  { id: "dynadot-outbound", venue: "Dynadot", option: "seller brokerage, outbound", route: "broker", rule: `For names typically valued at ${money(N.dynadotOutboundFrom.n)} or more`, rate: { pct: "dynadotOutboundPct" }, sources: ["dynadotSellBroker"] },
  { id: "mediaoptions", venue: "MediaOptions", option: "seller brokerage", route: "broker", rule: "Exclusive brokerage agreement", rate: { pct: "moSellerPctSc" }, min: "moSellerMinSc", sources: ["mediaOptionsSellSc"] },
  { id: "saw-premium", venue: "Saw.com", option: "Premium Brokerage", route: "broker", rule: "Saw.com reports: its brokers qualify inquiries, present offers and negotiate", rate: { pct: "sawPremium" }, min: "sawPremiumMin", sources: ["sawFeeSchedule", "sawFaq"] },
  { id: "sedo-broker", venue: "Sedo", option: "seller brokerage", route: "broker", rule: "Charged only once the name sells", rate: { pct: "sedoBrokerSc" }, minNote: "none on .com", sources: ["sedoPriceListSc", "sedoCostSc"] },
];

export const PRESET_PRICES = [2500, 10000, 50000, 250000] as const;
export const MAX_PRICE = 10_000_000;

/** The rate that applies at a price (Atom Premium's tier by price). */
export function rateAt(o: SellerOption, price: number): NumKey {
  if ("pct" in o.rate) return o.rate.pct;
  return o.rate.tiers.find((t) => t.upTo === null || price <= t.upTo)!.pct;
}

export type Proceeds = { option: SellerOption; ratePct: number; rateText: string; minimum: number; minText: string; fee: number; keeps: number; extra?: string };

export function proceeds(o: SellerOption, price: number): Proceeds {
  const k = rateAt(o, price);
  const minimum = o.min ? N[o.min].n : 0;
  const fee = r2(Math.max((price * N[k].n) / 100, minimum));
  return { option: o, ratePct: N[k].n, rateText: pct(k), minimum, minText: o.min ? money(minimum) : o.minNote ?? "None", fee, keeps: r2(price - fee) };
}

/* ------------------------------------------------------------------ lease to own and payment plans */

/** Afternic's lease-to-own discount (percentage points off the rate) by term; 2-12 months none. */
export function afternicDiscount(term: Term): NumKey | null {
  if (term >= 37) return "afternicLto37";
  if (term >= 25) return "afternicLto25";
  if (term >= 13) return "afternicLto13";
  return null;
}
export const TERM_LABEL: Record<Term, string> = { 0: "Paid in full", 12: "2 to 12 months", 24: "13 to 24 months", 36: "25 to 36 months", 60: "37 to 60 months" };

/**
 * Sales paid over time: Afternic's four rates less the term discount (never below 0%, $15 minimum on all sales), and Saw.com's
 * payment-plan commissions (Self Brokerage 15% or $250, plus the domain transfer cost; Premium Brokerage 15% or $500).
 */
export function planProceeds(price: number, term: Term): Proceeds[] {
  const d = afternicDiscount(term);
  const off = d ? N[d].n : 0;
  const afternic = OPTIONS.filter((o) => o.venue === "Afternic").map((o) => {
    const base = N[rateAt(o, price)].n;
    const rate = Math.max(base - off, N.afternicLtoFloor.n);
    const minimum = N.afternicMinSc.n;
    const fee = r2(Math.max((price * rate) / 100, minimum));
    return {
      option: { ...o, rule: d ? `${o.rule}; ${pct(d)} lease-to-own discount for ${TERM_LABEL[term]}` : `${o.rule}; no lease-to-own discount for ${TERM_LABEL[term]}`, sources: ["afternicSellSc", "afternicLtoSc", "afternicLtoBlog"] as SrcId[] },
      ratePct: rate,
      rateText: `${rate}%`,
      minimum,
      minText: money(minimum),
      fee,
      keeps: r2(price - fee),
    };
  });
  const sawSelf = OPTIONS.find((o) => o.id === "saw-self")!;
  const sawPrem = OPTIONS.find((o) => o.id === "saw-premium")!;
  const selfFee = r2(Math.max((price * N.sawPlanPct.n) / 100, N.sawPlanMin.n));
  const premFee = r2(Math.max((price * N.sawPremium.n) / 100, N.sawPlanMinNote.n));
  const saw: Proceeds[] = [
    {
      option: { ...sawSelf, option: "Self Brokerage, payment plan", rule: "Saw.com reports a payment-plan commission of 15% or $250, plus the domain transfer cost", sources: ["sawFeeSchedule"] },
      ratePct: N.sawPlanPct.n,
      rateText: pct("sawPlanPct"),
      minimum: N.sawPlanMin.n,
      minText: money(N.sawPlanMin.n),
      fee: selfFee,
      keeps: r2(price - selfFee),
      extra: "plus the domain transfer cost",
    },
    {
      option: { ...sawPrem, option: "Premium Brokerage, payment plan", rule: "Saw.com reports a minimum payment-plan commission of $500", sources: ["sawFeeSchedule"] },
      ratePct: N.sawPremium.n,
      rateText: pct("sawPremium"),
      minimum: N.sawPlanMinNote.n,
      minText: money(N.sawPlanMinNote.n),
      fee: premFee,
      keeps: r2(price - premFee),
    },
  ];
  return [...afternic, ...saw];
}

/* ------------------------------------------------------------------ inputs (URL state) */

export type CalcInput = { price: number | null; route: SaleRoute | "all"; term: Term };

/** ?price=20000&via=broker&term=36 → a clean input; anything out of range is ignored. */
export function parseCalcInput(q: { [k: string]: string | string[] | undefined }): CalcInput {
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : Array.isArray(v) ? v[0] : "");
  const raw = one(q.price).replace(/[$,\s]/g, "");
  const n = /^\d+(\.\d{1,2})?$/.test(raw) ? Number(raw) : NaN;
  const price = n >= 1 && n <= MAX_PRICE ? n : null;
  const via = one(q.via);
  const route = via === "marketplace" || via === "broker" ? via : "all";
  const t = Number(one(q.term));
  const term = (TERMS as readonly number[]).includes(t) ? (t as Term) : 0;
  return { price, route, term };
}

export const hasParams = (q: { [k: string]: string | string[] | undefined }) => ["price", "via", "term"].some((k) => q[k] !== undefined);

/** Latest and earliest check dates of the fee sources the calculator uses (dateModified = the latest). */
export function feeSources(): SrcId[] {
  const ids = new Set<SrcId>();
  for (const o of OPTIONS) o.sources.forEach((s) => ids.add(s));
  (["afternicLtoSc", "afternicLtoBlog"] as SrcId[]).forEach((s) => ids.add(s));
  return [...ids].sort((a, b) => SRC[a].url.localeCompare(SRC[b].url));
}
export const FEES_CHECKED = feeSources().map((s) => SRC[s].checked).sort().at(-1)!;
export const FEES_OLDEST = feeSources().map((s) => SRC[s].checked).sort()[0];
export const checkedLabel = (id: SrcId) => `checked ${fmtDate(SRC[id].checked)}`;

/** Rows that keep the seller the most at a price (ties share it). */
export function mostKept(rows: Proceeds[]): Set<string> {
  const top = Math.max(...rows.map((r) => r.keeps));
  return new Set(rows.filter((r) => r.keeps === top).map((r) => r.option.id + r.option.option));
}
