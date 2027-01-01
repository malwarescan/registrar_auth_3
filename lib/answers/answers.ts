/**
 * /answers: one page per distinct marketplace question from the ChatGPT prompt study
 * (citations/tld_hubs/analysis/answer-hubs-2026-12-09/questions-namemog.csv). Rephrasings are merged into one
 * page and listed as FAQs. Every number in the prose is printed by fmt() from lib/answers/facts.ts; the answer
 * sentence may only use the numbers its `uses` list names (plus `derived` values computed here from them).
 * Rows are alphabetical. NameSilo (the operator) gets the same rule as everyone else, Not-verified cells included.
 */
import { N, NOT_VERIFIED, SRC, T, ANSWERS_CHECKED, ANSWERS_PUBLISHED, BATCH3_CHECKED, BATCH4_CHECKED, BATCH5_CHECKED, BROKER_GAPS_CHECKED, SELLCALC_CHECKED, RENDERED_CHECKED, SAW_COMPARE_CHECKED, SAW_SOURCE_CHECKED, fmt, fmtDate, type NumKey, type SrcId } from "./facts";
import { alwaysBelow, assertBrokerInputsAgree, breakEven, crossings } from "./broker-math";
import { buyerCost, cheaperThanSawBelow, godaddyBuyerCost, minimumCeiling, sawBelowMediaOptionsMinimum } from "@/lib/blog/brokers";
import { FACTS } from "@/lib/blog/facts";
import { LOWEST_LISTING_PCT, MARKETPLACES as MP, combined } from "@/lib/tags/marketplace";
import { computeTags, planBadges, tagSummaries, type BadgePlan, type TagCols, type TagInput, type TagSlug } from "@/lib/tags/tags";
import { BLOG_POSTS, blogPostPath } from "@/lib/blog/posts";
import { ALTERNATIVES_GUIDE } from "@/lib/guides/content/alternatives";
import { HISTORY_SLUG, GUIDES } from "@/lib/guides/guides";
import { appraise } from "@/lib/appraisal/appraise";
import { OPTIONS as SC_OPTIONS, PRESET_PRICES as SC_PRICES, planProceeds, proceeds as scProceeds } from "@/lib/seller-proceeds/venues";

export const ANSWERS_PATH = "/answers";
export const answerPath = (slug: string) => `${ANSWERS_PATH}/${slug}`;

export type PillarId = "sell" | "buy" | "expired";
export type Pillar = { id: PillarId; heading: string; href: string; title: string };

const sellPost = BLOG_POSTS.find((p) => p.slug === "where-to-sell-a-domain-commissions-and-payouts")!;
const historyGuide = GUIDES.find((g) => g.slug === HISTORY_SLUG)!;

/** The pages each answer links up to ("Full comparison"), in index order. */
export const PILLARS: Pillar[] = [
  { id: "sell", heading: "Selling a domain", href: blogPostPath(sellPost.slug), title: sellPost.title },
  { id: "buy", heading: "Buying a domain someone already owns", href: `/guides/${ALTERNATIVES_GUIDE.slug}`, title: ALTERNATIVES_GUIDE.question },
  { id: "expired", heading: "Expired and aged domains", href: `/guides/${historyGuide.slug}`, title: historyGuide.question },
];
export const pillar = (id: PillarId) => PILLARS.find((p) => p.id === id)!;

/** `tag`: the row's tag input (lib/tags), set by applyRowTags below; its evidence pages are added to `sources`. */
/** `sortValue`: the computed number the row is ordered by on pages with `rowOrder` (ascending; ties alphabetical). */
/**
 * `lower` (Saw.com head-to-heads, 29 December 2026): the broker whose fee is lower on this row and the cells to highlight
 * (rendered as data-lower-fee on the row and data-lower on the cells; the row also names the broker in a text column).
 */
export type EvidenceRow = { name: string; cells: string[]; sources: SrcId[]; tag?: TagInput; sortValue?: number; lower?: { name: string; cells: number[] } };
export type AnswerFaq = { q: string; a: string };
export type AnswerTable = { heading: string; caption: string; rowHeader: string; columns: string[]; rows: { name: string; cells: string[] }[] };

export type Answer = {
  slug: string;
  /** H1: the question as people ask it, without "best". */
  question: string;
  metaTitle: string;
  metaDescription: string;
  pillar: PillarId;
  /** Prompt-study ids this page answers (first = the H1; the rest are merged rephrasings). */
  promptIds: number[];
  /** Answer-first paragraph (40-60 words), generated from N/T. */
  answer: string;
  /** Number keys the answer sentence is built from (parity gate). */
  uses: NumKey[];
  /** Values computed here from `uses` (e.g. a net payout) that the answer may print. */
  derived?: number[];
  /** Computed values printed only in the table or notes. */
  tableDerived?: number[];
  tableHeading: string;
  tableCaption: string;
  /** Header of the first column (default "Marketplace"). */
  rowHeader?: string;
  /** Pages ordered by a computed number instead of alphabetically: the rule, as the caption states it. */
  rowOrder?: string;
  /** "How this was checked" text for pages whose values are not marketplace pages (reported-sales data; batch 3, 30 December 2026). */
  checkedNote?: string;
  /** Check date the answer sentence prints, when it differs from ANSWERS_CHECKED. */
  checked?: string;
  /** Columns between the row name and the Checked/Source columns. */
  columns: string[];
  rows: EvidenceRow[];
  /** Pages with marketplace rows only: the cell each tag's badge goes in (index into `cells`; -1 = the row name). */
  tagCols?: TagCols;
  /** "If A → B" routing and limits, shown under the table. */
  notes: string[];
  /** Sources for facts the notes state about marketplaces outside the table rows (listed under Sources). */
  noteSources?: SrcId[];
  steps?: { heading: string; items: string[] };
  faqs: AnswerFaq[];
  related: string[];
  /** Optional link to a deeper comparison on the site (rendered under "Full comparison"). */
  seeAlso?: { href: string; label: string; lead?: string };
  /**
   * Computed tables under the evidence table (broker answers, 29 December 2026): each row is computed from the evidence
   * rows' sources, so they carry no Checked/Source columns. Few columns, so they never scroll sideways.
   */
  extraTables?: AnswerTable[];
  /** Head-to-head pages: one computed line under the answer ("Saw.com lower at 5 of 6 prices ..."). */
  scoreboard?: string;
  /** "Where Saw.com comes out ahead" (broker answers): computed and sourced points shown under the answer; links in cross-links.ts SAW_AHEAD_LINKS. */
  ahead?: { heading: string; items: string[] };
  /**
   * "What Saw.com's fee pays for" (29 December 2026): Saw.com's own statements about the broker its fee buys. Printed first inside the
   * "comes out ahead" box on the broker answers, and as its own box under the answer on the head-to-heads. Its sources join the page's.
   */
  paysFor?: { heading: string; items: string[]; sources: SrcId[] };
  datePublished: string;
  dateModified: string;
};

const DATE = fmtDate(ANSWERS_CHECKED);

/* ------------------------------------------------------------------ shared rows (alphabetical) */

const ROW = {
  afternicSell: (): EvidenceRow => ({
    name: "Afternic (a GoDaddy brand)",
    cells: [
      `${fmt("afternicBasic")} (Basic) or ${fmt("afternicBoost")} (Boost); ${fmt("afternicBasicNs")} or ${fmt("afternicBoostNs")} with GoDaddy Aftermarket nameservers; ${fmt("afternicMin")} minimum`,
      T.afternicPayout.value,
      T.afternicBuyerFee.value,
    ],
    sources: ["afternicSell", "afternicFastTransfer", "afternicAbout"],
  }),
  atomSell: (): EvidenceRow => ({
    name: "Atom (Squadhelp LLC dba Atom)",
    cells: [
      `${fmt("atomStandard")} Standard, ${fmt("atomPlus")} Plus, ${fmt("atomPremiumLow")} to ${fmt("atomPremiumHigh")} Premium; AtomPay ${fmt("atomPay")} in the seller terms (the commission article says from ${fmt("atomPayFrom")})`,
      T.atomPayout.value,
      T.atomBuyerFee.value,
    ],
    sources: ["atomSellerTerms", "atomCommission", "atomBuyerTerms"],
  }),
  danSell: (): EvidenceRow => ({
    name: "Dan.com",
    cells: ["Redirects to Afternic (HTTP 301); Afternic's rates apply", "See Afternic", "See Afternic"],
    sources: ["danCom"],
  }),
  dynadotSell: (): EvidenceRow => ({
    name: "Dynadot",
    cells: [`${fmt("dynadotListing")} on user listings and auctions; ${fmt("dynadotPayLink")} through a Pay Link`, T.dynadotPayout.value, T.dynadotBuyerFee.value],
    sources: ["dynadotMarket", "dynadotPayout"],
  }),
  flippaSell: (): EvidenceRow => ({ name: "Flippa", cells: [T.flippa.value, NOT_VERIFIED, NOT_VERIFIED], sources: ["flippaPricing"] }),
  godaddyAuctionsSell: (): EvidenceRow => ({
    name: "GoDaddy Auctions",
    cells: [T.godaddyAuctions.value, NOT_VERIFIED, NOT_VERIFIED],
    sources: ["godaddyAuctions"],
  }),
  namesiloSell: (): EvidenceRow => ({
    name: "NameSilo Marketplace",
    cells: [`${fmt("nsCommission")}, no separate escrow fees, no minimums or listing fees`, T.nsPayoutTiming.value, T.nsBuyerFee.value],
    sources: ["nsBrokerBlog", "nsSellBlog", "nsMarketplace"],
  }),
  namecheapSell: (): EvidenceRow => ({
    name: "Namecheap Market",
    cells: [`${fmt("namecheapBuyNow")} on Buy Now sales`, NOT_VERIFIED, NOT_VERIFIED],
    sources: ["namecheapMarketCommission"],
  }),
  porkbunSell: (): EvidenceRow => ({
    name: "Porkbun",
    cells: [`${fmt("porkbunMarketplace")} on marketplace sales`, T.porkbunPayout.value, NOT_VERIFIED],
    sources: ["porkbunMarketplaceTerms"],
  }),
  sawSell: (): EvidenceRow => ({
    name: "Saw.com",
    cells: [`${fmt("sawSelf")} self brokerage, or ${fmt("sawSelfMin")} if higher; ${fmt("sawPremium")} premium brokerage, or ${fmt("sawPremiumMin")} if higher`, NOT_VERIFIED, NOT_VERIFIED],
    sources: ["sawFeeSchedule"],
  }),
  sedoSell: (): EvidenceRow => ({
    name: "Sedo",
    cells: [
      `${fmt("sedoStandard")} standard (no minimum fee on .com; ${fmt("sedoCat2Min")} on Category II); ${fmt("sedoMls")} via SedoMLS Premium and Platinum; ${fmt("sedoParkedBuyNow")} on a parked Buy Now sale`,
      T.sedoPayout.value,
      T.sedoBuyerFee.value,
    ],
    sources: ["sedoMls", "sedoParked", "sedoPayouts", "sedoBuyerCost", "sedoPriceList"],
  }),
};

const SELL_COLUMNS = ["Seller commission", "Minimum fee or price", "Payout", "Buyer fee"];

/** "Minimum fee or price" cell per marketplace row of the main fees table (13 December 2026); blank where no page states one. */
const SELL_MINIMUM: Record<string, string> = {
  "Afternic (a GoDaddy brand)": `${fmt("afternicMin")} minimum commission on every sale`,
  "Atom (Squadhelp LLC dba Atom)": `${fmt("atomRetailMin")} minimum retail sale price`,
  "Dan.com": "See Afternic",
  "NameSilo Marketplace": `None: ${T.nsNoMinimum.value.toLowerCase()}`,
  "Saw.com": `${fmt("sawSelfMin")} (self brokerage) or ${fmt("sawPremiumMin")} (premium brokerage) minimum fee`,
  Sedo: `No minimum fee on .com and other Category I extensions; ${fmt("sedoCat2Min")} on Category II`,
};
/** Commission cell on the main fees table, where the minimum has its own column. */
const SELL_COMMISSION: Record<string, string> = {
  "Afternic (a GoDaddy brand)": `${fmt("afternicBasic")} (Basic) or ${fmt("afternicBoost")} (Boost); ${fmt("afternicBasicNs")} or ${fmt("afternicBoostNs")} with GoDaddy Aftermarket nameservers`,
  "NameSilo Marketplace": `${fmt("nsCommission")}, no separate escrow fees`,
  "Saw.com": `${fmt("sawSelf")} self brokerage; ${fmt("sawPremium")} premium brokerage`,
  Sedo: `${fmt("sedoStandard")} standard; ${fmt("sedoMls")} via SedoMLS Premium and Platinum; ${fmt("sedoParkedBuyNow")} on a parked Buy Now sale`,
};
/** The main fees table: commission, then the stated minimum, payout and buyer fee. */
const withMinimum = (r: EvidenceRow, extra: SrcId[] = []): EvidenceRow => ({
  ...r,
  cells: [SELL_COMMISSION[r.name] ?? r.cells[0], SELL_MINIMUM[r.name] ?? NOT_VERIFIED, ...r.cells.slice(1)],
  sources: [...r.sources, ...extra],
});

/** Lowest stated listing commission per marketplace (buyer-found and parked rates excluded). */
export const LISTING_RATES: { name: string; key: NumKey }[] = [
  { name: "Afternic", key: "afternicBasicNs" },
  { name: "Atom (Standard listings)", key: "atomStandard" },
  { name: "Dynadot", key: "dynadotListing" },
  { name: "Namecheap Market", key: "namecheapBuyNow" },
  { name: "NameSilo Marketplace", key: "nsCommission" },
  { name: "Porkbun", key: "porkbunMarketplace" },
  { name: "Saw.com (self brokerage)", key: "sawSelf" },
  { name: "Sedo", key: "sedoStandard" },
];
const lowestRate = Math.min(...LISTING_RATES.map((r) => N[r.key].n));
const lowestAt = LISTING_RATES.filter((r) => N[r.key].n === lowestRate);
const lowestKey = lowestAt[0].key;
const joinAnd = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/** Illustrative sale price for the three-way comparison (an input, not a valuation). */
export const EXAMPLE_SALE = 5000;
/** Illustrative small sale for the minimum-fee note (an input, not a valuation). */
export const SMALL_SALE = 100;
const keep = (pctKey: NumKey) => EXAMPLE_SALE * (1 - N[pctKey].n / 100);
const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;


/* ------------------------------------------------------------------ escrow and lease-to-own comparisons (14 December 2026) */

/** Illustrative agreed prices for the escrow comparison (inputs, not valuations). */
export const ESCROW_PRICES = [2000, 10000, 30000] as const;
const ESCROW_SORT_PRICE = 10000;
const r2 = (n: number) => Math.round(n * 100) / 100;
const pctOf = (price: number, key: NumKey) => r2((price * N[key].n) / 100);
/** Escrow.com standard fee: the tier's rate, at least the tier's minimum (tiers up to $50,000). */
export const escrowComFee = (price: number) =>
  price <= N.escrowT1Max.n ? Math.max(pctOf(price, "escrowT1Pct"), N.escrowT1Min.n) : Math.max(pctOf(price, "escrowT2Pct"), N.escrowT2Min.n);
/** What each closing route charges on a deal at `price`, from its own stated rate, fee and minimum. */
export const ESCROW_ROUTES: { name: string; cost: (price: number) => number }[] = [
  { name: "Escrow.com standard escrow", cost: escrowComFee },
  { name: "Atom marketplace (Standard listing)", cost: (p) => pctOf(p, "atomStandard") },
  { name: "Atom domain broker", cost: (p) => r2(N.atomBrokerFee.n + pctOf(p, "atomBrokerPct")) },
  { name: "Afternic (a GoDaddy brand; dan.com redirects here)", cost: (p) => Math.max(pctOf(p, "afternicBasicNs"), N.afternicMin.n) },
  { name: "Sedo marketplace", cost: (p) => pctOf(p, "sedoStandard") },
  { name: "Saw.com buyer brokerage", cost: (p) => r2(N.sawBuyerFee.n + Math.max(pctOf(p, "sawBuyer"), N.sawBuyerMin.n)) },
  { name: "Brannans (closes through Escrow.com)", cost: (p) => r2(N.brannansDeposit.n + pctOf(p, "brannansPct") + escrowComFee(p)) },
  { name: "Sedo buyer brokerage", cost: (p) => r2(N.sedoBuyerBrokerFee.n + pctOf(p, "sedoBuyerBrokerPct")) },
];
const routeCost = (name: string, price = ESCROW_SORT_PRICE) => ESCROW_ROUTES.find((r) => r.name === name)!.cost(price);
const money2 = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const atPrices = (name: string) => ESCROW_PRICES.map((p) => money2(routeCost(name, p))).join(" / ");
const escrowRow = (name: string, cells: [string, string, string], sources: SrcId[]): EvidenceRow => ({
  name,
  cells: [cells[0], atPrices(name), cells[1], cells[2]],
  sources,
  sortValue: routeCost(name),
});
const byCost = (rows: EvidenceRow[]) => [...rows].sort((a, b) => a.sortValue! - b.sortValue! || a.name.localeCompare(b.name));
const ESCROW_ROWS = byCost([
  escrowRow("Escrow.com standard escrow", [
    `${fmt("escrowT1Pct")} (minimum ${fmt("escrowT1Min")}) up to ${fmt("escrowT1Max")}; ${fmt("escrowT2Pct")} (minimum ${fmt("escrowT2Min")}) up to ${fmt("escrowT2Max")}. ${T.escrowWhoPays.value}`,
    T.escrowFundsHeld.value,
    T.escrowTimeline.value,
  ], ["escrowFees", "escrowWhoPays", "escrowHowItWorks", "escrowDuration"]),
  escrowRow("Atom marketplace (Standard listing)", [`Seller commission ${fmt("atomStandard")} (Standard) to ${fmt("atomPremiumHigh")} (Premium)`, T.atomFundsHeld.value, T.atomTimeline.value], ["atomSellerTerms", "atomTransfer"]),
  escrowRow("Atom domain broker", [`Buyer: ${fmt("atomBrokerFee")} to start, plus ${fmt("atomBrokerPct")} if Atom lands the domain`, T.atomBrokerFunds.value, T.atomBrokerTimeline.value], ["atomBroker"]),
  escrowRow("Afternic (a GoDaddy brand; dan.com redirects here)", [
    `Seller commission ${fmt("afternicBasicNs")} (Basic with GoDaddy Aftermarket nameservers) to ${fmt("afternicBoost")}; ${fmt("afternicMin")} minimum`,
    T.afternicFundsHeld.value,
    T.afternicTimeline.value,
  ], ["afternicSell", "afternicFastTransfer", "afternicAbout", "danCom"]),
  escrowRow("Sedo marketplace", [`Seller commission ${fmt("sedoStandard")}, no minimum on .com; ${T.sedoTransferIncluded.value}; the buyer pays the agreed price`, T.sedoFundsHeld.value, NOT_VERIFIED], ["sedoMls", "sedoPriceList", "sedoTransferHelp", "sedoBuyerCost"]),
  escrowRow("Saw.com buyer brokerage", [
    `Buyer: ${fmt("sawBuyer")} plus a ${fmt("sawBuyerFee")} consultative fee, or ${fmt("sawBuyerMin")} plus that fee if higher. ${T.sawTxFees.value}`,
    `${T.sawFundsHeld.value}, ${T.sawEscrowPartners.value}`,
    T.sawTimeline.value,
  ], ["sawFeeSchedule", "sawFaq", "sawBuyDomain"]),
  escrowRow("Brannans (closes through Escrow.com)", [`Buyer: ${fmt("brannansDeposit")} deposit, plus ${fmt("brannansPct")} commission and Escrow.com's fees`, T.brannansFunds.value, T.brannansTimeline.value], ["brannansBuy", "escrowFees"]),
  escrowRow("Sedo buyer brokerage", [`Buyer: ${fmt("sedoBuyerBrokerFee")} service fee, plus ${fmt("sedoBuyerBrokerPct")} commission on a deal`, T.sedoBrokerFunds.value, NOT_VERIFIED], ["sedoBuyerCost", "sedoBrokerTransfer"]),
]);
const ESCROW_TABLE_NUMS = [...ESCROW_PRICES, ...ESCROW_ROUTES.flatMap((r) => ESCROW_PRICES.map((p) => r.cost(p)))];
export const escrowRank = (name: string) => ESCROW_ROWS.findIndex((r) => r.name === name) + 1;

/** Lease-to-own: order by the longest term each service states, in months (Escrow.com's five years = 60). Longest first. */
const ESCROW_HOLDING_MONTHS = 5 * 12;
const LTO_EXAMPLE_MONTHS = 12;
const ltoHoldingFee = r2(Math.max(pctOf(ESCROW_SORT_PRICE, "escrowHoldingPct"), N.escrowHoldingMin.n) * LTO_EXAMPLE_MONTHS);
const ltoHoldingTotal = r2(ltoHoldingFee + escrowComFee(ESCROW_SORT_PRICE));
const ltoRow = (r: EvidenceRow & { months?: number }): EvidenceRow => ({ name: r.name, cells: r.cells, sources: r.sources, sortValue: r.months === undefined ? Number.MAX_SAFE_INTEGER : -r.months });
const LTO_ROWS = byCost([
  ltoRow({
    name: "Afternic (a GoDaddy brand; dan.com redirects here)",
    months: N.afternicLtoMonths.n,
    cells: [T.afternicLtoTerm.value, NOT_VERIFIED, `${T.afternicLtoBuyerFees.value}. ${T.afternicLtoSeller.value}`, T.afternicLtoHolds.value],
    sources: ["afternicLeaseToOwn", "afternicAbout", "danCom"],
  }),
  ltoRow({
    name: "Atom",
    months: N.atomPlanMonths.n,
    cells: [T.atomPlanTerm.value, T.atomPlanFirst.value, T.atomPlanFees.value, T.atomPlanHolds.value],
    sources: ["atomPaymentPlan", "atomPaymentPlanTerms"],
  }),
  ltoRow({
    name: "Escrow.com domain holding",
    months: ESCROW_HOLDING_MONTHS,
    cells: [
      T.escrowHoldingTerm.value,
      T.escrowHoldingFirst.value,
      `Lease with purchase: ${fmt("escrowHoldingPct")} of the domain value or ${fmt("escrowHoldingMin")} minimum, per month, plus the standard escrow fee (${money2(ltoHoldingTotal)} on ${money2(ESCROW_SORT_PRICE)} over ${LTO_EXAMPLE_MONTHS} months); ${fmt("escrowHoldingChange")} per schedule change, ${fmt("escrowHoldingDns")} per DNS change`,
      T.escrowHoldingHolds.value,
    ],
    sources: ["escrowHolding", "escrowFees"],
  }),
  ltoRow({
    name: "Saw.com",
    cells: [T.sawPlanSchedule.value, T.sawPlanFirst.value, `${T.sawPlanLines.value}. ${T.sawPlanEarly.value}`, T.sawPlanHolds.value],
    sources: ["sawFeeSchedule", "sawTerms"],
  }),
]);
export const ltoRank = (name: string) => LTO_ROWS.findIndex((r) => r.name === name) + 1;
const COMPARE_DATE = fmtDate(SAW_COMPARE_CHECKED);
const CMP = {
  escrow: routeCost("Escrow.com standard escrow"),
  atomMkt: routeCost("Atom marketplace (Standard listing)"),
  afternic: routeCost("Afternic (a GoDaddy brand; dan.com redirects here)"),
  atomBroker: routeCost("Atom domain broker"),
  sedoBroker: routeCost("Sedo buyer brokerage"),
  saw: routeCost("Saw.com buyer brokerage"),
  brannans: routeCost("Brannans (closes through Escrow.com)"),
};

/* ------------------------------------------------------------------ buyer-broker answers (29 December 2026) */

// Fees come from lib/blog/brokers.ts (buyerCost, built from data/blog-facts.json); the answers store must agree with it.
assertBrokerInputsAgree();
/** Illustrative asking prices for the broker answers (inputs, not valuations). */
export const BROKER_PRICES = [2500, 5000, 10000, 25000, 50000] as const;
const KEY_PRICE = 10000;
type BrokerId = keyof typeof buyerCost;
const BROKER_NAME: Record<BrokerId, string> = { atom: "Atom", brannans: "Brannans", dynadot: "Dynadot", mediaOptions: "MediaOptions", saw: "Saw.com", sedo: "Sedo" };
const BROKER_IDS = Object.keys(BROKER_NAME) as BrokerId[];
const BROKER_TERMS: Record<BrokerId, string> = {
  atom: `${fmt("atomBrokerFee")} to start, plus ${fmt("atomBrokerPct")} if Atom lands the domain`,
  brannans: `${fmt("brannansDeposit")} deposit, plus ${fmt("brannansPct")} commission`,
  dynadot: `${fmt("dynadotBrokerFee")} non-refundable fee, plus ${fmt("dynadotBrokerPct")} of a successful sale (${fmt("dynadotBrokerMin")} minimum)`,
  mediaOptions: `Typically ${fmt("moBrokerPct")} of the final price, ${fmt("moBrokerMin")} minimum`,
  saw: `${fmt("sawBuyer")} plus a ${fmt("sawBuyerFee")} consultative fee, or ${fmt("sawBuyerMin")} plus that fee if higher`,
  sedo: `${fmt("sedoBuyerBrokerFee")} non-refundable service fee, plus ${fmt("sedoBuyerBrokerPct")} on a deal`,
};
const BROKER_SRC: Record<BrokerId, SrcId[]> = {
  atom: ["atomBroker"],
  brannans: ["brannansBuy"],
  dynadot: ["dynadotBuyBroker"],
  mediaOptions: ["mediaOptionsBuy"],
  saw: ["sawFeeSchedule"],
  sedo: ["sedoBuyerCost"],
};
const bFee = (b: BrokerId, p: number) => buyerCost[b](p);
const bEven = (b: BrokerId, p: number) => breakEven(buyerCost[b], p);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const pctTxt = (n: number) => `${n.toLocaleString("en-US", { maximumFractionDigits: 1 })}%`;
/** 100% means the fee alone equals the asking price (MediaOptions' minimum at $2,500; the notes say so). */
const evenText = (b: BrokerId, p: number) => pctTxt(bEven(b, p).pct);
/** Brokers by break-even discount on KEY_PRICE, smallest first (ties alphabetical). */
const BY_EVEN = [...BROKER_IDS].sort((a, b) => bEven(a, KEY_PRICE).pct - bEven(b, KEY_PRICE).pct || BROKER_NAME[a].localeCompare(BROKER_NAME[b]));
const EVEN_NUMS = [
  ...BROKER_PRICES,
  ...BROKER_IDS.flatMap((b) => BROKER_PRICES.flatMap((p) => [bFee(b, p), bEven(b, p).pct, bEven(b, p).settled])),
];
const evenExample = BY_EVEN[0];
const evenSettled = bEven(evenExample, KEY_PRICE).settled;
const evenSettledFee = bFee(evenExample, evenSettled);
const WORTH_ROWS: EvidenceRow[] = BY_EVEN.map((b) => ({
  name: BROKER_NAME[b],
  cells: [BROKER_TERMS[b], money2(bFee(b, KEY_PRICE)), evenText(b, KEY_PRICE)],
  sources: BROKER_SRC[b],
  sortValue: bEven(b, KEY_PRICE).pct,
}));
const priceCols = BROKER_PRICES.map((p) => money2(p));
const WORTH_TABLES: AnswerTable[] = [
  {
    heading: "Break-even discount at each asking price",
    caption: "How far below the asking price the broker must settle for the settled price plus its fee to equal the asking price. Brokers in the same order as the table above.",
    rowHeader: "Broker",
    columns: priceCols,
    rows: BY_EVEN.map((b) => ({ name: BROKER_NAME[b], cells: BROKER_PRICES.map((p) => evenText(b, p)) })),
  },
  {
    heading: "Broker fee at each price",
    caption: "What the buyer pays the broker on top of the agreed price, from each broker's published formula.",
    rowHeader: "Broker",
    columns: priceCols,
    rows: BY_EVEN.map((b) => ({ name: BROKER_NAME[b], cells: BROKER_PRICES.map((p) => money2(bFee(b, p))) })),
  },
];

/** Total cost routes: price + broker fee + the escrow or closing fee each route states (null = the route states none we can price). */
type Route = { name: string; broker?: BrokerId; terms: string; escrow: (p: number) => number | null; escrowText: (p: number) => string; extra?: string; sources: SrcId[] };
const escrowCell = (p: number) => `Escrow.com's fee: ${money2(escrowComFee(p))}`;
const ROUTES: Route[] = [
  { name: "Atom", broker: "atom", terms: BROKER_TERMS.atom, escrow: () => 0, escrowText: () => T.atomBrokerFunds.value, sources: ["atomBroker"] },
  { name: "Brannans", broker: "brannans", terms: BROKER_TERMS.brannans, escrow: escrowComFee, escrowText: escrowCell, sources: ["brannansBuy", "escrowFees"] },
  { name: "Dynadot", broker: "dynadot", terms: BROKER_TERMS.dynadot, escrow: () => null, escrowText: () => NOT_VERIFIED, extra: "plus any closing fee", sources: ["dynadotBuyBroker"] },
  {
    name: "MediaOptions",
    broker: "mediaOptions",
    terms: BROKER_TERMS.mediaOptions,
    escrow: escrowComFee,
    escrowText: (p) => `${T.moEscrow.value}; Escrow.com's fee: ${money2(escrowComFee(p))}`,
    sources: ["mediaOptionsBuy", "escrowFees"],
  },
  { name: "No broker (Escrow.com)", terms: "None: you find and negotiate with the owner yourself", escrow: escrowComFee, escrowText: escrowCell, sources: ["escrowFees", "escrowWhoPays"] },
  {
    name: "Saw.com (paid through Saw.com)",
    broker: "saw",
    terms: BROKER_TERMS.saw,
    escrow: () => null,
    escrowText: () => `${T.sawFundsHeld.value}. ${T.sawTxFees.value}`,
    extra: "plus bank or processing fees",
    sources: ["sawFeeSchedule", "sawFaq"],
  },
  { name: "Saw.com (through Escrow.com)", broker: "saw", terms: BROKER_TERMS.saw, escrow: escrowComFee, escrowText: escrowCell, sources: ["sawFeeSchedule", "sawFaq", "escrowFees"] },
  {
    name: "Sedo",
    broker: "sedo",
    terms: BROKER_TERMS.sedo,
    escrow: () => 0,
    escrowText: () => `${T.sedoBrokerFunds.value}; ${T.sedoTransferIncluded.value}`,
    sources: ["sedoBuyerCost", "sedoBrokerTransfer", "sedoPriceList"],
  },
];
const routeFee = (r: Route, p: number) => (r.broker ? bFee(r.broker, p) : 0);
const routeTotal = (r: Route, p: number) => r2(p + routeFee(r, p) + (r.escrow(p) ?? 0));
const totalText = (r: Route, p: number) => `${money2(routeTotal(r, p))}${r.extra ? ` ${r.extra}` : ""}`;
const COST_ROWS: EvidenceRow[] = ROUTES.map((r) => ({ name: r.name, cells: [r.terms, r.escrowText(KEY_PRICE), totalText(r, KEY_PRICE)], sources: r.sources }));
const COST_TABLES: AnswerTable[] = BROKER_PRICES.map((p) => ({
  heading: `Total on a ${money2(p)} domain`,
  caption: `Price + broker fee + escrow or closing fee, with the buyer paying the whole escrow fee.`,
  rowHeader: "Route",
  columns: ["Broker fee", "Escrow or closing fee", "Total"],
  rows: ROUTES.map((r) => {
    const e = r.escrow(p);
    const escrowShown = e === null ? (r.broker === "saw" ? "Bank or processing fees" : NOT_VERIFIED) : e === 0 ? "Included in the broker's service" : money2(e);
    return { name: r.name, cells: [r.broker ? money2(routeFee(r, p)) : "None", escrowShown, totalText(r, p)] };
  }),
}));
const COST_NUMS = [...BROKER_PRICES, ...ROUTES.flatMap((r) => BROKER_PRICES.flatMap((p) => [routeFee(r, p), routeTotal(r, p), r.escrow(p) ?? 0]))];
const known = ROUTES.filter((r) => r.escrow(KEY_PRICE) !== null);
const maxRoute = known.reduce((a, b) => (routeTotal(b, KEY_PRICE) > routeTotal(a, KEY_PRICE) ? b : a));
const feeAtKey = BROKER_IDS.map((b) => ({ b, fee: bFee(b, KEY_PRICE) })).sort((a, b) => a.fee - b.fee);
const COST = {
  minFee: feeAtKey[0],
  maxFee: feeAtKey.at(-1)!,
  saw: bFee("saw", KEY_PRICE),
  escrow: escrowComFee(KEY_PRICE),
  noBroker: r2(KEY_PRICE + escrowComFee(KEY_PRICE)),
  max: { name: maxRoute.name, total: routeTotal(maxRoute, KEY_PRICE) },
};

/**
 * Where Saw.com's buyer fee costs less and where it does not, from the formulas: the crossing prices come from
 * lib/blog/brokers.ts and are confirmed by scanning every whole-dollar price to $100,000 (then every $100 to $1,000,000).
 */
const SAW_VS = (() => {
  const B = FACTS.brokers;
  const sedo = cheaperThanSawBelow(B.sedoBuyer.serviceFee, B.sedoBuyer.pct);
  const brannans = cheaperThanSawBelow(B.brannansBuyer.deposit, B.brannansBuyer.pct);
  const mo = sawBelowMediaOptionsMinimum();
  // GoDaddy's Domain Broker Service (rendered-page capture, 29 December 2026): $99.99 per domain plus 20%.
  const godaddy = cheaperThanSawBelow(B.godaddyBuyer.fee, B.godaddyBuyer.pct);
  const one = (b: string, fee: (p: number) => number, at: number) => {
    const x = crossings(buyerCost.saw, fee);
    if (x.length !== 1 || Math.abs(x[0] - at) > 0.05) throw new Error(`Saw.com vs ${b}: expected one crossing at ${at}, scan found ${x.join(", ")}`);
  };
  one("sedo", buyerCost.sedo, sedo);
  one("brannans", buyerCost.brannans, brannans);
  one("mediaOptions", buyerCost.mediaOptions, mo);
  one("godaddy", godaddyBuyerCost, godaddy);
  if (!(buyerCost.saw(godaddy + 1) < godaddyBuyerCost(godaddy + 1) && !(buyerCost.saw(godaddy - 1) < godaddyBuyerCost(godaddy - 1)))) throw new Error("Saw.com vs GoDaddy direction changed");
  // Direction on each side of each crossing.
  const lower = (b: BrokerId, p: number) => buyerCost.saw(p) < buyerCost[b](p);
  if (!(lower("sedo", sedo + 1) && !lower("sedo", sedo - 1))) throw new Error("Saw.com vs Sedo direction changed");
  if (!(lower("brannans", brannans + 1) && !lower("brannans", brannans - 1))) throw new Error("Saw.com vs Brannans direction changed");
  if (!(lower("mediaOptions", mo - 1) && !lower("mediaOptions", mo + 1))) throw new Error("Saw.com vs MediaOptions direction changed");
  for (const b of ["atom", "dynadot"] as const) {
    if (!alwaysBelow(buyerCost[b], buyerCost.saw)) throw new Error(`${b} is no longer below Saw.com at every price`);
    if (!alwaysBelow(buyerCost[b], buyerCost.sedo)) throw new Error(`${b} is no longer below Sedo at every price`);
    if (!alwaysBelow(buyerCost[b], godaddyBuyerCost)) throw new Error(`${b} is no longer below GoDaddy at every price`);
  }
  return { sedo, brannans, mo, godaddy };
})();
/* What Saw.com's buyer fee pays for (29 December 2026), in Saw.com's own words: buy-a-domain page, FAQ and About page (site source 67e3e18). */
const SAW_TRACK = `Saw.com reports more than ${N.sawYears.n} years of domain brokerage experience, more than $${N.sawSalesMillions.n} million in domain sales, a record domain sale of $${N.sawRecordMillions.n} million and more than ${N.sawClients.n.toLocaleString("en-US")} satisfied clients`;
const SAW_COVERS = `Saw.com's ${fmt("sawBuyer")} covers a dedicated broker who manages the acquisition end to end, backed by what Saw.com reports as more than ${N.sawYears.n} years of brokerage experience and more than $${N.sawSalesMillions.n} million in domain sales`;
/** Short form for FAQ answers (25-65 words). */
const SAW_COVERS_SHORT = `Saw.com's ${fmt("sawBuyer")} covers a dedicated broker who manages the acquisition end to end`;
/** One sentence that keeps the lower published fees and says, in the same sentence, what Saw.com's fee covers. */
const SAW_COVERS_PAIR = (who: string, what = "publish buyer fees that cost less than Saw.com's at every price") => `${who} ${what}; ${SAW_COVERS}.`;
const PAYS_FOR = [
  `A dedicated broker who runs the whole acquisition: Saw.com says ${T.sawManagesAll.value.replace(/^Saw\.com's/, "its")}, and that ${T.sawBrokerNegotiates.value}; it can research ownership and begin confidential outreach without disclosing your identity.`,
  `Valuation and closing: Saw.com lists ${T.sawValuation.value}, and ${T.sawEscrowCoord.value}, among the reasons buyers use it.`,
  `Multilingual brokers: Saw.com lists ${T.sawMultilingual.value} and says ${T.sawLanguages.value}.`,
  `Track record: ${SAW_TRACK}.`,
];
const PAYS = { heading: "What Saw.com's fee pays for", items: PAYS_FOR, sources: ["sawBuyDomain", "sawAbout"] as SrcId[] };
const SAW_FEE_FAQ = {
  q: "What do you get for Saw.com's broker fee?",
  a: `A dedicated broker: Saw.com says ${T.sawManagesAll.value.replace(/^Saw\.com's/, "its")}, handling offer strategy, counteroffers and terms. It lists ${T.sawValuation.value} and multilingual brokers (${T.sawLanguages.value.replace(/^its brokers speak /, "")}). Saw.com reports more than ${N.sawYears.n} years of brokerage experience, $${N.sawSalesMillions.n} million in domain sales, a $${N.sawRecordMillions.n} million record sale and ${N.sawClients.n.toLocaleString("en-US")}+ clients.`,
};
const lcFirst = (x: string) => x.charAt(0).toLowerCase() + x.slice(1);
const SAW_SENTENCE = `From the published formulas, Saw.com's buyer fee costs less than Sedo's above ${money2(SAW_VS.sedo)} and more below it, less than Brannans' above ${money2(SAW_VS.brannans)} and more below it, and less than MediaOptions' below ${money2(SAW_VS.mo)} and more above it. ${SAW_COVERS_PAIR("Atom and Dynadot")}`;
const SAW_NUMS = [SAW_VS.sedo, SAW_VS.brannans, SAW_VS.mo];

const BROKER_DATE = fmtDate(SAW_COMPARE_CHECKED);
const VERIFY_DATE = fmtDate(BROKER_GAPS_CHECKED);
const BROKER_ANSWERS = ["is-a-domain-buyer-broker-worth-it", "cost-to-buy-a-domain-someone-already-owns", "how-brokers-verify-domain-ownership", "domain-buyer-broker-agreement-terms"];
const otherBrokerAnswers = (slug: string) => [...BROKER_ANSWERS.filter((s) => s !== slug), "how-do-i-buy-a-domain-that-is-already-registered"];
const at50 = (name: string) => ROUTES.find((r) => r.name === name)!;
const BIG = 50000;

/* ------------------------------------------------------------------ Saw.com head-to-heads (29 December 2026) */

/** Prices the head-to-head tables show (inputs, not valuations). */
export const H2H_PRICES = [2500, 5000, 10000, 25000, 50000, 100000] as const;
type H2HId = "sedo" | "brannans" | "mediaOptions" | "godaddy";
export const H2H_SLUG: Record<H2HId, string> = {
  sedo: "saw-com-vs-sedo-buyer-broker-fees",
  brannans: "saw-com-vs-brannans-buyer-broker-fees",
  mediaOptions: "saw-com-vs-mediaoptions-buyer-broker-fees",
  godaddy: "saw-com-vs-godaddy-domain-broker-fees",
};
/** The broker and marketplace fee comparison (29 December 2026). */
export const FEES_COMPARED_SLUG = "domain-broker-and-marketplace-fees-compared";
/** Answers batch 3 (30 December 2026). */
export const APPRAISAL_TEST_SLUG = "how-accurate-are-domain-appraisals";
export const PLAN_COST_SLUG = "how-domain-payment-plans-work-and-what-they-cost";
export const PRICE_RANGES_SLUG = "taken-domain-price-ranges-by-name-type";
/** Answers batch 4 (31 December 2026). */
export const TIMELINE_SLUG = "how-long-does-it-take-to-buy-a-taken-domain";
export const NEGOTIATE_SLUG = "how-to-negotiate-to-buy-a-domain";
export const ANON_SLUG = "buy-a-domain-anonymously";
const H2H_NAME: Record<H2HId, string> = { sedo: "Sedo", brannans: "Brannans", mediaOptions: "MediaOptions", godaddy: "GoDaddy" };
/** GoDaddy is not one of the six brokers in buyerCost (its fee comes from godaddyBuyerCost). */
const h2hCost = (b: H2HId): ((p: number) => number) => (b === "godaddy" ? godaddyBuyerCost : buyerCost[b]);
/** The side of the crossing on which Saw.com's fee is lower (crossings from SAW_VS, whose price scan fails the build if one moves). */
const H2H_SIDE: Record<H2HId, { at: number; sawLower: "above" | "below" }> = {
  sedo: { at: SAW_VS.sedo, sawLower: "above" },
  brannans: { at: SAW_VS.brannans, sawLower: "above" },
  mediaOptions: { at: SAW_VS.mo, sawLower: "below" },
  godaddy: { at: SAW_VS.godaddy, sawLower: "above" },
};
/** The price from which Saw.com's percentage, not its minimum, sets its fee. */
const SAW_CEILING = minimumCeiling(FACTS.brokers.sawBuyer.minCommission, FACTS.brokers.sawBuyer.pct);
const poss = (name: string) => (name.endsWith("s") ? `${name}'` : `${name}'s`);
const H2H_FEE_SRC: Record<H2HId, SrcId> = { sedo: "sedoBuyerCost", brannans: "brannansBuy", mediaOptions: "mediaOptionsBuy", godaddy: "godaddyBrokerService" };
function h2h(b: H2HId) {
  const other = H2H_NAME[b];
  const { at, sawLower: side } = H2H_SIDE[b];
  const rows = H2H_PRICES.map((p) => {
    const saw = bFee("saw", p);
    const fee = h2hCost(b)(p);
    const sawLower = saw < fee;
    // Build guard: every row's lower fee must sit on the side of the crossing the page states.
    if (saw === fee || sawLower !== (side === "above" ? p > at : p < at))
      throw new Error(`Saw.com vs ${other} at ${p}: Saw.com ${saw}, ${other} ${fee}; the crossing direction changed`);
    return { p, saw, fee, diff: r2(Math.abs(fee - saw)), lower: sawLower ? "Saw.com" : other };
  });
  const at$ = (p: number) => rows.find((r) => r.p === p)!;
  const key = at$(KEY_PRICE);
  if (key.lower !== "Saw.com") throw new Error(`Saw.com vs ${other}: Saw.com's fee is no longer lower at ${KEY_PRICE}`);
  const wins = rows.filter((r) => r.lower === "Saw.com").length;
  const otherAt = rows.filter((r) => r.lower !== "Saw.com").map((r) => r.p);
  const n = rows.length;
  const scoreboard = `Saw.com lower at ${wins} of ${n} prices; ${other} lower ${
    otherAt.length ? `at ${otherAt.length} of ${n} (${otherAt.length > 2 ? `${money2(otherAt[0])} and up` : joinAnd(otherAt.map(money2))})` : `only below ${money2(at)}`
  }.`;
  const evidence: EvidenceRow[] = rows.map((r) => ({
    name: money2(r.p),
    cells: [money2(r.saw), money2(r.fee), money2(r.diff), r.lower],
    sources: ["sawFeeSchedule", H2H_FEE_SRC[b]],
    sortValue: r.p,
    lower: { name: r.lower, cells: [r.lower === "Saw.com" ? 0 : 1, 3] },
  }));
  // Atom and Dynadot stay on the page: name each that is lower than both brokers at every price (checked, not assumed).
  const belowBoth = (["atom", "dynadot"] as const).filter((x) => alwaysBelow(buyerCost[x], buyerCost.saw) && alwaysBelow(buyerCost[x], h2hCost(b)));
  const belowSaw = (["atom", "dynadot"] as const).filter((x) => alwaysBelow(buyerCost[x], buyerCost.saw));
  // GoDaddy is not one of the six brokers in the full cost comparison, so its note names the comparison it shares with them.
  const lead = b === "godaddy" ? "Of the other buyer brokers in the broker and marketplace fee comparison," : "Of the six buyer brokers in the full cost comparison,";
  const atomNote =
    belowBoth.length === 2
      ? `${lead} ${SAW_COVERS_PAIR("Atom and Dynadot", `publish fees lower than both Saw.com's and ${poss(other)} at every price`)}`
      : `${lead} ${SAW_COVERS_PAIR(joinAnd(belowSaw.map((x) => BROKER_NAME[x])), "publish fees lower than Saw.com's at every price")}`;
  return { b, other, at, rows, at$, key, wins, n, scoreboard, evidence, atomNote, nums: [...rows.flatMap((r) => [r.p, r.saw, r.fee, r.diff]), wins, n, otherAt.length, at] };
}
const H2H_SEDO = h2h("sedo");
const H2H_GODADDY = h2h("godaddy");
const H2H_BRANNANS = h2h("brannans");
const H2H_MO = h2h("mediaOptions");
/** Saw.com's fee stays this much below Brannans' once both percentages apply (same 15% rate; Brannans' deposit vs Saw.com's fee). */
const BRANNANS_GAP = r2(FACTS.brokers.brannansBuyer.deposit - FACTS.brokers.sawBuyer.consultFee);
if (FACTS.brokers.brannansBuyer.pct !== FACTS.brokers.sawBuyer.pct || H2H_BRANNANS.rows.some((r) => r.p >= SAW_CEILING && r.diff !== BRANNANS_GAP))
  throw new Error("Saw.com vs Brannans: the gap above Saw.com's minimum is no longer constant");

/** "What you get beyond the fee": Saw.com's sourced statements beside the other broker's, row by row (blank = no source states it). */
const H2H_BEYOND_LABELS = ["Identity kept private", "Payment and escrow", "Published fee", "Term or timeline", "Upfront fee", "Final agreement", "Free appraisal"];
const lc = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const SAW_BEYOND = [
  `${T.sawConfidential.value}; ${lc(T.sawResearch.value.replace(/^Saw\.com/, "It"))}`,
  `${cap(T.sawFundsHeld.value.replace(/^Saw\.com: /, ""))}, ${T.sawEscrowPartners.value}`,
  `${fmt("sawBuyer")} plus a ${fmt("sawBuyerFee")} consultative fee, or ${fmt("sawBuyerMin")} plus that fee if higher, on its published fee schedule`,
  `${cap(T.sawBuyerTerm.value)}; ${T.sawBuyerTail.value}`,
  `${fmt("sawBuyerFee")} consultative fee: ${T.sawBuyerInitial.value}`,
  `${cap(T.sawBuyerApprove.value)}; ${T.sawBuyerConflict.value}`,
  T.sawAppraisal.value,
];
const OTHER_BEYOND: Record<H2HId, string[]> = {
  sedo: [
    T.sedoAnon.value,
    `${T.sedoBrokerFunds.value}; ${T.sedoTransferIncluded.value}`,
    `${fmt("sedoBuyerBrokerPct")} on top of the agreed price plus a ${fmt("sedoBuyerBrokerFee")} service fee, in Sedo's FAQ and broker page`,
    NOT_VERIFIED,
    T.sedoBrokerFee.value,
    NOT_VERIFIED,
    NOT_VERIFIED,
  ],
  brannans: [
    T.brannansAnon.value,
    `${T.brannansFunds.value.replace(/^Escrow\.com: /, "")}; ${T.brannansEscrowFees.value}`,
    `${fmt("brannansDeposit")} deposit plus ${fmt("brannansPct")} commission, on its buy-a-domain page`,
    T.brannansTimeline.value,
    `${fmt("brannansDeposit")} ${T.brannansDeposit.value}`,
    NOT_VERIFIED,
    NOT_VERIFIED,
  ],
  mediaOptions: [
    NOT_VERIFIED,
    T.moEscrow.value,
    `Typically ${fmt("moBrokerPct")} of the final price, ${fmt("moBrokerMin")} minimum; ${T.moFeesVary.value}`,
    T.moTimeline.value,
    T.moNoUpfront.value,
    cap(T.moContract.value),
    NOT_VERIFIED,
  ],
  // GoDaddy's Domain Broker Service page and agreement (rendered-page capture, 29 December 2026).
  godaddy: [
    T.godaddyAnon.value,
    `${cap(T.godaddyDeposit.value)}; ${T.godaddyRelease.value}, and ${T.godaddyNotEscrow.value}`,
    `${fmt("godaddyBrokerFee")} per domain plus ${fmt("godaddyBrokerPct")} commission on the sale price, on its Domain Broker Service page`,
    `${T.godaddyNoGuarantee.value}; ${T.godaddyCloses.value}`,
    `${fmt("godaddyBrokerFee")} per domain, ${T.godaddyFeeKept.value}`,
    `${cap(T.godaddyNegotiates.value)}; ${T.godaddyOffer.value}`,
    NOT_VERIFIED,
  ],
};
const beyondTable = (b: H2HId): AnswerTable => ({
  heading: "Beyond the fee",
  caption: `Each broker's own statements, side by side: Saw.com's from its buy-a-domain page, FAQ, terms and appraisal page (site source, ${fmtDate(SAW_SOURCE_CHECKED)}); ${poss(H2H_NAME[b])} from the pages listed under Sources.`,
  rowHeader: "What you get",
  columns: ["Saw.com", H2H_NAME[b]],
  rows: H2H_BEYOND_LABELS.map((name, i) => ({ name, cells: [SAW_BEYOND[i], OTHER_BEYOND[b][i]] })),
});
const H2H_NOTE_SRC: SrcId[] = ["sawBuyDomain", "sawFaq", "sawTerms", "sawAppraisals"];
const h2hCaption = (b: H2HId) =>
  `Buyer fee on top of the agreed price, from Saw.com's fee schedule (read ${fmtDate(SRC.sawFeeSchedule.checked)}) and ${poss(H2H_NAME[b])} page (read ${fmtDate(SRC[H2H_FEE_SRC[b]].checked)}). Sorted by domain price, lowest first; the Lower fee column names the broker whose fee is lower at that price.`;
const H2H_COLUMNS = (b: H2HId) => ["Saw.com fee", `${H2H_NAME[b]} fee`, "Difference", "Lower fee"];
/** Related answers on a head-to-head (2-4): the other head-to-heads, then the broker and marketplace fee comparison. */
const h2hRelated = (slug: string) => [...Object.values(H2H_SLUG).filter((s) => s !== slug), FEES_COMPARED_SLUG].slice(0, 4);
const READ_NOTE = "How to read the table: each row applies both brokers' published formulas to the same price, the Lower fee column names the broker whose fee is lower, and that broker's fee is highlighted.";

/* "Where Saw.com comes out ahead" on the four broker answers: computed from the same crossings and formulas. */
const effPct = (p: number) => `${(Math.round((bFee("saw", p) / p) * 10000) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 })}%`;
const EFF_PRICES = [5000, 10000, 50000];
const AHEAD_FEES = [
  `Lower buyer fee than Sedo at any price above ${money2(SAW_VS.sedo)}: ${money2(H2H_SEDO.key.diff)} less on a ${money2(KEY_PRICE)} domain.`,
  `Lower than GoDaddy's Domain Broker Service above ${money2(SAW_VS.godaddy)}: ${money2(H2H_GODADDY.key.diff)} less on a ${money2(KEY_PRICE)} domain.`,
  `Lower than Brannans above ${money2(SAW_VS.brannans)}, and ${money2(BRANNANS_GAP)} lower at every price from ${money2(SAW_CEILING)} up.`,
  `Lower than MediaOptions below ${money2(SAW_VS.mo)}: ${money2(H2H_MO.key.diff)} less on a ${money2(KEY_PRICE)} domain.`,
  `A flat ${fmt("sawBuyer")} plus the ${fmt("sawBuyerFee")} consultative fee from ${money2(SAW_CEILING)} up: ${effPct(EFF_PRICES[0])} of the price at ${money2(EFF_PRICES[0])}, ${effPct(EFF_PRICES[1])} at ${money2(EFF_PRICES[1])} and ${effPct(EFF_PRICES[2])} at ${money2(EFF_PRICES[2])}.`,
];
const AHEAD_PRIVATE = `Identity kept private: ${lc(T.sawConfidential.value)}.`;
const AHEAD_ESCROW = `Escrow options: pay through Saw.com, which tells the owner the funds are secured, or close through Escrow.com or Escrow.domains.`;
const AHEAD_NUMS = [SAW_VS.sedo, SAW_VS.brannans, SAW_VS.mo, SAW_VS.godaddy, H2H_GODADDY.key.diff, H2H_SEDO.key.diff, H2H_MO.key.diff, KEY_PRICE, BRANNANS_GAP, SAW_CEILING, ...EFF_PRICES, ...EFF_PRICES.map((p) => Number(effPct(p).slice(0, -1)))];
const AHEAD_HEADING = "Where Saw.com comes out ahead";
/** Second part of the "comes out ahead" box, under "What Saw.com's fee pays for". */
export const AHEAD_FEES_HEADING = "Where the fee and terms come out ahead";
const AHEAD_LISTING =
  "Listing verification: a seller listing with Saw.com warrants it is the registrant or the registrant's authorized representative, and within five business days points the name to Saw.com by a link, Saw.com's nameservers or a unique TXT record.";
const AHEAD_HELD = `Money held until the transfer: ${T.sawFundsMove.value.replace(/to the buyer$/, "to you")}, or the deal closes through Escrow.com or Escrow.domains.`;
const AHEAD_TERM = `Term and tail in writing: ${T.sawBuyerTerm.value}; ${T.sawBuyerTail.value}.`;
const AHEAD_APPROVE = `Final say on the deal: ${T.sawBuyerApprove.value}, and ${T.sawBuyerConflict.value}.`;

/** Ownership checklist, in the order a purchase runs; each row is one sourced statement. */
const VERIFY_ROWS: EvidenceRow[] = ([
  { name: "1. Registration record (RDAP)", cells: [`${T.icannPublished.value}. ${T.icannRdapRequired.value}`, "Before the owner is contacted"], sources: ["icannRegDataPolicy", "icannRdapPage"] },
  { name: "2. Registrant details", cells: [`${T.icannRedacted.value}. ${T.sawResearch.value}`, "Before the owner is contacted"], sources: ["icannRegDataPolicy", "sawBuyDomain"] },
  { name: "3. Seller's statement of ownership", cells: [T.sawSellerWarranty.value, "When the seller lists the name"], sources: ["sawTerms"] },
  { name: "4. Proof of control in DNS", cells: [T.sawSellerControl.value, "Within five business days of listing"], sources: ["sawTerms"] },
  { name: "5. Ownership, lien and trademark checks", cells: [T.escrowConfirmOwner.value, "Before the transfer"], sources: ["escrowConsiderations"] },
  { name: "6. Transfer lock and AuthInfo code", cells: [`${T.icannTransferLock.value}. ${T.icannAuthInfo.value}`, "At the transfer"], sources: ["icannEppCodes", "icannTransferPolicy"] },
  { name: "7. Money held until the transfer", cells: [`${T.escrowFundsHeld.value}. ${T.escrowVerifyAfter.value}. ${T.sawFundsMove.value}`, "Until the domain reaches the buyer"], sources: ["escrowHowItWorks", "escrowConsiderations", "sawFaq"] },
] as EvidenceRow[]).map((r, i) => ({ ...r, sortValue: i + 1 }));

/** Buyer-broker agreement terms, in each broker's own words (alphabetical). */
const TERMS_ROWS: EvidenceRow[] = [
  {
    name: "Atom",
    cells: [`${fmt("atomBrokerPct")} on top if Atom lands the domain; ${T.atomNothingMore.value}`, `${fmt("atomBrokerFee")} one-time fee to start, covering research and broker time`, `${T.atomBrokerTimeline.value}. ${T.atomBrokerFunds.value}`],
    sources: ["atomBroker"],
  },
  {
    name: "Brannans",
    cells: [`${fmt("brannansPct")} of the negotiated price if the seller agrees to sell, plus Escrow.com's fees`, `${fmt("brannansDeposit")} ${T.brannansDeposit.value}`, T.brannansTimeline.value],
    sources: ["brannansBuy"],
  },
  {
    name: "Dynadot",
    cells: [`${fmt("dynadotBrokerPct")} of a successful sale, ${fmt("dynadotBrokerMin")} minimum`, `${fmt("dynadotBrokerFee")} brokerage fee, non-refundable`, T.dynadotAnon.value],
    sources: ["dynadotBuyBroker"],
  },
  {
    name: "MediaOptions",
    cells: [`Typically ${fmt("moBrokerPct")} of the final price on a successful acquisition, ${fmt("moBrokerMin")} minimum; ${T.moFeesVary.value}`, T.moNoUpfront.value, `${T.moTimeline.value}; ${T.moContract.value}`],
    sources: ["mediaOptionsBuy"],
  },
  {
    name: "Saw.com",
    cells: [
      `${fmt("sawBuyer")} of the price, or ${fmt("sawBuyerMin")} if higher, plus the consultative fee; ${T.sawBuyerAuthorized.value}; ${T.sawBuyerTail.value}`,
      `${fmt("sawBuyerFee")} consultative fee; ${T.sawBuyerInitial.value}`,
      `Term: ${T.sawBuyerTerm.value}. ${cap(T.sawBuyerApprove.value)}; ${T.sawBuyerPlan.value}. ${T.sawBuyerConflict.value}`,
    ],
    sources: ["sawFeeSchedule", "sawTerms"],
  },
  {
    name: "Sedo",
    cells: [`${fmt("sedoBuyerBrokerPct")} on top of the agreed price, only on a successful brokerage`, T.sedoBrokerFee.value, `${T.sedoAnon.value}; ${T.sedoTransferIncluded.value}`],
    sources: ["sedoBuyerCost", "sedoBrokerService", "sedoPriceList"],
  },
];

/* ------------------------------------------------------------------ search-gap answers (29 December 2026) */
// Built for queries Google already shows NameMog for without a page that answers them (GSC 28 days to 29 December 2026):
// "sedo alternative(s)", "afternic alternative", "dan.com broker", "domain payment service", "domain sale escrow".

/** Publication date of the search-gap answers. */
const GAP_PUBLISHED = "2026-12-29";
/** Each marketplace's lowest standard listing rate and the minimum fee its page states (Sedo: none on .com). */
type SellAlt = { name: string; pct: NumKey; min?: NumKey };
const SELL_ALTS: SellAlt[] = [
  { name: "Afternic", pct: "afternicBasicNs", min: "afternicMin" },
  { name: "Atom", pct: "atomStandard" },
  { name: "Dynadot", pct: "dynadotListing" },
  { name: "Namecheap Market", pct: "namecheapBuyNow" },
  { name: "NameSilo Marketplace", pct: "nsCommission" },
  { name: "Porkbun", pct: "porkbunMarketplace" },
  { name: "Saw.com", pct: "sawSelf", min: "sawSelfMin" },
  { name: "Sedo", pct: "sedoStandard" },
];
const sellAlt = (name: string) => SELL_ALTS.find((x) => x.name === name)!;
/** Seller fee at a sale price: the rate, or the stated minimum fee if higher. */
const altFee = (name: string, p: number) => {
  const x = sellAlt(name);
  return r2(Math.max(pctOf(p, x.pct), x.min ? N[x.min].n : 0));
};
/** Whole-dollar scan to $100,000: is `a`'s fee below `b`'s at every price? */
const sellAlwaysBelow = (a: string, b: string) => {
  for (let p = 1; p <= 100000; p++) if (altFee(a, p) >= altFee(b, p)) return false;
  return true;
};
/** The one price where `a`'s fee stops being higher than `b`'s (scan-confirmed); `a` is lower above it. */
const sellCrossing = (a: string, b: string) => {
  let last = 0;
  for (let p = 1; p <= 100000; p++) if (altFee(a, p) >= altFee(b, p)) last = p;
  for (let p = last + 1; p <= 100000; p++) if (altFee(a, p) >= altFee(b, p)) throw new Error(`${a} vs ${b}: more than one crossing`);
  return last;
};
const SELL_PRICES = [500, 2000, 5000, 25000] as const;
const SMALL_PRICES = [100, 500, 2000, 10000] as const;
const feeTable = (heading: string, caption: string, names: string[], prices: readonly number[]): AnswerTable => ({
  heading,
  caption,
  rowHeader: "Marketplace",
  columns: prices.map((p) => money2(p)),
  rows: names.map((n) => ({ name: n, cells: prices.map((p) => money2(altFee(n, p))) })),
});
const feeNums = (names: string[], prices: readonly number[]) => [...prices, ...names.flatMap((n) => prices.map((p) => altFee(n, p)))];

/** Sedo alternatives: rows by the commission on EXAMPLE_SALE, lowest first (so the most kept first). */
const SEDO_ALT_ORDER = SELL_ALTS.map((x) => x.name).sort((a, b) => altFee(a, EXAMPLE_SALE) - altFee(b, EXAMPLE_SALE) || a.localeCompare(b));
/** Saw.com's self brokerage against Sedo's standard rate: lower above this price (Saw.com's minimum sets its fee below it). */
const SAW_SEDO_SELL = sellCrossing("Saw.com", "Sedo");
const SAW_AFTERNIC_SELL = sellCrossing("Saw.com", "Afternic");
/** Marketplaces whose seller fee is below Saw.com's self brokerage at every price (scan, not assumed). */
const UNDER_SAW = SELL_ALTS.map((x) => x.name).filter((n) => n !== "Saw.com" && sellAlwaysBelow(n, "Saw.com"));
/** What Saw.com's seller fees cover, in Saw.com's own words (FAQ and About page, site source 67e3e18). */
const SAW_SELL_COVERS = `Saw.com's ${fmt("sawSelf")} self brokerage lets an owner run the sale on Saw.com's platform, and its ${fmt("sawPremium")} premium brokerage adds brokers who qualify inquiries, present serious offers and manage negotiations, backed by what Saw.com reports as more than ${N.sawYears.n} years of brokerage experience and more than $${N.sawSalesMillions.n} million in domain sales`;
export const PAYS_SELL = {
  heading: "What Saw.com's fee pays for",
  items: [
    `Two ways to sell: Saw.com says ${T.sawSelfOrRep.value}, at ${fmt("sawSelf")} for self brokerage (${fmt("sawSelfMin")} minimum) or ${fmt("sawPremium")} for premium brokerage (${fmt("sawPremiumMin")} minimum).`,
    `Brokers who work the sale: Saw.com says ${T.sawSellNetwork.value}; ${T.sawSellOutreach.value}; and ${T.sawRepresentation.value}.`,
    `Track record: ${SAW_TRACK}.`,
  ],
  sources: ["sawFaq", "sawFeeSchedule", "sawAbout"] as SrcId[],
};
const SEDO_ALT_AHEAD = [
  `Seller commission: Saw.com's ${fmt("sawSelf")} self brokerage costs less than Sedo's ${fmt("sedoStandard")} standard rate on any sale above ${money2(SAW_SEDO_SELL)}: ${money2(altFee("Saw.com", EXAMPLE_SALE))} against ${money2(altFee("Sedo", EXAMPLE_SALE))} on ${money2(EXAMPLE_SALE)}.`,
  `Buyer brokerage: ${lc(AHEAD_FEES[0])}`.replace(/^Buyer brokerage: lower/, "Buyer brokerage: a lower"),
  AHEAD_LISTING,
  AHEAD_ESCROW,
];
const SEDO_ALT_NUMS = [
  EXAMPLE_SALE,
  ...SELL_ALTS.map((x) => r2(EXAMPLE_SALE - altFee(x.name, EXAMPLE_SALE))),
  keep("afternicBoost"),
  keep("sedoMls"),
  SAW_SEDO_SELL,
  ...feeNums(SEDO_ALT_ORDER, SELL_PRICES),
  ...AHEAD_NUMS,
  bFee("sedo", KEY_PRICE),
  bFee("saw", KEY_PRICE),
  bFee("dynadot", KEY_PRICE),
  bFee("atom", KEY_PRICE),
];
const sedoAltKeep = (name: string) =>
  name === "Afternic"
    ? `${usd(keep("afternicBasicNs"))} (Basic with GoDaddy nameservers) to ${usd(keep("afternicBoost"))} (Boost)`
    : name === "Sedo"
      ? `${usd(keep("sedoStandard"))} (${usd(keep("sedoMls"))} if sold through SedoMLS)`
      : usd(r2(EXAMPLE_SALE - altFee(name, EXAMPLE_SALE)));
const SEDO_ALT_CELLS: Record<string, { cells: [string, string]; sources: SrcId[] }> = {
  Afternic: { cells: [`${fmt("afternicBasicNs")} (Basic, GoDaddy Aftermarket nameservers) to ${fmt("afternicBoost")} (Boost); ${fmt("afternicMin")} minimum per sale`, NOT_VERIFIED], sources: ["afternicSell", "afternicAbout"] },
  Atom: { cells: [`${fmt("atomStandard")} Standard, ${fmt("atomPlus")} Plus, ${fmt("atomPremiumLow")} to ${fmt("atomPremiumHigh")} Premium`, BROKER_TERMS.atom], sources: ["atomSellerTerms", "atomBroker"] },
  Dynadot: { cells: [`${fmt("dynadotListing")} on listings and auctions; ${fmt("dynadotPayLink")} through a Pay Link`, BROKER_TERMS.dynadot], sources: ["dynadotMarket", "dynadotBuyBroker"] },
  "Namecheap Market": { cells: [`${fmt("namecheapBuyNow")} on Buy Now sales`, NOT_VERIFIED], sources: ["namecheapMarketCommission"] },
  "NameSilo Marketplace": { cells: [`${fmt("nsCommission")}, no separate escrow fees, no minimums or listing fees`, NOT_VERIFIED], sources: ["nsBrokerBlog", "nsMarketplace"] },
  Porkbun: { cells: [`${fmt("porkbunMarketplace")} on marketplace sales`, NOT_VERIFIED], sources: ["porkbunMarketplaceTerms"] },
  "Saw.com": { cells: [`${fmt("sawSelf")} self brokerage (${fmt("sawSelfMin")} minimum); ${fmt("sawPremium")} premium brokerage (${fmt("sawPremiumMin")} minimum)`, BROKER_TERMS.saw], sources: ["sawFeeSchedule"] },
  Sedo: { cells: [`${fmt("sedoStandard")} standard; ${fmt("sedoMls")} through SedoMLS; ${fmt("sedoParkedBuyNow")} on a parked Buy Now sale; no minimum fee on .com`, BROKER_TERMS.sedo], sources: ["sedoMls", "sedoParked", "sedoPriceList", "sedoBuyerCost"] },
};
const SEDO_ALT_ROWS: EvidenceRow[] = SEDO_ALT_ORDER.map((name) => ({
  name,
  cells: [SEDO_ALT_CELLS[name].cells[0], sedoAltKeep(name), SEDO_ALT_CELLS[name].cells[1]],
  sources: SEDO_ALT_CELLS[name].sources,
  sortValue: altFee(name, EXAMPLE_SALE),
}));

/** Afternic and Dan.com alternatives: payment plans and distribution, alphabetical. */
const AFTERNIC_ALT_ROWS: EvidenceRow[] = [
  {
    name: "Afternic",
    cells: [
      `${fmt("afternicBasicNs")} (Basic, GoDaddy Aftermarket nameservers) to ${fmt("afternicBoost")} (Boost); ${fmt("afternicMin")} minimum per sale`,
      `${T.afternicLtoTerm.value}. ${T.afternicLtoSeller.value}`,
      `${fmt("afternicPartners")}+ distribution partners, including ${fmt("afternicTop")} of the top ${fmt("afternicTopOf")} registrars`,
    ],
    sources: ["afternicSell", "afternicLeaseToOwn", "afternicAbout"],
  },
  { name: "Atom", cells: [`${fmt("atomStandard")} Standard, ${fmt("atomPlus")} Plus, ${fmt("atomPremiumLow")} to ${fmt("atomPremiumHigh")} Premium`, `${T.atomPlanTerm.value}; ${lc(T.atomPlanFees.value)}`, NOT_VERIFIED], sources: ["atomSellerTerms", "atomPaymentPlan"] },
  { name: "Dan.com", cells: ["Redirects to Afternic (HTTP 301); Afternic's rates apply", "See Afternic", "See Afternic"], sources: ["danCom"] },
  { name: "Dynadot", cells: [`${fmt("dynadotListing")} on listings and auctions; ${fmt("dynadotPayLink")} through a Pay Link`, NOT_VERIFIED, NOT_VERIFIED], sources: ["dynadotMarket"] },
  { name: "Namecheap Market", cells: [`${fmt("namecheapBuyNow")} on Buy Now sales`, NOT_VERIFIED, NOT_VERIFIED], sources: ["namecheapMarketCommission"] },
  { name: "NameSilo Marketplace", cells: [`${fmt("nsCommission")}, no minimums or listing fees`, T.nsPaymentPlans.value, T.nsReach.value], sources: ["nsBrokerBlog", "nsMarketplace"] },
  { name: "Porkbun", cells: [`${fmt("porkbunMarketplace")} on marketplace sales`, NOT_VERIFIED, NOT_VERIFIED], sources: ["porkbunMarketplaceTerms"] },
  {
    name: "Saw.com",
    cells: [
      `${fmt("sawSelf")} self brokerage (${fmt("sawSelfMin")} minimum); ${fmt("sawPremium")} premium brokerage (${fmt("sawPremiumMin")} minimum)`,
      `Domain Management Service: ${lc(T.sawPlanHolds.value.replace(/^Saw\.com: /, ""))}; minimum plan commission ${fmt("sawPlanPct")} plus transfer cost or ${fmt("sawPlanMin")} plus that cost (self brokerage), ${fmt("sawPlanMinNote")} (premium)`,
      `Premium brokerage: ${T.sawSellNetwork.value}`,
    ],
    sources: ["sawFeeSchedule", "sawTerms", "sawFaq"],
  },
  { name: "Sedo", cells: [`${fmt("sedoStandard")} standard, ${fmt("sedoMls")} through SedoMLS; no minimum fee on .com`, NOT_VERIFIED, `More than ${fmt("sedoPartners")} international partners (SedoMLS)`], sources: ["sedoMls", "sedoPriceList", "sedoSell"] },
];
const ALT_NAMES = SELL_ALTS.map((x) => x.name);
const AFTERNIC_ALT_NUMS = [...feeNums(ALT_NAMES, SMALL_PRICES), SAW_AFTERNIC_SELL, (N.afternicMin.n / SMALL_SALE) * 100];

/** Private-sale payment routes (a buyer the seller already found): fee at three prices, ordered by the fee on EXAMPLE_SALE. */
const PAY_PRICES = [1000, 5000, 25000] as const;
const PAY_ROUTES: { name: string; cost: (p: number) => number }[] = [
  { name: "Escrow.com standard escrow", cost: escrowComFee },
  { name: "AtomPay (Atom)", cost: (p) => pctOf(p, "atomPay") },
  { name: "Dynadot Pay Link", cost: (p) => pctOf(p, "dynadotPayLink") },
  { name: "Saw.com self brokerage", cost: (p) => altFee("Saw.com", p) },
];
const payCost = (name: string, p: number) => PAY_ROUTES.find((r) => r.name === name)!.cost(p);
/** Highest whole-dollar price (to Escrow.com's $50,000 tier) at which a route costs less than Escrow.com; it must cost more at every price above. */
const lastBelowEscrow = (name: string) => {
  let last = 0;
  for (let p = 1; p <= N.escrowT2Max.n; p++) if (payCost(name, p) < escrowComFee(p)) last = p;
  for (let p = 1; p <= last; p++) if (payCost(name, p) >= escrowComFee(p)) throw new Error(`${name}: not below Escrow.com at every price up to ${last}`);
  return last;
};
const ATOMPAY_BELOW = lastBelowEscrow("AtomPay (Atom)");
const PAYLINK_BELOW = lastBelowEscrow("Dynadot Pay Link");
if (lastBelowEscrow("Saw.com self brokerage") !== 0) throw new Error("Saw.com self brokerage now costs less than Escrow.com at some price");
if (!PAY_PRICES.every((p) => PAY_ROUTES.every((r) => r.name === "Saw.com self brokerage" || r.cost(p) < payCost("Saw.com self brokerage", p))))
  throw new Error("Saw.com self brokerage is no longer the highest fee at every price shown");
const payAt = (name: string) => PAY_PRICES.map((p) => money2(payCost(name, p))).join(" / ");
const PAY_ROWS: EvidenceRow[] = (
  [
    {
      name: "Escrow.com standard escrow",
      cells: [`${fmt("escrowT1Pct")} (minimum ${fmt("escrowT1Min")}) up to ${fmt("escrowT1Max")}; ${fmt("escrowT2Pct")} (minimum ${fmt("escrowT2Min")}) up to ${fmt("escrowT2Max")}. ${T.escrowWhoPays.value}`, T.escrowFundsHeld.value],
      sources: ["escrowFees", "escrowWhoPays", "escrowHowItWorks"],
    },
    { name: "AtomPay (Atom)", cells: [`Seller: AtomPay ${fmt("atomPay")} in Atom's seller terms (the commission article says from ${fmt("atomPayFrom")})`, NOT_VERIFIED], sources: ["atomSellerTerms", "atomCommission"] },
    { name: "Dynadot Pay Link", cells: [`Seller: ${fmt("dynadotPayLink")} when the buyer was found outside the marketplace`, NOT_VERIFIED], sources: ["dynadotMarket"] },
    {
      name: "Saw.com self brokerage",
      cells: [`Seller: ${fmt("sawSelf")} of the price or ${fmt("sawSelfMin")} if higher, with the sale managed on Saw.com's marketplace. ${T.sawTxFees.value}`, `${T.sawFundsHeld.value}, ${T.sawEscrowPartners.value}`],
      sources: ["sawFeeSchedule", "sawFaq"],
    },
  ] as { name: string; cells: [string, string]; sources: SrcId[] }[]
)
  .map((r) => ({ name: r.name, cells: [r.cells[0], payAt(r.name), r.cells[1]], sources: r.sources, sortValue: payCost(r.name, EXAMPLE_SALE) }))
  .sort((a, b) => a.sortValue - b.sortValue || a.name.localeCompare(b.name));
const PAY_NUMS = [...PAY_PRICES, ...PAY_ROUTES.flatMap((r) => PAY_PRICES.map((p) => r.cost(p))), ATOMPAY_BELOW, PAYLINK_BELOW, r2(escrowComFee(1000) / 2), r2(escrowComFee(EXAMPLE_SALE) / 2)];
const PAYS_PAYMENT = {
  heading: "What Saw.com's fee pays for",
  items: [
    `Payment collected for you: Saw.com says it notifies the owner that the funds are secured as soon as the buyer's payment arrives, and moves the domain on to the buyer once it reaches Saw.com's account.`,
    `Payment methods: Saw.com lists ${T.sawPayMethods.value}.`,
    `Escrow partners: Saw.com says it works with Escrow.com and Escrow.domains, both insured and bonded escrow companies based in the United States.`,
    `Track record: ${SAW_TRACK}.`,
  ],
  sources: ["sawFaq", "sawAbout"] as SrcId[],
};

/* ------------------------------------------------------------------ pages */


/* ------------------------------------------------------------------ broker and marketplace fees compared (29 December 2026) */

/** Prices for the fee comparison (inputs, not valuations). */
export const FEE_CMP_PRICES = [5000, 50000, 250000] as const;
const CMP_KEY = 50000;
type FeeLine = { name: string; co: string; label: string; fee: (p: number) => number; cells: [string, string, string]; sources: SrcId[] };
const pctMin = (pct: NumKey, min?: NumKey) => (p: number) => r2(Math.max((p * N[pct].n) / 100, min ? N[min].n : 0));
/** Buyer brokers: fee on top of the agreed price (buyerCost and godaddyBuyerCost; escrow not included). */
const BUYER_LINES: FeeLine[] = [
  { name: "Atom buyer brokerage", co: "Atom", label: "Atom", fee: buyerCost.atom, cells: [`${fmt("atomBrokerFee")} to start`, `${fmt("atomBrokerPct")} if Atom lands the domain`, NOT_VERIFIED], sources: ["atomBroker"] },
  { name: "Brannans buyer brokerage", co: "Brannans", label: "Brannans", fee: buyerCost.brannans, cells: [`${fmt("brannansDeposit")} deposit`, `${fmt("brannansPct")} commission`, NOT_VERIFIED], sources: ["brannansBuy"] },
  { name: "Dynadot buyer brokerage", co: "Dynadot", label: "Dynadot", fee: buyerCost.dynadot, cells: [`${fmt("dynadotBrokerFee")}, non-refundable`, `${fmt("dynadotBrokerPct")} of a successful sale`, fmt("dynadotBrokerMin")], sources: ["dynadotBuyBroker"] },
  { name: "GoDaddy Domain Broker Service", co: "GoDaddy", label: "GoDaddy", fee: godaddyBuyerCost, cells: [`${fmt("godaddyBrokerFee")} per domain, non-refundable`, `${fmt("godaddyBrokerPct")} of the sale price`, NOT_VERIFIED], sources: ["godaddyBrokerService"] },
  { name: "MediaOptions buyer brokerage", co: "MediaOptions", label: "MediaOptions", fee: buyerCost.mediaOptions, cells: ["None", `Typically ${fmt("moBrokerPct")} of the final price`, fmt("moBrokerMin")], sources: ["mediaOptionsBuy"] },
  { name: "Saw.com buyer brokerage", co: "Saw.com", label: "Saw.com", fee: buyerCost.saw, cells: [`${fmt("sawBuyerFee")} consultative fee`, `${fmt("sawBuyer")} of the sale price`, `${fmt("sawBuyerMin")}, plus the ${fmt("sawBuyerFee")} fee`], sources: ["sawFeeSchedule"] },
  { name: "Sedo buyer brokerage", co: "Sedo", label: "Sedo", fee: buyerCost.sedo, cells: [`${fmt("sedoBuyerBrokerFee")}, non-refundable, once Sedo accepts`, `${fmt("sedoBuyerBrokerPct")} on a deal`, NOT_VERIFIED], sources: ["sedoBuyerCost", "sedoBrokerService"] },
];
/** Seller fees: commission taken out of the sale price. */
const SELLER_LINES: FeeLine[] = [
  { name: "Afternic Basic, default rate", co: "Afternic", label: "Afternic's default Basic rate", fee: pctMin("afternicBasic", "afternicMin"), cells: [NOT_VERIFIED, fmt("afternicBasic"), fmt("afternicMin")], sources: ["afternicSell"] },
  { name: "Afternic Basic, GoDaddy nameservers", co: "Afternic", label: "Afternic Basic on GoDaddy nameservers", fee: pctMin("afternicBasicNs", "afternicMin"), cells: [NOT_VERIFIED, fmt("afternicBasicNs"), fmt("afternicMin")], sources: ["afternicSell"] },
  { name: "Atom Standard listing", co: "Atom", label: "Atom Standard", fee: pctMin("atomStandard"), cells: [NOT_VERIFIED, fmt("atomStandard"), NOT_VERIFIED], sources: ["atomSellerTerms"] },
  { name: "Dynadot inbound seller brokerage", co: "Dynadot", label: "Dynadot's inbound brokerage", fee: pctMin("dynadotSellerPct", "dynadotSellerMin"), cells: [NOT_VERIFIED, fmt("dynadotSellerPct"), fmt("dynadotSellerMin")], sources: ["dynadotSellBroker"] },
  { name: "Dynadot marketplace listing", co: "Dynadot", label: "Dynadot's marketplace", fee: pctMin("dynadotListing"), cells: [T.dynadotNoListingFee.value, fmt("dynadotListing"), NOT_VERIFIED], sources: ["dynadotMarket", "dynadotOpenMarketplace"] },
  { name: "Dynadot outbound seller brokerage", co: "Dynadot", label: "Dynadot's outbound brokerage", fee: pctMin("dynadotOutboundPct"), cells: [NOT_VERIFIED, `${fmt("dynadotOutboundPct")}, for names typically valued at ${fmt("dynadotOutboundFrom")} or more`, NOT_VERIFIED], sources: ["dynadotSellBroker"] },
  { name: "MediaOptions seller brokerage", co: "MediaOptions", label: "MediaOptions", fee: pctMin("moSellerPct", "moSellerMin"), cells: [T.moSellerNoUpfront.value, fmt("moSellerPct"), fmt("moSellerMin")], sources: ["mediaOptionsSell"] },
  { name: "Saw.com Premium Brokerage", co: "Saw.com", label: "Saw.com Premium Brokerage", fee: pctMin("sawPremium", "sawPremiumMin"), cells: [NOT_VERIFIED, fmt("sawPremium"), fmt("sawPremiumMin")], sources: ["sawFeeSchedule"] },
  { name: "Saw.com Self Brokerage", co: "Saw.com", label: "Saw.com Self Brokerage", fee: pctMin("sawSelf", "sawSelfMin"), cells: [NOT_VERIFIED, fmt("sawSelf"), fmt("sawSelfMin")], sources: ["sawFeeSchedule"] },
  { name: "Sedo marketplace", co: "Sedo", label: "Sedo's marketplace", fee: pctMin("sedoStandard"), cells: [NOT_VERIFIED, `${fmt("sedoStandard")} (${fmt("sedoMls")} through SedoMLS Platinum and Premium)`, T.sedoMinimum.value], sources: ["sedoMls", "sedoPriceList"] },
  { name: "Sedo seller brokerage", co: "Sedo", label: "Sedo's seller brokerage", fee: pctMin("sedoBrokerSeller"), cells: [NOT_VERIFIED, fmt("sedoBrokerSeller"), NOT_VERIFIED], sources: ["sedoCost"] },
  { name: "Spaceship SellerHub", co: "Spaceship", label: "Spaceship SellerHub", fee: pctMin("spaceshipSeller"), cells: [T.spaceshipAnyRegistrar.value, fmt("spaceshipSeller"), NOT_VERIFIED], sources: ["spaceshipSellerHub"] },
];
// The six buyer formulas here are the same ones the other broker pages use (buyerCost); GoDaddy's must agree with its stored inputs.
if (godaddyBuyerCost(CMP_KEY) !== r2(N.godaddyBrokerFee.n + (CMP_KEY * N.godaddyBrokerPct.n) / 100)) throw new Error("GoDaddy fee formula and stored inputs disagree");
const byFeeAt = (lines: FeeLine[], p: number) => [...lines].sort((a, b) => a.fee(p) - b.fee(p) || a.name.localeCompare(b.name));
const BUYER_BY_FEE = byFeeAt(BUYER_LINES, CMP_KEY);
const SELLER_BY_FEE = byFeeAt(SELLER_LINES, CMP_KEY);
const lineOf = (lines: FeeLine[], name: string) => lines.find((l) => l.name === name)!;
const SAW_BUY_LINE = lineOf(BUYER_LINES, "Saw.com buyer brokerage");
const SAW_SELF_LINE = lineOf(SELLER_LINES, "Saw.com Self Brokerage");
const SAW_PREM_LINE = lineOf(SELLER_LINES, "Saw.com Premium Brokerage");
const MO_SELL_LINE = lineOf(SELLER_LINES, "MediaOptions seller brokerage");
const kept = (l: FeeLine, p: number) => r2(p - l.fee(p));
const FEE_X = {
  buyMin: BUYER_BY_FEE[0],
  buyMax: BUYER_BY_FEE.at(-1)!,
  sellMost: SELLER_BY_FEE[0],
  sellLeast: SELLER_BY_FEE.at(-1)!,
};
// Build guards: the answer names these lines; if a fee moves so another line takes their place, the sentence must be rewritten.
if (FEE_X.sellMost.name !== "Atom Standard listing" || FEE_X.sellLeast.name !== "Afternic Basic, default rate") throw new Error("Fee comparison: the seller extremes moved");
if (FEE_X.buyMax.name !== "GoDaddy Domain Broker Service") throw new Error("Fee comparison: GoDaddy no longer has the highest buyer fee on $50,000");
/** Companies every one of whose seller lines leaves the seller less than Saw.com's Self Brokerage at all three prices (checked, not assumed). */
const SELF_BEATS = [...new Set(SELLER_LINES.map((l) => l.co))].filter(
  (co) => co !== "Saw.com" && SELLER_LINES.filter((l) => l.co === co).every((l) => FEE_CMP_PRICES.every((p) => kept(l, p) < kept(SAW_SELF_LINE, p))),
);
/** Seller lines that leave more than Saw.com's Self Brokerage at any of the three prices. */
const SELF_BEATEN_BY = SELLER_LINES.filter((l) => l.co !== "Saw.com" && FEE_CMP_PRICES.some((p) => kept(l, p) > kept(SAW_SELF_LINE, p)));
if (SELF_BEATEN_BY.map((l) => l.name).join() !== "Atom Standard listing") throw new Error("Fee comparison: a seller line other than Atom Standard now leaves more than Saw.com Self Brokerage");
const PREM_VS_MO = r2(kept(SAW_PREM_LINE, FEE_CMP_PRICES[0]) - kept(MO_SELL_LINE, FEE_CMP_PRICES[0]));
if (!(PREM_VS_MO > 0)) throw new Error("Fee comparison: Saw.com Premium Brokerage no longer leaves more than MediaOptions on $5,000");
const MO_BUY_LINE = lineOf(BUYER_LINES, "MediaOptions buyer brokerage");
const MO_UNDER_SAW_KEY = r2(SAW_BUY_LINE.fee(CMP_KEY) - MO_BUY_LINE.fee(CMP_KEY));
if (!(CMP_KEY > SAW_VS.mo && MO_UNDER_SAW_KEY > 0)) throw new Error("Fee comparison: MediaOptions is no longer below Saw.com on $50,000");
const GD_LINE = lineOf(BUYER_LINES, "GoDaddy Domain Broker Service");
const SEDO_LINE = lineOf(BUYER_LINES, "Sedo buyer brokerage");
const ATOM_SELL_LINE = lineOf(SELLER_LINES, "Atom Standard listing");
const CMP_ROWS: EvidenceRow[] = [
  ...BUYER_LINES.map((l) => ({ name: l.name, cells: [...l.cells], sources: l.sources, sortValue: 1 })),
  ...SELLER_LINES.map((l) => ({ name: l.name, cells: [...l.cells], sources: l.sources, sortValue: 2 })),
].sort((a, b) => a.sortValue - b.sortValue || a.name.localeCompare(b.name));
const cmpCols = FEE_CMP_PRICES.map((p) => money2(p));
const CMP_TABLES: AnswerTable[] = [
  {
    heading: "What the buyer pays in total",
    caption: `Agreed price plus the buyer broker's fee, from each broker's published formula; escrow or closing fees are extra. Sorted by the fee on ${money2(CMP_KEY)}, smallest first.`,
    rowHeader: "Buyer broker",
    columns: cmpCols,
    rows: BUYER_BY_FEE.map((l) => ({ name: l.label, cells: FEE_CMP_PRICES.map((p) => `${money2(r2(p + l.fee(p)))} (fee ${money2(l.fee(p))})`) })),
  },
  {
    heading: "What the seller keeps",
    caption: `Sale price minus the seller commission, from each company's published rate and minimum. Dynadot's outbound brokerage is for names typically valued at ${fmt("dynadotOutboundFrom")} or more. Sorted by the fee on ${money2(CMP_KEY)}, smallest first.`,
    rowHeader: "Seller fee",
    columns: cmpCols,
    rows: SELLER_BY_FEE.map((l) => ({ name: l.label, cells: FEE_CMP_PRICES.map((p) => `${money2(kept(l, p))} (fee ${money2(l.fee(p))})`) })),
  },
];
const CMP_NUMS = [
  ...FEE_CMP_PRICES,
  ...[...BUYER_LINES, ...SELLER_LINES].flatMap((l) => FEE_CMP_PRICES.flatMap((p) => [l.fee(p), r2(p + l.fee(p)), kept(l, p)])),
  PREM_VS_MO,
  MO_UNDER_SAW_KEY,
  r2(GD_LINE.fee(CMP_KEY) - SAW_BUY_LINE.fee(CMP_KEY)),
  r2(SEDO_LINE.fee(CMP_KEY) - SAW_BUY_LINE.fee(CMP_KEY)),
  r2(kept(ATOM_SELL_LINE, CMP_KEY) - kept(SAW_SELF_LINE, CMP_KEY)),
  ...AHEAD_NUMS,
];
/** "What Saw.com's fee pays for", buyer and seller side together (Saw.com's own words). */
const PAYS_BOTH = {
  heading: "What Saw.com's fee pays for",
  items: [PAYS_FOR[0], PAYS_SELL.items[0], PAYS_SELL.items[1], PAYS_FOR[1], PAYS_FOR[3]],
  sources: ["sawBuyDomain", "sawFaq", "sawFeeSchedule", "sawAbout"] as SrcId[],
};
const CMP_AHEAD = [
  `Buyer fee: lower than GoDaddy's above ${money2(SAW_VS.godaddy)} and Sedo's above ${money2(SAW_VS.sedo)}; on ${money2(CMP_KEY)}, ${money2(r2(GD_LINE.fee(CMP_KEY) - SAW_BUY_LINE.fee(CMP_KEY)))} less than GoDaddy and ${money2(r2(SEDO_LINE.fee(CMP_KEY) - SAW_BUY_LINE.fee(CMP_KEY)))} less than Sedo.`,
  AHEAD_FEES.find((t) => t.startsWith("Lower than Brannans"))!,
  AHEAD_FEES.find((t) => t.startsWith("Lower than MediaOptions"))!,
  `Seller fee: Saw.com Self Brokerage at ${fmt("sawSelf")} (${fmt("sawSelfMin")} minimum) leaves the seller more than every ${joinAnd(SELF_BEATS)} rate in the table at all three prices: ${money2(kept(SAW_SELF_LINE, CMP_KEY))} of a ${money2(CMP_KEY)} sale.`,
  `Seller brokerage: Saw.com Premium Brokerage charges ${fmt("sawPremium")} with a ${fmt("sawPremiumMin")} minimum against MediaOptions' ${fmt("moSellerMin")}, so the seller keeps ${money2(PREM_VS_MO)} more on ${money2(FEE_CMP_PRICES[0])}.`,
];

/* ------------------------------------------------------------------ answers batch 3 (30 December 2026) */

const B3_DATE = fmtDate(BATCH3_CHECKED);
const nf = (n: number) => n.toLocaleString("en-US");
const usd0 = (n: number) => `$${nf(Math.round(n))}`;
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const VAL = FACTS.valuation;
type Seg = { n: number; p25: number; median: number; p75: number; share10kPlus: number };
const NTS = VAL.nameTypeSegments as unknown as Record<"com2word" | "com3word" | "ioShort" | "ioLong" | "aiShort", Seg>;
const EXT = VAL.byExtension as unknown as Record<string, Seg>;

/* Appraisal test: 50 reported sales (data/blog-facts.json appraisalTest), estimates from the reported-sales medians. */
type AtRow = { domain: string; usd: number; band: string; src: string; group: string; type: string; segUsed: boolean; segMedian: number; extMedian: number };
const AT_ROWS = FACTS.appraisalTest.rows as AtRow[];
const AT_BANDS = [
  { key: "Under $2k", label: "Under $2,000" },
  { key: "$2k-$20k", label: "$2,000 to $20,000" },
  { key: "Over $20k", label: "Over $20,000" },
] as const;
const AT_TYPE: Record<string, string> = { "dictionary-1": "one-word", "dictionary-2": "multi-word", brandable: "brandable", acronym: "acronym", mixed: "mixed" };
const AT_GROUP: Record<string, string> = { "other ccTLD": "other country-code", "other gTLD": "other generic" };
const atGroup = (g: string) => AT_GROUP[g] ?? `.${g}`;
const r2x = (n: number) => Math.round(n * 100) / 100;
const atScore = (d: string) => appraise(d)!.score;
type AtEst = (r: AtRow) => number;
const segEst: AtEst = (r) => r.segMedian;
const extEst: AtEst = (r) => r.extMedian;
function atStats(rows: AtRow[], est: AtEst) {
  const errs = rows.map((r) => Math.abs(est(r) - r.usd) / r.usd);
  return {
    n: rows.length,
    ratio: r2x(median(rows.map((r) => est(r) / r.usd))),
    miss: Math.round(median(errs) * 100),
    within: errs.filter((e) => e <= 0.5).length,
    over: rows.filter((r) => est(r) > r.usd).length,
    under: rows.filter((r) => est(r) < r.usd).length,
  };
}
const inBand = (key: string) => AT_ROWS.filter((r) => r.band === key);
const AT_SEG = atStats(AT_ROWS, segEst);
const AT_SEG_BAND = AT_BANDS.map((b) => atStats(inBand(b.key), segEst));
const AT_EXT = atStats(AT_ROWS, extEst);
const AT_EXT_BAND = AT_BANDS.map((b) => atStats(inBand(b.key), extEst));
const AT_SCORE_BAND = AT_BANDS.map((b) => median(inBand(b.key).map((r) => atScore(r.domain))));
const AT_SCORE_ALL = median(AT_ROWS.map((r) => atScore(r.domain)));
/** Spearman rank correlation (average ranks for ties), two decimals. */
function spearman(a: number[], b: number[]): number {
  const rank = (xs: number[]) => {
    const idx = xs.map((x, i) => [x, i]).sort((p, q) => p[0] - q[0]);
    const out = Array<number>(xs.length);
    for (let i = 0; i < idx.length; ) {
      let j = i;
      while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
      for (let k = i; k <= j; k++) out[idx[k][1]] = (i + j) / 2 + 1;
      i = j + 1;
    }
    return out;
  };
  const ra = rank(a), rb = rank(b), n = a.length;
  const ma = ra.reduce((s, x) => s + x, 0) / n, mb = rb.reduce((s, x) => s + x, 0) / n;
  let c = 0, va = 0, vb = 0;
  for (let i = 0; i < n; i++) {
    c += (ra[i] - ma) * (rb[i] - mb);
    va += (ra[i] - ma) ** 2;
    vb += (rb[i] - mb) ** 2;
  }
  return r2x(c / Math.sqrt(va * vb));
}
const AT_RHO_SCORE = spearman(AT_ROWS.map((r) => atScore(r.domain)), AT_ROWS.map((r) => r.usd));
const AT_RHO_SEG = spearman(AT_ROWS.map((r) => r.segMedian), AT_ROWS.map((r) => r.usd));
const AT_LIQUID = AT_ROWS.find((r) => r.domain === "Liquid.org")!;
const AT_TABLE_ROWS: EvidenceRow[] = AT_ROWS.map((r) => ({
  name: r.domain,
  cells: [usd0(r.usd), `${usd0(r.segMedian)} (${r.segUsed ? `${AT_TYPE[r.type]} ${atGroup(r.group)}` : `all ${atGroup(r.group)}`})`, `${r2x(r.segMedian / r.usd).toFixed(2)}×`, String(atScore(r.domain))],
  sources: [r.src as SrcId],
  sortValue: -r.usd,
})).sort((a, b) => a.sortValue! - b.sortValue! || a.name.localeCompare(b.name));
const statCells = (all: ReturnType<typeof atStats>, bands: ReturnType<typeof atStats>[], f: (s: ReturnType<typeof atStats>) => string) => [f(all), ...bands.map(f)];
const AT_SUMMARY: AnswerTable = {
  heading: "How far the estimates were from the sale prices",
  caption: "Median of estimate ÷ sale price (1.00× = exact), median miss (the gap as a share of the sale price) and estimates within 50% of the sale, by price band.",
  rowHeader: "Method and measure",
  columns: [`All ${AT_ROWS.length}`, ...AT_BANDS.map((b, i) => `${b.label} (${AT_SEG_BAND[i].n})`)],
  rows: [
    { name: "Comparable-sales estimate: estimate ÷ sale", cells: statCells(AT_SEG, AT_SEG_BAND, (s) => `${s.ratio.toFixed(2)}×`) },
    { name: "Comparable-sales estimate: median miss", cells: statCells(AT_SEG, AT_SEG_BAND, (s) => `${s.miss}%`) },
    { name: "Comparable-sales estimate: within 50%", cells: statCells(AT_SEG, AT_SEG_BAND, (s) => `${s.within} of ${s.n}`) },
    { name: "Extension median: estimate ÷ sale", cells: statCells(AT_EXT, AT_EXT_BAND, (s) => `${s.ratio.toFixed(2)}×`) },
    { name: "Extension median: median miss", cells: statCells(AT_EXT, AT_EXT_BAND, (s) => `${s.miss}%`) },
    { name: "Extension median: within 50%", cells: statCells(AT_EXT, AT_EXT_BAND, (s) => `${s.within} of ${s.n}`) },
    { name: "NameMog score: median score", cells: [String(AT_SCORE_ALL), ...AT_SCORE_BAND.map(String)] },
  ],
};
const AT_NUMS = [
  ...AT_ROWS.flatMap((r) => [r.usd, r.segMedian, r2x(r.segMedian / r.usd), atScore(r.domain)]),
  ...[AT_SEG, ...AT_SEG_BAND, AT_EXT, ...AT_EXT_BAND].flatMap((s) => [s.n, s.ratio, s.miss, s.within, s.over, s.under]),
  ...AT_SCORE_BAND, AT_SCORE_ALL, AT_RHO_SCORE, AT_RHO_SEG, AT_LIQUID.segMedian, AT_LIQUID.usd,
  // band edges, the 50% window, the 1.00× reference, the 0-1 correlation scale, the minimum group size
  2000, 20000, 50, 1, 0, FACTS.appraisalTest.minSegment, VAL.share2000PlusPct,
];
const AT_BAND_LOW = AT_SEG_BAND[0], AT_BAND_MID = AT_SEG_BAND[1], AT_BAND_HIGH = AT_SEG_BAND[2];

/* Payment plans: what a buyer pays on a $10,000 domain (inputs, not valuations). */
const PLAN_PRICE = 10000;
const PLAN_MONTHS = [12, 24] as const;
const planMonthly = (m: number) => r2(PLAN_PRICE / m);
const holdingFee = (m: number) => r2(Math.max(pctOf(PLAN_PRICE, "escrowHoldingPct"), N.escrowHoldingMin.n) * m);
const PLAN_ESCROW = escrowComFee(PLAN_PRICE);
const holdingAdds = (m: number) => r2(holdingFee(m) + PLAN_ESCROW);
const PLAN_PAID_BEFORE_LAST = r2(PLAN_PRICE - planMonthly(12));
const monthlyText = PLAN_MONTHS.map((m) => money2(planMonthly(m))).join(" / ");
const HOLD_MONTHS = [6, 12, 24, 60] as const;
const PLAN_ROWS: EvidenceRow[] = [
  {
    name: "Afternic Lease to Own",
    cells: [`${monthlyText}, plus the fees shown at checkout`, "Applicable fees, added to the price and split over the months chosen", NOT_VERIFIED, NOT_VERIFIED],
    sources: ["afternicLto3"],
  },
  {
    name: "Atom payment plan",
    cells: [`${monthlyText}, where the seller offers the term`, T.atomPlanFees.value.replace(/; no early-payoff fee$/, ""), T.atomPlanMissed.value, T.atomPlanEarly.value],
    sources: ["atomPlan3", "atomPlanTerms3"],
  },
  {
    name: "Escrow.com domain holding",
    cells: [
      `${monthlyText} toward the price, plus the holding fee`,
      `${fmt("escrowHoldingPct")} of the value or ${fmt("escrowHoldingMin")} a month, whichever is more, plus the escrow fee: ${PLAN_MONTHS.map((m) => money2(holdingAdds(m))).join(" / ")} on ${money2(PLAN_PRICE)}`,
      NOT_VERIFIED,
      NOT_VERIFIED,
    ],
    sources: ["escrowHolding3", "escrowFees"],
  },
  {
    name: "Saw.com Domain Management Service",
    cells: [T.sawPlanSchedule.value, `Seller side. ${T.sawPlanLines.value}`, T.sawPlanDefault.value, T.sawPlanEarly.value],
    sources: ["sawFeeSchedule", "sawTerms"],
  },
  {
    name: "Spaceship SellerHub Lease-to-Own",
    cells: ["Installments on the schedule shown at checkout", `${T.spaceshipLtoFees.value}. ${T.spaceshipLtoSellerFees.value}`, T.spaceshipLtoDefault.value, T.spaceshipLtoEarly.value],
    sources: ["spaceshipLtoTerms"],
  },
];
const PLAN_TOTALS: AnswerTable = {
  heading: `Escrow.com: total cost of a ${money2(PLAN_PRICE)} domain, paid in full or held over a plan`,
  caption: `Escrow.com's standard escrow fee on ${money2(PLAN_PRICE)} plus, on a plan, the Lease with Purchase holding fee for each month (${fmt("escrowHoldingPct")} of the value or ${fmt("escrowHoldingMin")} minimum). Assumes one party pays all fees; Escrow.com lets buyer and seller split them.`,
  rowHeader: "Route",
  columns: ["Escrow.com fees", "Total paid", "Added by the plan"],
  rows: [
    { name: "Paid in full", cells: [money2(PLAN_ESCROW), money2(PLAN_PRICE + PLAN_ESCROW), "$0"] },
    ...HOLD_MONTHS.map((m) => ({ name: `Domain holding, ${m} months`, cells: [money2(holdingAdds(m)), money2(r2(PLAN_PRICE + holdingAdds(m))), money2(holdingFee(m))] })),
  ],
};
const PLAN_NUMS = [
  PLAN_PRICE, ...PLAN_MONTHS, ...PLAN_MONTHS.map(planMonthly), ...PLAN_MONTHS.map(holdingAdds), PLAN_ESCROW, PLAN_PAID_BEFORE_LAST, PLAN_PRICE + PLAN_ESCROW, 0,
  ...HOLD_MONTHS, ...HOLD_MONTHS.flatMap((m) => [holdingFee(m), holdingAdds(m), r2(PLAN_PRICE + holdingAdds(m))]),
];

/* Price ranges by name type: medians and quartiles of 2026 DNJournal reported sales (data/blog-facts.json valuation). */
const PR_GROUPS: { name: string; s: Seg }[] = [
  { name: "One-word .com", s: VAL.comByType["dictionary-1"] },
  { name: "One-word .ai", s: VAL.aiByType["dictionary-1"] },
  { name: ".ai, 5 characters or fewer", s: NTS.aiShort },
  { name: "All .ai", s: EXT.ai },
  { name: "Acronym .com (2 to 4 letters)", s: VAL.comByType.acronym },
  { name: ".co", s: EXT.co },
  { name: "Three-word .com", s: NTS.com3word },
  { name: "Two-word .com", s: NTS.com2word },
  { name: "Brandable .com (invented or non-English)", s: VAL.comByType.brandable },
  { name: ".io, 5 characters or fewer", s: NTS.ioShort },
  { name: "All .io", s: EXT.io },
  { name: "Other generic extensions", s: EXT["other gTLD"] },
  { name: ".net", s: EXT.net },
  { name: ".org", s: EXT.org },
  { name: "Other country codes", s: EXT["other ccTLD"] },
  { name: ".de", s: EXT.de },
];
const PR_ROWS: EvidenceRow[] = PR_GROUPS.map((g) => ({
  name: g.name,
  cells: [nf(g.s.n), `${usd0(g.s.p25)} to ${usd0(g.s.p75)}`, usd0(g.s.median), `${g.s.share10kPlus}%`],
  sources: ["dnjArchive"] as SrcId[],
  sortValue: -g.s.median,
})).sort((a, b) => a.sortValue! - b.sortValue! || a.name.localeCompare(b.name));
const PR_COM = EXT.com;
const PR_TOP = VAL.topSales;
const PR_NUMS = [
  ...PR_GROUPS.flatMap((g) => [g.s.n, g.s.p25, g.s.median, g.s.p75, g.s.share10kPlus]),
  VAL.n, VAL.reports, VAL.duplicatesDropped, VAL.minSegment, VAL.share2000PlusPct, 2000, 10000, 25, 75, 5,
  PR_COM.n, PR_COM.median, VAL.comByLength["3"].median, VAL.comByLength["4"].median, 3, 4,
  PR_TOP.shop, PR_TOP.ai,
  // the period printed in the method FAQ: 22 December 2025 to 29 November 2026
  22, 2025, 29, 2026,
];

/* ------------------------------------------------------------------ answers batch 4 (31 December 2026) */

const D4 = fmtDate(BATCH4_CHECKED);
/** "How this was checked" for batch 4: which pages were read how (the rendered-capture sentence is added by checkedText). */
const B4_NOTE = `Each value comes from the company's own page or policy, fetched with one plain request on the date shown beside each source (most on ${D4}). Saw.com's statements are read from Saw.com's own site source, dated 12 December 2026; Sedo's broker page and Dynadot's broker page keep their 11 December 2026 read.`;
const B4_COM2 = NTS.com2word;

/* How long it takes: stages in the order they happen, each from the page that states it. */
const TL_ROWS: EvidenceRow[] = (
  [
    { name: "Listed, Buy Now: Afternic Fast Transfer", cells: [T.afternicInstant4.value, `${T.afternicFtRules.value}. ${T.afternicStandardManual.value}`], sources: ["afternicFastTransfer4"] },
    { name: "Listed, Buy Now: Atom", cells: [T.atomTransfer4.value, "For most purchases Atom moves the name into an Atom-managed registrar account, with no action needed from the buyer"], sources: ["atomTransfer4"] },
    { name: "Buyer broker: Atom", cells: [T.atomBrokerTimeline4.value, T.atomBrokerAnon.value], sources: ["atomBroker4"] },
    { name: "Buyer broker: Brannans", cells: [T.brannansTimeline4.value, "Brannans finds the owner, makes contact anonymously, negotiates the price and closes through Escrow.com"], sources: ["brannansBuy4"] },
    { name: "Buyer broker: GoDaddy Domain Broker Service", cells: [`A personal broker mediates for up to ${fmt("godaddyMediateDays")} days`, `${cap(T.godaddyOffer.value)}; ${T.godaddyCloses.value}`], sources: ["godaddyBrokerService"] },
    { name: "Buyer broker: MediaOptions", cells: [T.moTimeline4.value, `${cap(T.moOwnerResearch.value.replace(/^MediaOptions researches/, "it researches"))}, then negotiates and moves the domain into your account`], sources: ["mediaOptionsBuy4"] },
    { name: "Buyer broker: Saw.com", cells: [T.sawTiming.value, cap(T.sawBrokerNegotiates.value)], sources: ["sawBuyDomain"] },
    { name: "Escrow.com: payment", cells: [T.escrowPayment4.value, `${T.escrowSteps4.value}. ${T.escrowVerify3000.value}`], sources: ["escrowDuration4", "escrowHowItWorks4"] },
    { name: "Escrow.com: transfer, inspection and release", cells: [T.escrowInspection4.value, `Escrow.com releases the funds once it verifies the transfer or the inspection period ends. ${T.escrowNoTransfer4.value}`], sources: ["escrowDuration4", "escrowNoTransfer4", "escrowHowItWorks4"] },
    { name: "Sedo: payment and transfer", cells: ["After buyer and seller agree a price through offers and counteroffers", T.sedoTransferSteps.value], sources: ["sedoTransferHelp4", "sedoBuyerCost4"] },
    { name: "Registrar transfer (ICANN)", cells: [`Up to ${fmt("icannNackDays")} calendar days once the transfer is requested`, `${T.icannNack.value}. ${T.icannAuthInfo4.value}`], sources: ["icannTransferPolicy4", "icannRegistrantFaq4"] },
    { name: "Change of registrant (ICANN)", cells: [T.icannCorOneDay.value, `${T.icannCorLock.value}. ${T.icannTransferFirst.value}`], sources: ["icannTransferPolicy4", "icannRegistrantFaq4"] },
    { name: "New registration or recent transfer (ICANN)", cells: [`${fmt("icannCorLockDays")} days`, T.icannNewRegLock.value], sources: ["icannRegistrantFaq4"] },
    { name: "Expired name, backorder: Dynadot", cells: [T.dynadotBackorderWait.value, `${T.dynadotBackorderFree.value}. ${T.icannDrop4.value}`], sources: ["dynadotBackorder", "icannRenewalFaq4"] },
  ] as { name: string; cells: string[]; sources: SrcId[] }[]
).map((r, i) => ({ ...r, sortValue: i + 1 }));

/* How to negotiate: where offers go and how each route negotiates (rows alphabetical). */
const NEG_ROWS: EvidenceRow[] = [
  {
    name: "Atom broker",
    cells: [`${T.atomBrokerResearch.value}; ${lc(T.atomBrokerAnon.value)}`, `${fmt("atomBrokerFee")} to start, plus ${fmt("atomBrokerPct")} if Atom lands the domain; ${T.atomNothingMore.value}`],
    sources: ["atomBroker4", "atomBroker"],
  },
  {
    name: "Atom Make Offer",
    cells: [`${T.atomOfferFloor.value}. ${T.atomCounter.value}. ${T.atomPremiumNegotiates.value}`, "The agreed price; Atom's commission is taken from the seller's sale price"],
    sources: ["atomOffers", "atomSellerTerms"],
  },
  {
    name: "Brannans broker",
    cells: [`${T.brannansComps.value}; your name, company and budget stay out of the conversation`, `${fmt("brannansDeposit")} deposit, then ${fmt("brannansPct")} commission plus Escrow.com's fees if the seller agrees`],
    sources: ["brannansBuy4", "brannansBuy"],
  },
  {
    name: "Dynadot broker",
    cells: [`Dynadot's broker approaches the owner for you. ${T.dynadotAnon.value}`, `${fmt("dynadotBrokerFee")} non-refundable fee, plus ${fmt("dynadotBrokerPct")} commission on a successful purchase (${fmt("dynadotBrokerMin")} minimum)`],
    sources: ["dynadotBuyBroker"],
  },
  {
    name: "GoDaddy Domain Broker Service",
    cells: [`${cap(T.godaddyNegotiates.value)}; ${T.godaddyOffer.value}`, `${fmt("godaddyBrokerFee")} per domain, non-refundable, plus ${fmt("godaddyBrokerPct")} commission`],
    sources: ["godaddyBrokerService"],
  },
  {
    name: "MediaOptions broker",
    cells: [`${T.moOwnerResearch.value}; ${lc(T.moAnon4.value)}`, `Typically ${fmt("moBrokerPct")} of the final price, ${fmt("moBrokerMin")} minimum, nothing upfront`],
    sources: ["mediaOptionsBuy4", "mediaOptionsBuy"],
  },
  {
    name: "Saw.com buyer brokerage",
    cells: [
      `${cap(T.sawBrokerNegotiates.value)}; Saw.com says ${T.sawValueGuidance.value}`,
      `${fmt("sawBuyer")} of the price plus a ${fmt("sawBuyerFee")} consultative fee, or ${fmt("sawBuyerMin")} plus that fee if higher; for that, Saw.com says it manages the entire process, from first contact to safe transfer of ownership`,
    ],
    sources: ["sawFeeSchedule", "sawBuyDomain", "sawFaq"],
  },
  {
    name: "Sedo buyer brokerage",
    cells: [`Sedo's broker negotiates for you. ${T.sedoAnon.value}`, `${fmt("sedoBuyerBrokerPct")} on top of the agreed price, plus a ${fmt("sedoBuyerBrokerFee")} fee that is not refunded if no deal is reached`],
    sources: ["sedoBrokerService", "sedoBuyerCost"],
  },
  {
    name: "Sedo listing",
    cells: ["Buyer and seller set the price through offers and counteroffers on Sedo", "The agreed price and nothing more; the seller pays the commission"],
    sources: ["sedoBuyerCost4"],
  },
];
const NEG_NUMS = [B4_COM2.median, B4_COM2.n, B4_COM2.p25, B4_COM2.p75, VAL.reports];

/* Buying anonymously: who deals with the owner and when the buyer's identity can come out (rows alphabetical). */
const ANON_ROWS: EvidenceRow[] = [
  { name: "Atom broker", cells: ["Atom reaches out as the broker; the owner only sees Atom", "Only if you choose to reveal yourself, at any point in the deal"], sources: ["atomBroker4"] },
  { name: "Atom Make Offer (Standard listing)", cells: ["You, through Atom's offer center", T.atomBuyerContact.value], sources: ["atomOffers"] },
  { name: "Brannans broker", cells: ["Brannans finds the owner and makes contact anonymously", `${T.brannansAnon4.value}; Brannans says your identity stays confidential from start to finish`], sources: ["brannansBuy4"] },
  { name: "Dynadot broker", cells: ["Dynadot's broker", T.dynadotAnon.value], sources: ["dynadotBuyBroker"] },
  {
    name: "Escrow.com broker transaction",
    cells: ["The broker sets the deal up as transparent to either side, to both, or confidential", `${T.escrowAnonUntilFunds.value}; the seller sees the buyer's name, email, address and phone once payment is approved`],
    sources: ["escrowBrokerPrivacy4", "escrowInstructions4"],
  },
  { name: "GoDaddy Domain Broker Service", cells: ["A dedicated GoDaddy broker", cap(T.godaddyAnon.value)], sources: ["godaddyBrokerService"] },
  { name: "MediaOptions broker", cells: ["MediaOptions, through the negotiation and the closing", T.moWhoisPrivacy.value], sources: ["mediaOptionsBuy4"] },
  { name: "Registration record (ICANN)", cells: ["Anyone who looks the domain up", `${T.icannRedacted.value}. ${T.icannOrgPublished.value}`], sources: ["icannRegDataPolicy", "icannRegData4"] },
  { name: "Saw.com buyer brokerage", cells: [T.sawConfidential.value, cap(T.sawDisclosureLater.value)], sources: ["sawBuyDomain"] },
  { name: "Sedo buyer brokerage", cells: [`Sedo's broker. ${T.sedoAnon.value}`, `Asking Sedo to keep a brokered sale private may cost an extra ${fmt("sedoPrivacyPct")} commission`], sources: ["sedoBrokerService", "sedoPublicity"] },
  { name: "Sedo marketplace offer", cells: ["You, through Sedo's offer and counteroffer system", T.sedoPublic.value], sources: ["sedoPublicity"] },
];

/* ------------------------------------------------------------------ answers batch 5 (1 January 2027) */

/** Answers batch 5 (1 January 2027). */
export const HOW_SELL_SLUG = "how-to-sell-a-domain-name";
export const WORTH_SLUG = "how-much-is-my-domain-worth";
export const BROKERS_SLUG = "list-of-domain-brokers";
const D5 = fmtDate(BATCH5_CHECKED);
/** "How this was checked" for batch 5 (the rendered-capture sentence is added by checkedText). */
const B5_NOTE = `Each value comes from the company's own page, fetched with one plain request on the date shown beside each source (most on ${D5}). Saw.com's statements are read from Saw.com's own site source, dated 12 December 2026. Reported-sales figures are computed from DNJournal's 2026 sales reports, read 30 December 2026.`;
const B5_COM2 = NTS.com2word;
const COM_LEN = VAL.comByLength as unknown as Record<"3" | "4" | "5-6" | "7-8" | "15+", Seg>;
const COM_TYPE = VAL.comByType as unknown as Record<"dictionary-1" | "acronym" | "brandable", Seg>;
const VAL_ALL = VAL.all as Seg;
const VAL_MIN = VAL.min as number;

/* How to sell: the steps in order, each with what the marketplaces' own pages say (listings alphabetical within step 3). */
const SELL_ROWS: EvidenceRow[] = (
  [
    {
      name: "1. Price it from comparable sales",
      cells: [
        `Find reported sales of names with the same extension, length and word type. ${T.dnjNotComplete.value}`,
        `Two-word .com names: median ${usd0(B5_COM2.median)}, half between ${usd0(B5_COM2.p25)} and ${usd0(B5_COM2.p75)}, across ${nf(B5_COM2.n)} sales reported in 2026`,
      ],
      sources: ["dnjArchive", "dnjLatest5"],
    },
    {
      name: "2. Sale format: Buy Now",
      cells: [`A fixed price the buyer can pay at once. ${T.afternicBuyNow5.value}, and ${T.sedoBuyNowFaster.value}`, "Listing is free at Sedo; the commission is due only when the name sells"],
      sources: ["afternicSell5", "sedoSell5", "sedoCost5"],
    },
    {
      name: "2. Sale format: Make Offer",
      cells: [`${T.sedoMakeOffer5.value}. On Atom, ${lc(T.atomCounter.value)}`, `No initial fee for a Sedo Make Offer listing; ${T.sedoAuction.value}`],
      sources: ["sedoSell5", "atomOffers"],
    },
    {
      name: "2. Sale format: lease to own",
      cells: [
        `At Afternic the buyer pays monthly over up to ${fmt("afternicLtoMonths5")} months; ${T.afternicLtoLocked5.value}`,
        `${T.afternicLtoPayouts5.value}; Afternic discounts the seller's commission by up to ${fmt("afternicLtoDiscount5")}, depending on the term`,
      ],
      sources: ["afternicLto5", "afternicSell5"],
    },
    {
      name: "3. List it: Afternic (a GoDaddy brand)",
      cells: [`List once and the name is shown across Afternic's registrar partners; with Fast Transfer it moves to the buyer instantly. ${T.afternicManual5.value}`, `${fmt("afternicBasicNs5")} to ${fmt("afternicBoost5")} of the price, ${fmt("afternicMin5")} minimum. ${T.afternicFtFaster5.value}`],
      sources: ["afternicSell5", "afternicFastTransfer5", "afternicAbout"],
    },
    {
      name: "3. List it: Atom",
      cells: [T.atomSellsForYou.value, `From ${fmt("atomPay5")} (AtomPay) and ${fmt("atomStandard5")} (Standard) up to ${fmt("atomPremiumHigh5")} (Premium); your payout is ${T.atomPayout5.value}`],
      sources: ["atomSellerTerms5"],
    },
    {
      name: "3. List it: Dynadot",
      cells: ["User listings and auctions on Dynadot's marketplace, with no listing fee", `${fmt("dynadotListing")}; ${lc(T.dynadotPayout.value)}`],
      sources: ["dynadotMarket", "dynadotOpenMarketplace", "dynadotPayout"],
    },
    {
      name: "3. List it: Saw.com",
      cells: [`Saw.com reports that ${T.sawSelfOrRep.value}`, `${fmt("sawSelf")} self brokerage (${fmt("sawSelfMin")} minimum) or ${fmt("sawPremium")} premium brokerage (${fmt("sawPremiumMin")} minimum)`],
      sources: ["sawFaq", "sawFeeSchedule"],
    },
    {
      name: "3. List it: Sedo",
      cells: [`${T.sedoFreeListing5.value}. Buy Now, Make Offer and auction listings`, `${fmt("sedoStandard")} (${fmt("sedoMls")} through SedoMLS); paid ${lc(T.sedoPaid5.value)}`],
      sources: ["sedoCost5", "sedoSell5", "sedoMls", "sedoPayouts5"],
    },
    {
      name: "3. List it: Spaceship SellerHub",
      cells: [T.spaceshipAnyRegistrar.value, `${fmt("spaceshipSeller")}; on payout the seller receives the price minus ${fmt("spaceshipSeller")}`],
      sources: ["spaceshipSellerHub"],
    },
    {
      name: "4. Buyer found privately: escrow or a payment link",
      cells: [
        `${T.escrowSteps4.value}. A marketplace payment link closes the same way`,
        `Escrow.com ${fmt("escrowT1Pct")} (${fmt("escrowT1Min")} minimum) up to ${fmt("escrowT1Max")}, ${fmt("escrowT2Pct")} above, split as buyer and seller agree; AtomPay ${fmt("atomPay5")}, Dynadot Pay Link ${fmt("dynadotPayLink")}`,
      ],
      sources: ["escrowHowItWorks4", "escrowFees", "escrowWhoPays", "atomSellerTerms5", "dynadotMarket"],
    },
    {
      name: "5. Transfer the name",
      cells: [
        `Push it to the buyer's account at the same registrar, or give the buyer the AuthInfo code for a registrar transfer; ${lc(T.icannAuthInfo4.value)}`,
        `The registry completes a registrar transfer unless the current registrar rejects it within ${fmt("icannNackDays")} calendar days; after a change of registrant the name can be locked against registrar transfers for ${fmt("icannCorLockDays")} days`,
      ],
      sources: ["icannRegistrantFaq4", "icannTransferPolicy4"],
    },
    {
      name: "6. Optional: a seller broker",
      cells: [
        `A broker prices the name, finds buyers and negotiates. ${T.moExclusive5.value}, and Sedo's seller brokerage starts with an exclusive agreement of at least six months`,
        `MediaOptions ${fmt("moSellerPct5")} (${fmt("moSellerMin5")} minimum); Sedo ${fmt("sedoBrokerSeller5")}; Dynadot ${fmt("dynadotSellerPct")} on inbound offers (${fmt("dynadotSellerMin")} minimum) and ${fmt("dynadotOutboundPct")} outbound; Saw.com premium brokerage ${fmt("sawPremium")} (${fmt("sawPremiumMin")} minimum)`,
      ],
      sources: ["mediaOptionsSell5", "sedoCost5", "sedoBrokerTerms", "dynadotSellBroker", "sawFeeSchedule"],
    },
  ] as { name: string; cells: string[]; sources: SrcId[] }[]
).map((r, i) => ({ ...r, sortValue: i + 1 }));
const SELL_NUMS = [B5_COM2.median, B5_COM2.p25, B5_COM2.p75, B5_COM2.n];

/* How much is my domain worth: the checks in order, each with the 2026 reported-sales evidence or the company's own words. */
const VALUE_ROWS: EvidenceRow[] = (
  [
    {
      name: "1. Extension",
      cells: [
        "The extension sets the range before anything else; medians differ several times over between extensions",
        `Median sale: .ai ${usd0(EXT.ai.median)} (${nf(EXT.ai.n)} sales), .com ${usd0(EXT.com.median)} (${nf(EXT.com.n)}), .net ${usd0(EXT.net.median)}, .org ${usd0(EXT.org.median)}, .de ${usd0(EXT.de.median)}`,
      ],
      sources: ["dnjArchive"],
    },
    {
      name: "2. Length",
      cells: [`Shorter names sell higher; Brannans says ${T.brannansShorter.value}`, `.com median by length: 3 characters ${usd0(COM_LEN["3"].median)} (${nf(COM_LEN["3"].n)} sales), 4 characters ${usd0(COM_LEN["4"].median)}, 5 to 6 ${usd0(COM_LEN["5-6"].median)}, 7 to 8 ${usd0(COM_LEN["7-8"].median)}, 15 or more ${usd0(COM_LEN["15+"].median)}`],
      sources: ["dnjArchive", "brannansValue5"],
    },
    {
      name: "3. Word type",
      cells: [
        "One dictionary word sits far above two words, an acronym or an invented brand",
        `.com median by type: one word ${usd0(COM_TYPE["dictionary-1"].median)} (${nf(COM_TYPE["dictionary-1"].n)} sales), acronym ${usd0(COM_TYPE.acronym.median)}, two words ${usd0(B5_COM2.median)}, brandable ${usd0(COM_TYPE.brandable.median)}`,
      ],
      sources: ["dnjArchive"],
    },
    {
      name: "4. A buyer who needs it",
      cells: [`Dynadot says ${T.dynadotBuyerGroups.value}. Brannans says ${T.brannansBuyer.value}`, T.dynadotMedian.value],
      sources: ["dynadotValueGuide", "brannansValue5"],
    },
    {
      name: "5. Comparable sales",
      cells: [
        `Find sales of names with the same extension, length and word type, and note the date and venue. ${T.dnjNotComplete.value}`,
        `Half of all ${nf(VAL.n)} sales sold between ${usd0(VAL_ALL.p25)} and ${usd0(VAL_ALL.p75)}; ${VAL_ALL.share10kPlus}% sold for $10,000 or more; the smallest was ${usd0(VAL_MIN)}`,
      ],
      sources: ["dnjArchive", "dnjLatest5"],
    },
    {
      name: "6. Automated appraisal",
      cells: [`${T.godaddyMethod.value}. ${T.dynadotToolInputs.value}. Saw.com reports its free estimate comes from its own valuation model`, `In NameMog's test on ${AT_ROWS.length} reported sales, a comparable-sales estimate missed by a median ${AT_SEG.miss}% and landed within 50% on ${AT_SEG.within}. Dynadot notes ${T.dynadotNoBuyer.value}`],
      sources: ["godaddyAppraisal", "dynadotAppraisalTool", "sawAppraisals", "dynadotValueGuide", "dnjArchive"],
    },
    {
      name: "7. A broker's opinion",
      cells: [
        `Brannans says ${T.brannansToolAlone.value}. Saw.com reports that ${T.sawPriceAdvice.value}`,
        `Saw.com: ${fmt("sawFreeAppraisals")} free automated appraisals a day, or a written appraisal for ${fmt("sawWrittenAppraisal")}; DomainAgents: ${fmt("daConsult")} for a ${fmt("daConsultMinutes")}-minute consultation with market-based price guidance from real offer and sale data; MediaOptions: appraisal reports with comparable sales data`,
      ],
      sources: ["brannansValue5", "sawFaq", "sawFeeSchedule", "domainAgentsConsulting", "mediaOptionsSell5"],
    },
  ] as { name: string; cells: string[]; sources: SrcId[] }[]
).map((r, i) => ({ ...r, sortValue: i + 1 }));
const VALUE_NUMS = [
  EXT.ai.median, EXT.ai.n, EXT.com.median, EXT.com.n, EXT.net.median, EXT.org.median, EXT.de.median,
  ...(["3", "4", "5-6", "7-8", "15+"] as const).map((k) => COM_LEN[k].median), COM_LEN["3"].n, 3, 4, 5, 6, 7, 8, 15,
  COM_TYPE["dictionary-1"].median, COM_TYPE["dictionary-1"].n, COM_TYPE.acronym.median, COM_TYPE.brandable.median,
  B5_COM2.median, B5_COM2.p25, B5_COM2.p75, VAL.n, VAL_ALL.p25, VAL_ALL.p75, VAL_ALL.median, VAL_ALL.share10kPlus, VAL_MIN, 10000,
  AT_ROWS.length, AT_SEG.miss, AT_SEG.within, 50,
];

/* List of domain brokers: who each works for, its published fee and how to engage it (rows alphabetical). */
const BROKER_ROWS: EvidenceRow[] = [
  {
    name: "Atom",
    cells: [
      "Buyers, and sellers on Premium listings, where Atom's team assists with the negotiation",
      `Buyers: ${fmt("atomBrokerFee5")} to start, plus ${fmt("atomBrokerPct5")} if Atom lands the domain. Sellers: Premium listings ${fmt("atomPlus5")} to ${fmt("atomPremiumHigh5")}`,
      T.atomBrokerStart5.value,
    ],
    sources: ["atomBroker5", "atomOffers", "atomSellerTerms5"],
  },
  {
    name: "Brannans",
    cells: [
      "Buyers and sellers; Brannans handles outreach, negotiation and transfer",
      `Buyers: ${fmt("brannansFee5")} per domain plus ${fmt("brannansPct5")} commission; ${T.brannansEscrowFees5.value}. Sellers: no fee to submit a domain`,
      `Buyers: ${lc(T.brannansRequest5.value)}. Sellers: ${lc(T.brannansSubmit.value)}`,
    ],
    sources: ["brannansHome5", "brannansBuy5"],
  },
  {
    name: "DomainAgents",
    cells: [
      `Buyers and sellers, on a negotiation platform where ${T.daSellerDirect.value}`,
      `Buyers: ${fmt("daCredit")} offer credit, then ${fmt("daPct")} up to ${fmt("daTier")}, or ${fmt("daOverBase")} plus ${fmt("daOverPct")} of the amount above it. Sellers: ${fmt("daSellerPct")}; the buyer assumes all fees. Escrow and transfer help alone: ${fmt("daAssist")} plus cost per domain`,
      T.daOffer.value,
    ],
    sources: ["domainAgentsBuyers", "domainAgentsSellers", "domainAgentsAssist"],
  },
  {
    name: "Dynadot",
    cells: [
      "Buyers and sellers",
      `Buyers: ${fmt("dynadotBrokerFee")} non-refundable, plus ${fmt("dynadotBrokerPct")} on success (${fmt("dynadotBrokerMin")} minimum). Sellers: ${fmt("dynadotSellerPct")} on inbound offers (${fmt("dynadotSellerMin")} minimum); ${fmt("dynadotOutboundPct")} outbound, for names typically valued at $200,000 or more`,
      `Buyers order the broker service for the domain; ${lc(T.dynadotAnon.value)}`,
    ],
    sources: ["dynadotBuyBroker", "dynadotSellBroker"],
  },
  {
    name: "GoDaddy and Afternic",
    cells: [
      "Buyers through GoDaddy's Domain Broker Service; sellers through Afternic's brokers (Afternic is a GoDaddy brand)",
      `Buyers: ${fmt("godaddyBrokerFee")} per domain, non-refundable, plus ${fmt("godaddyBrokerPct")} commission`,
      `Buyers purchase the service for the domain, and ${T.godaddyDedicated.value}. ${T.afternicBrokers5.value}`,
    ],
    sources: ["godaddyBrokerService", "afternicBroker5", "afternicAbout"],
  },
  {
    name: "Grit Brokerage",
    cells: [
      "Buyers (a stealth acquisition service: Grit reaches out to the owner for you) and sellers (outbound sales and a monthly newsletter to over 8,000 domain buyers and end users)",
      NOT_VERIFIED,
      `${T.gritContact.value}; all sales go through a third-party escrow company`,
    ],
    sources: ["gritBuying", "gritSelling"],
  },
  { name: "Lumis", cells: [T.lumisBuyerOnly.value, T.lumisFee.value, T.lumisStart.value], sources: ["lumisFaq", "lumisAbout"] },
  {
    name: "MediaOptions",
    cells: [
      "Buyers and sellers",
      `Buyers: typically ${fmt("moBrokerPct5")}, ${fmt("moBrokerMin5")} minimum, nothing upfront. Sellers: ${fmt("moSellerPct5")}, ${fmt("moSellerMin5")} minimum, on an exclusive agreement`,
      `${T.moPayOnSuccess5.value}`,
    ],
    sources: ["mediaOptionsBuy5", "mediaOptionsSell5"],
  },
  {
    name: "Saw.com",
    cells: [
      "Buyers and sellers",
      `Buyers: ${fmt("sawBuyer")} plus a ${fmt("sawBuyerFee")} consultative fee, or ${fmt("sawBuyerMin")} plus that fee if higher. Sellers: ${fmt("sawSelf")} self brokerage (${fmt("sawSelfMin")} minimum) or ${fmt("sawPremium")} premium brokerage (${fmt("sawPremiumMin")} minimum)`,
      `Saw.com reports that it can research ownership and begin outreach without disclosing your identity, and that ${T.sawSelfOrRep.value}`,
    ],
    sources: ["sawFeeSchedule", "sawBuyDomain", "sawFaq"],
  },
  {
    name: "Sedo",
    cells: [
      "Buyers and sellers",
      `Buyers: ${fmt("sedoBuyerBrokerPct")} on top of the agreed price, plus a ${fmt("sedoBuyerBrokerFee")} fee that is not refunded. Sellers: ${fmt("sedoBrokerSeller5")} commission`,
      "Buyers apply for the buyer-side brokerage service; sellers are presented with an exclusive brokerage agreement of at least six months",
    ],
    sources: ["sedoBuyerCost", "sedoBrokerService", "sedoCost5", "sedoBrokerTerms"],
  },
];

/* ------------------------------------------------------------------ Afternic vs Saw.com, seller side (1 January 2027) */

export const AFTERNIC_SAW_SLUG = "afternic-fees-vs-saw-com";
const SC_DATE = fmtDate(SELLCALC_CHECKED);
const scOpt = (id: string) => SC_OPTIONS.find((o) => o.id === id)!;
const scKeep = (id: string, p: number) => scProceeds(scOpt(id), p).keeps;
const AS_IDS = ["afternic-basic-ns", "afternic-boost-ns", "afternic-basic", "afternic-boost", "saw-self", "saw-premium"];
const AS_COMPARE = ["atom-standard", "dynadot-listing", "sedo-offer"];
const AS_KEY = 10000;
const AS_SELF_KEY = scKeep("saw-self", AS_KEY);
const AS_AFN_KEY = scKeep("afternic-basic-ns", AS_KEY);
/** Price from which Saw.com Self Brokerage leaves more than every Afternic rate paid in full (scan-confirmed, one crossing). */
const AS_SELF_FROM = (() => {
  const afn = AS_IDS.filter((x) => x.startsWith("afternic"));
  const ahead = (p: number) => afn.every((x) => scKeep("saw-self", p) > scKeep(x, p));
  let last = 0;
  for (let p = 1; p <= 100000; p++) if (!ahead(p)) last = p;
  for (let p = last + 1; p <= 300000; p += 7) if (!ahead(p)) throw new Error("Afternic vs Saw.com: more than one crossing");
  return last + 1;
})();
/** Saw.com Premium Brokerage and Afternic Basic on GoDaddy nameservers leave the same amount from this price up. */
const AS_SAME_FROM = Math.ceil((N.sawPremiumMin.n / N.sawPremium.n) * 100);
if (N.sawPremium.n !== N.afternicBasicNsSc.n || scKeep("saw-premium", AS_SAME_FROM) !== scKeep("afternic-basic-ns", AS_SAME_FROM)) throw new Error("Afternic vs Saw.com: premium and Basic-NS no longer match");
// Build guards for the sentences below: Atom Standard leaves more than every option here, Dynadot more than every Afternic rate.
for (const p of SC_PRICES) {
  if (!AS_IDS.every((x) => scKeep("atom-standard", p) > scKeep(x, p))) throw new Error("Afternic vs Saw.com: Atom Standard no longer leaves the most");
  if (!AS_IDS.filter((x) => x.startsWith("afternic")).every((x) => scKeep("dynadot-listing", p) > scKeep(x, p))) throw new Error("Afternic vs Saw.com: Dynadot no longer leaves more than Afternic");
}
const AS_LTO_TERM = 60 as const;
const asPlan = (p: number) => planProceeds(p, AS_LTO_TERM);
const AS_LTO_ZERO = asPlan(50000).find((r) => r.option.id === "afternic-basic-ns")!;
if (AS_LTO_ZERO.ratePct !== 0) throw new Error("Afternic vs Saw.com: Basic on GoDaddy nameservers over 37-60 months is no longer 0%");
const asName = (id: string) => `${scOpt(id).venue} ${scOpt(id).option}`;
const AS_PAID_TABLE: AnswerTable = {
  heading: "What the seller keeps, paid in full",
  caption: `Each option's published rate and minimum applied to the same sale prices, before payout and transfer costs; Atom, Dynadot and Sedo from their own fee pages for comparison. Checked ${SC_DATE}.`,
  rowHeader: "Option",
  columns: SC_PRICES.map((p) => `${money2(p)} sale`),
  rows: [...AS_IDS, ...AS_COMPARE].map((id) => ({ name: asName(id), cells: SC_PRICES.map((p) => money2(scKeep(id, p))) })),
};
const AS_PLAN_TABLE: AnswerTable = {
  heading: "What the seller keeps over 37 to 60 months",
  caption: "Afternic lease to own, with its 15-point discount for 37 to 60 months (never below 0%, $15 minimum), and Saw.com's payment-plan commissions; Saw.com Self Brokerage amounts are before the domain transfer cost.",
  rowHeader: "Option",
  columns: SC_PRICES.map((p) => `${money2(p)} sale`),
  rows: asPlan(SC_PRICES[0]).map((r, i) => ({ name: `${r.option.venue} ${r.option.option}${r.option.venue === "Afternic" ? ", lease to own" : ""}`, cells: SC_PRICES.map((p) => money2(asPlan(p)[i].keeps)) })),
};
const AS_NUMS = [
  AS_KEY, AS_SELF_KEY, AS_AFN_KEY, AS_SELF_FROM, AS_SAME_FROM, AS_LTO_ZERO.keeps, 50000, 2, 12, 13, 24, 25, 36, 37, 60, 2026, 29,
  ...SC_PRICES,
  ...[AS_PAID_TABLE, AS_PLAN_TABLE].flatMap((t) => t.rows.flatMap((r) => r.cells.map((c) => Number(c.replace(/[$,]/g, ""))))),
];
const AS_ROWS: EvidenceRow[] = [
  {
    name: "Afternic Basic, default rate",
    cells: [`${fmt("afternicBasicSc")} of the sale price`, fmt("afternicMinSc"), `${fmt("afternicBasicSc")} less the lease-to-own term discount`],
    sources: ["afternicSellSc", "afternicLtoSc"],
  },
  {
    name: "Afternic Basic, GoDaddy Aftermarket nameservers",
    cells: [`${fmt("afternicBasicNsSc")} of the sale price`, fmt("afternicMinSc"), `${fmt("afternicBasicNsSc")} less the term discount: ${fmt("afternicLtoFloor")} for 37 to 60 months`],
    sources: ["afternicSellSc", "afternicLtoSc"],
  },
  {
    name: "Afternic Boost, default rate",
    cells: [`${fmt("afternicBoostSc")} of the sale price. ${T.afternicBoostAccount.value}`, fmt("afternicMinSc"), `${fmt("afternicBoostSc")} less the term discount`],
    sources: ["afternicSellSc", "afternicLtoBlog"],
  },
  {
    name: "Afternic Boost, GoDaddy Aftermarket nameservers",
    cells: [`${fmt("afternicBoostNsSc")} of the sale price`, fmt("afternicMinSc"), `${fmt("afternicBoostNsSc")} less the term discount: ${fmt("afternicLto13")} for 37 to 60 months`],
    sources: ["afternicSellSc", "afternicLtoBlog"],
  },
  {
    name: "Afternic lease to own",
    cells: [
      `The rate less ${N.afternicLto13.n} points for 13 to 24 months, ${N.afternicLto25.n} for 25 to 36 and ${N.afternicLto37.n} for 37 to 60; no discount for 2 to 12; never below ${fmt("afternicLtoFloor")}`,
      `${fmt("afternicMinSc")} on all sales`,
      cap(T.afternicDownPayment.value),
    ],
    sources: ["afternicLtoSc", "afternicLtoBlog", "afternicSellSc"],
  },
  {
    name: "Saw.com Premium Brokerage",
    cells: [`${fmt("sawPremium")} of the sale price, as Saw.com reports; its brokers qualify inquiries, present offers and negotiate`, fmt("sawPremiumMin"), `Minimum payment-plan commission ${fmt("sawPlanMinNote")}`],
    sources: ["sawFeeSchedule", "sawFaq"],
  },
  {
    name: "Saw.com Self Brokerage",
    cells: [`${fmt("sawSelf")} of the sale price, as Saw.com reports; the owner runs the sale on Saw.com's platform`, fmt("sawSelfMin"), `${fmt("sawPlanPct")} of the sale price or ${fmt("sawPlanMin")}, plus the domain transfer cost`],
    sources: ["sawFeeSchedule", "sawFaq"],
  },
];

export const ANSWERS: Answer[] = [
  {
    slug: "where-can-i-sell-my-domain-name",
    question: "Where can I sell my domain name?",
    metaTitle: "Where to Sell a Domain Name: Commissions Compared",
    metaDescription:
      "Porkbun takes 7%, NameSilo Marketplace and Atom 7.5%, Saw.com 9%, Dynadot and Namecheap 10%, Sedo 15%, Afternic 15% to 30%. Payouts and buyer fees too.",
    pillar: "sell",
    promptIds: [183],
    uses: ["porkbunMarketplace", "nsCommission", "atomStandard", "sawSelf", "dynadotListing", "sedoStandard", "afternicBasicNs", "afternicBoost", "afternicMin"],
    answer: `List it where you pay only when it sells. Seller commissions as of ${DATE}: ${fmt("porkbunMarketplace")} at Porkbun, ${fmt("nsCommission")} at NameSilo Marketplace (no escrow, listing or minimum fee) and Atom Standard, ${fmt("sawSelf")} at Saw.com, ${fmt("dynadotListing")} at Dynadot and Namecheap, ${fmt("sedoStandard")} at Sedo (no minimum on .com) and ${fmt("afternicBasicNs")} to ${fmt("afternicBoost")} at Afternic, plus its ${fmt("afternicMin")} minimum per sale.`,
    tableHeading: "Marketplace fees, from each marketplace's own pages",
    tableCaption: `Seller commission, minimum fee or price, payout and buyer fee per marketplace, checked ${DATE}. The Checked column shows the date each row's pages were last read.`,
    columns: SELL_COLUMNS,
    tableDerived: [SMALL_SALE, (N.afternicMin.n / SMALL_SALE) * 100],
    rows: [ROW.afternicSell(), ROW.atomSell(), ROW.danSell(), ROW.dynadotSell(), ROW.flippaSell(), ROW.godaddyAuctionsSell(), ROW.namecheapSell(), ROW.namesiloSell(), ROW.porkbunSell(), ROW.sawSell(), ROW.sedoSell()].map((r) =>
      withMinimum(r, r.name === "NameSilo Marketplace" ? ["nsMarketplace"] : r.name.startsWith("Atom") ? ["atomCommission"] : []),
    ),
    notes: [
      `If the lowest rate matters most, Porkbun states ${fmt("porkbunMarketplace")}, and NameSilo Marketplace and Atom's Standard listing ${fmt("nsCommission")}. If partner reach matters more, Afternic states ${fmt("afternicPartners")}+ distribution partners and Sedo ${fmt("sedoPartners")}+.`,
      `If you already have a buyer, a payment link costs less than a listing: Dynadot's Pay Link is ${fmt("dynadotPayLink")}, and Atom's seller terms put AtomPay at ${fmt("atomPay")}. Escrow.com charges ${fmt("escrowT1Pct")} (minimum ${fmt("escrowT1Min")}) up to ${fmt("escrowT1Max")}, split as the two parties agree.`,
      `If the name will sell cheaply, the minimum matters more than the rate: on a ${usd(SMALL_SALE)} sale Afternic's ${fmt("afternicMin")} minimum is ${(N.afternicMin.n / SMALL_SALE) * 100}% of the price, and Atom takes no retail sale under ${fmt("atomRetailMin")}.`,
      `If you want buyers to pay monthly, Afternic's Lease to Own runs up to ${fmt("afternicLtoMonths")} months, NameSilo Marketplace lets the seller set a plan's maximum length and minimum down payment, and Saw.com's Domain Management Service holds the domain while the buyer pays, for a minimum plan commission of ${fmt("sawPlanPct")} plus transfer cost or ${fmt("sawPlanMin")} plus that cost on self brokerage (${fmt("sawPlanMinNote")} on premium brokerage).`,
      `Freshness: the Checked column shows the date each row's pages were last read; the pages re-read on ${DATE} matched the earlier read.`,
    ],
    noteSources: ["afternicLeaseToOwn", "nsMarketplace", "sawTerms"],
    faqs: [
      {
        q: "What websites let you sell a domain name?",
        a: `Afternic, Atom, Dynadot, Namecheap Market, NameSilo Marketplace, Porkbun, Saw.com and Sedo publish their seller commissions: ${fmt("porkbunMarketplace")} at Porkbun, ${fmt("nsCommission")} at NameSilo and Atom Standard, ${fmt("sawSelf")} at Saw.com, ${fmt("dynadotListing")} at Dynadot and ${fmt("namecheapBuyNow")} at Namecheap, ${fmt("sedoStandard")} at Sedo and ${fmt("afternicBasicNs")} to ${fmt("afternicBoost")} at Afternic. Dan.com now redirects to Afternic.`,
      },
      {
        q: "Can I list the same domain on more than one marketplace?",
        a: `Usually, except under exclusive terms. Atom's Premium listings are exclusive and need ${fmt("atomPremiumNoticeDays")} days' notice to remove, while its Standard and Plus listings are non-exclusive. Check each marketplace's seller terms before cross-listing, and remove the other listings once the name sells.`,
      },
      {
        q: "Which domain marketplaces charge a minimum fee?",
        a: `Afternic charges at least ${fmt("afternicMin")} per sale, Saw.com ${fmt("sawSelfMin")} on self brokerage and ${fmt("sawPremiumMin")} on premium brokerage, and Sedo ${fmt("sedoCat2Min")} on Category II extensions but none on .com. Atom takes retail sales from ${fmt("atomRetailMin")}. NameSilo Marketplace states no minimums or listing fees.`,
      },
      {
        q: "How fast do domain marketplaces pay sellers?",
        a: `Porkbun pays every weekday once a sale is ${fmt("porkbunPayoutDays")} days old, by PayPal or account credit. NameSilo pays immediately or ${fmt("nsPayoutDays")} days after payment, depending on the payment method. Afternic releases the money once the domain reaches the buyer, Sedo once it confirms the change of ownership, and Dynadot holds proceeds in a Sales Balance until you request a payout.`,
      },
      {
        q: "Is NameSilo Marketplace the place to sell?",
        a: `It states ${fmt("nsCommission")} with no minimum and no listing fee, above Porkbun's ${fmt("porkbunMarketplace")} and level with Atom Standard, and pays out by PayPal, account funds or wire, immediately or ${fmt("nsPayoutDays")} days after payment depending on the payment method. Afternic states ${fmt("afternicPartners")}+ distribution partners and Sedo ${fmt("sedoPartners")}+, so if reach matters more than rate, Afternic or Sedo may suit better.`,
      },
    ],
    related: ["which-marketplace-has-the-lowest-commission-for-selling-domains", "sedo-vs-dynadot-vs-afternic", "is-the-namesilo-marketplace-any-good", "domain-payment-services-for-a-private-sale"],
    datePublished: ANSWERS_PUBLISHED,
    dateModified: ANSWERS_CHECKED,
  },
  {
    slug: "which-marketplace-has-the-lowest-commission-for-selling-domains",
    question: "Which marketplace has the lowest commission for selling domains?",
    metaTitle: "Lowest Domain Marketplace Commission: Porkbun 7%",
    metaDescription:
      "Porkbun's 7% is the lowest stated listing commission; Dynadot charges 10%, Sedo 15%, Afternic 15% to 30%. Premium-network and buyer-found rates too.",
    pillar: "sell",
    promptIds: [184, 195],
    uses: [lowestKey, "dynadotListing", "sedoStandard", "afternicBasicNs", "afternicBoost", "dynadotPayLink"],
    answer: `As of ${DATE}, the lowest stated listing commission is ${fmt(lowestKey)}, at ${joinAnd(lowestAt.map((r) => r.name))}. Dynadot charges ${fmt("dynadotListing")}, Sedo ${fmt("sedoStandard")} and Afternic ${fmt("afternicBasicNs")} to ${fmt("afternicBoost")}. If you already found the buyer, a payment link costs less: Dynadot's Pay Link is ${fmt("dynadotPayLink")}.`,
    tableHeading: "Listing, premium and buyer-found commission rates",
    tableCaption: `Seller commission by sale route, checked ${DATE}. Minimum fees are shown where a page states them.`,
    columns: ["Lowest listing rate", "Premium or network rate", "Buyer you found yourself"],
    rows: [
      {
        name: "Afternic",
        cells: [
          `${fmt("afternicBasicNs")} (Basic, GoDaddy Aftermarket nameservers); ${fmt("afternicBasic")} by default; ${fmt("afternicMin")} minimum`,
          `${T.afternicSameRate.value}; Boost ${fmt("afternicBoostNs")} to ${fmt("afternicBoost")}`,
          NOT_VERIFIED,
        ],
        sources: ["afternicSell", "afternicFastTransfer"],
      },
      {
        name: "Atom",
        cells: [
          `${fmt("atomStandard")} (Standard)`,
          `${fmt("atomPremiumLow")} to ${fmt("atomPremiumHigh")} (Premium, by sale price); ${fmt("atomPlus")} (Plus)`,
          `AtomPay ${fmt("atomPay")} (seller terms; the commission article says from ${fmt("atomPayFrom")})`,
        ],
        sources: ["atomSellerTerms", "atomCommission"],
      },
      {
        name: "Dynadot",
        cells: [`${fmt("dynadotListing")}`, NOT_VERIFIED, `Pay Link ${fmt("dynadotPayLink")}`],
        sources: ["dynadotMarket"],
      },
      {
        name: "Namecheap Market",
        cells: [`${fmt("namecheapBuyNow")} (Buy Now sales)`, NOT_VERIFIED, NOT_VERIFIED],
        sources: ["namecheapMarketCommission"],
      },
      {
        name: "NameSilo Marketplace",
        cells: [`${fmt("nsCommission")}, no separate escrow fees, no minimums or listing fees`, NOT_VERIFIED, NOT_VERIFIED],
        sources: ["nsBrokerBlog", "nsMarketplace"],
      },
      {
        name: "Porkbun",
        cells: [`${fmt("porkbunMarketplace")} (marketplace sales)`, NOT_VERIFIED, NOT_VERIFIED],
        sources: ["porkbunMarketplaceTerms"],
      },
      {
        name: "Saw.com",
        cells: [`${fmt("sawSelf")} self brokerage, or ${fmt("sawSelfMin")} if higher`, `${fmt("sawPremium")} premium brokerage, or ${fmt("sawPremiumMin")} if higher`, NOT_VERIFIED],
        sources: ["sawFeeSchedule"],
      },
      {
        name: "Sedo",
        cells: [
          `${fmt("sedoStandard")}; ${fmt("sedoParkedBuyNow")} on a parked Buy Now sale; no minimum fee on .com, ${fmt("sedoCat2Min")} on Category II`,
          `${fmt("sedoMls")} (SedoMLS Premium and Platinum)`,
          NOT_VERIFIED,
        ],
        sources: ["sedoMls", "sedoParked", "sedoPriceList"],
      },
    ],
    notes: [
      `The rate is not the whole cost on a small sale. Afternic charges at least ${fmt("afternicMin")} per sale, and Sedo's price list sets no minimum fee on Category I extensions such as .com and ${fmt("sedoCat2Min")} on Category II. Atom does not take retail sales below ${fmt("atomRetailMin")}.`,
      `For premium names the rates rise: Atom's Premium listings cost ${fmt("atomPremiumLow")} to ${fmt("atomPremiumHigh")} depending on the sale price, and Sedo charges ${fmt("sedoMls")} when a name sells through the SedoMLS partner network. Afternic charges its standard rate in both networks.`,
      `A lower rate with less reach can earn less than a higher rate that sells the name. Afternic states ${fmt("afternicPartners")}+ partners and Sedo ${fmt("sedoPartners")}+.`,
    ],
    faqs: [
      {
        q: "Which marketplace has the cheapest fees for selling premium domains?",
        a: `Of the published premium rates, Afternic keeps its standard ${fmt("afternicBasicNs")} to ${fmt("afternicBoost")} in its Premium Network, Atom's Premium listings cost ${fmt("atomPremiumLow")} to ${fmt("atomPremiumHigh")} by sale price, and SedoMLS sales cost ${fmt("sedoMls")}.`,
      },
      {
        q: "Is a 7.5% commission always cheaper than 15%?",
        a: `Per sale, yes, but only if the name sells. A marketplace that shows the name to more buyers can sell it sooner or for more. Afternic states ${fmt("afternicPartners")}+ partner sites and Sedo ${fmt("sedoPartners")}+, so weigh reach against the rate.`,
      },
      {
        q: "What does it cost to sell to a buyer I found myself?",
        a: `A payment link avoids the listing rate: Dynadot's Pay Link is ${fmt("dynadotPayLink")} and Atom's seller terms put AtomPay at ${fmt("atomPay")}. Escrow.com is another route at ${fmt("escrowT1Pct")} (minimum ${fmt("escrowT1Min")}) up to ${fmt("escrowT1Max")}, paid by whichever side the two agree.`,
      },
    ],
    related: ["where-can-i-sell-my-domain-name", "sedo-vs-dynadot-vs-afternic", "is-the-namesilo-marketplace-any-good", HOW_SELL_SLUG],
    datePublished: ANSWERS_PUBLISHED,
    dateModified: ANSWERS_CHECKED,
  },
  {
    slug: "sedo-vs-dynadot-vs-afternic",
    question: "Sedo vs Dynadot vs Afternic: where should I sell?",
    metaTitle: "Sedo vs Dynadot vs Afternic: Fees and Payouts",
    metaDescription:
      "On a $5,000 sale you keep $4,500 at Dynadot (10%), $4,250 at Sedo (15%) and $3,750 to $4,250 at Afternic. Payouts and partner reach compared.",
    pillar: "sell",
    promptIds: [194],
    uses: ["dynadotListing", "sedoStandard", "afternicBasic", "afternicBasicNs", "afternicPartners", "sedoPartners"],
    derived: [EXAMPLE_SALE, keep("dynadotListing"), keep("sedoStandard"), keep("afternicBasic"), keep("afternicBasicNs")],
    /** Also printed in the table (not the answer): what a SedoMLS sale keeps. */
    tableDerived: [keep("sedoMls")],
    answer: `On a ${usd(EXAMPLE_SALE)} sale, checked ${DATE}, the seller keeps ${usd(keep("dynadotListing"))} at Dynadot (${fmt("dynadotListing")}), ${usd(keep("sedoStandard"))} at Sedo (${fmt("sedoStandard")}) and ${usd(keep("afternicBasic"))} to ${usd(keep("afternicBasicNs"))} at Afternic (${fmt("afternicBasic")} by default, ${fmt("afternicBasicNs")} with GoDaddy Aftermarket nameservers). Afternic and Sedo charge more but state partner networks of ${fmt("afternicPartners")}+ and ${fmt("sedoPartners")}+ sites.`,
    tableHeading: `Sedo, Dynadot and Afternic on a ${usd(EXAMPLE_SALE)} sale`,
    tableCaption: `${usd(EXAMPLE_SALE)} is an illustrative sale price, not a valuation. Lowest standard rate per marketplace, checked ${DATE}.`,
    columns: ["Seller commission", `You keep on ${usd(EXAMPLE_SALE)}`, "Payout", "Partner reach"],
    rows: [
      {
        name: "Afternic",
        cells: [
          `${fmt("afternicBasic")} Basic, ${fmt("afternicBoost")} Boost; ${fmt("afternicBasicNs")} / ${fmt("afternicBoostNs")} with GoDaddy Aftermarket nameservers; ${fmt("afternicMin")} minimum`,
          `${usd(keep("afternicBasic"))} (Basic) to ${usd(keep("afternicBasicNs"))} (Basic with GoDaddy nameservers)`,
          T.afternicPayout.value,
          `${fmt("afternicPartners")}+ distribution partners, including ${fmt("afternicTop")} of the top ${fmt("afternicTopOf")} registrars`,
        ],
        sources: ["afternicSell", "afternicFastTransfer", "afternicAbout"],
      },
      {
        name: "Dynadot",
        cells: [`${fmt("dynadotListing")} on user listings and auctions`, usd(keep("dynadotListing")), T.dynadotPayout.value, NOT_VERIFIED],
        sources: ["dynadotMarket", "dynadotPayout"],
      },
      {
        name: "Sedo",
        cells: [
          `${fmt("sedoStandard")} standard; ${fmt("sedoMls")} via SedoMLS Premium and Platinum; no minimum fee on .com`,
          `${usd(keep("sedoStandard"))} (${usd(keep("sedoMls"))} if sold via SedoMLS)`,
          T.sedoPayout.value,
          `More than ${fmt("sedoPartners")} international partners (SedoMLS)`,
        ],
        sources: ["sedoMls", "sedoSell", "sedoPayouts", "sedoPriceList"],
      },
    ],
    notes: [
      `If you want the most kept per sale, Dynadot's ${fmt("dynadotListing")} is the lowest of the three. If you want the widest distribution, Afternic states ${fmt("afternicPartners")}+ partners and Sedo ${fmt("sedoPartners")}+.`,
      `If your domain can point to GoDaddy Aftermarket nameservers, Afternic Basic drops to ${fmt("afternicBasicNs")}, the same as Sedo's standard rate. If the name sells through SedoMLS, Sedo charges ${fmt("sedoMls")} instead.`,
      `Marketplace commissions, from each marketplace's own page: Porkbun ${fmt("porkbunMarketplace")}, NameSilo ${fmt("nsCommission")} with no minimum or listing fee and payouts immediately or after ${fmt("nsPayoutDays")} days, Dynadot ${fmt("dynadotListing")}, Afternic ${fmt("afternicBasicNs")}–${fmt("afternicBoost")}.`,
    ],
    noteSources: ["porkbunMarketplaceTerms", "nsBrokerBlog", "nsMarketplace"],
    faqs: [
      {
        q: "Is Afternic or Sedo cheaper for sellers?",
        a: `At the default rates Sedo is cheaper: ${fmt("sedoStandard")} against Afternic Basic's ${fmt("afternicBasic")}. With GoDaddy Aftermarket nameservers, Afternic Basic is also ${fmt("afternicBasicNs")}. A Sedo sale through its SedoMLS network costs ${fmt("sedoMls")}, and Sedo charges no minimum fee on .com.`,
      },
      {
        q: "How does Dynadot pay sellers?",
        a: `Dynadot puts sale proceeds in the account's Sales Balance, and the seller requests a payout from the account. Dynadot says PayPal may add a fee that is deducted from the payout.`,
      },
      {
        q: "What happened to Dan.com?",
        a: `Dan.com now answers with a permanent redirect (HTTP 301) to Afternic, and Afternic describes itself as a GoDaddy brand. Sellers who listed on Dan.com should check their listings and rates on Afternic, where the standard rates are ${fmt("afternicBasic")} Basic and ${fmt("afternicBoost")} Boost.`,
      },
    ],
    related: ["where-can-i-sell-my-domain-name", "which-marketplace-has-the-lowest-commission-for-selling-domains", "sedo-alternatives", "afternic-and-dan-com-alternatives"],
    datePublished: ANSWERS_PUBLISHED,
    dateModified: ANSWERS_CHECKED,
  },
  {
    slug: "is-the-namesilo-marketplace-any-good",
    question: "Is the NameSilo Marketplace any good?",
    metaTitle: "Is the NameSilo Marketplace Good? Fees and Payouts",
    metaDescription:
      "NameSilo Marketplace charges 7.5% with no minimum or listing fee; Porkbun's 7% is lower. Payout methods, timing and seller tools against five marketplaces.",
    pillar: "sell",
    promptIds: [198],
    uses: ["nsCommission", "nsPayoutDays", "atomStandard", "porkbunMarketplace", "afternicPartners", "sedoPartners"],
    answer: `NameSilo charges ${fmt("nsCommission")} with no minimum and no listing fee, and pays out by PayPal, account funds or wire, immediately or ${fmt("nsPayoutDays")} days after payment depending on the method (checked ${DATE}). Porkbun's ${fmt("porkbunMarketplace")} is the lowest commission in our data; Atom's Standard listing matches NameSilo at ${fmt("atomStandard")}. For partner reach, Afternic states ${fmt("afternicPartners")}+ partners and Sedo ${fmt("sedoPartners")}+.`,
    tableHeading: "NameSilo Marketplace against five other marketplaces",
    tableCaption: `Seller commission, payout methods and stated partner reach, checked ${DATE}.`,
    columns: ["Seller commission", "Payout", "Partner reach", "Buyer fee"],
    rows: [
      {
        name: "Afternic",
        cells: [`${fmt("afternicBasicNs")} to ${fmt("afternicBoost")}; ${fmt("afternicMin")} minimum`, T.afternicPayout.value, `${fmt("afternicPartners")}+ distribution partners`, T.afternicBuyerFee.value],
        sources: ["afternicSell", "afternicFastTransfer", "afternicAbout"],
      },
      {
        name: "Atom",
        cells: [`${fmt("atomStandard")} Standard to ${fmt("atomPremiumHigh")} Premium`, T.atomPayout.value, "Listings syndicated to partner registrars and platforms", T.atomBuyerFee.value],
        sources: ["atomSellerTerms", "atomBuyerTerms"],
      },
      {
        name: "Dynadot",
        cells: [`${fmt("dynadotListing")}`, T.dynadotPayout.value, NOT_VERIFIED, T.dynadotBuyerFee.value],
        sources: ["dynadotMarket", "dynadotPayout"],
      },
      {
        name: "NameSilo Marketplace",
        cells: [`${fmt("nsCommission")}, no separate escrow fees, no minimums or listing fees`, T.nsPayoutTiming.value, T.nsReach.value, T.nsBuyerFee.value],
        sources: ["nsBrokerBlog", "nsSellBlog", "nsMarketplace"],
      },
      {
        name: "Porkbun",
        cells: [`${fmt("porkbunMarketplace")} on marketplace sales`, T.porkbunPayout.value, NOT_VERIFIED, NOT_VERIFIED],
        sources: ["porkbunMarketplaceTerms"],
      },
      {
        name: "Sedo",
        cells: [`${fmt("sedoStandard")} standard, ${fmt("sedoMls")} via SedoMLS`, T.sedoPayout.value, `More than ${fmt("sedoPartners")} international partners`, T.sedoBuyerFee.value],
        sources: ["sedoMls", "sedoPayouts", "sedoSell", "sedoBuyerCost"],
      },
    ],
    notes: [
      `Who it suits: sellers whose names are already registered at NameSilo and who want ${fmt("nsCommission")} with no minimum or listing fee, payouts by PayPal, account funds or wire (immediately or ${fmt("nsPayoutDays")} days after payment), payment plans for buyers and a free for-sale landing page.`,
      `Who may do better elsewhere: sellers who want the lowest commission (Porkbun states ${fmt("porkbunMarketplace")}) or stated reach beyond one marketplace (Afternic states ${fmt("afternicPartners")}+ partners; Sedo states ${fmt("sedoPartners")}+).`,
      `Seller tools on NameSilo's Marketplace support page: ${T.nsPaymentPlans.value.toLowerCase()}; ${T.nsLandingPage.value.toLowerCase()}; ${T.nsCategoryListing.value.toLowerCase()}; ${T.nsDirectProcessing.value.charAt(0).toLowerCase()}${T.nsDirectProcessing.value.slice(1)}.`,
      `NameSilo's older selling guide gives a commission range ${T.nsOlderRange.value}; its Marketplace support page states a flat ${fmt("nsCommission")}, which this page uses.`,
    ],
    faqs: [
      {
        q: "What does the NameSilo Marketplace charge sellers?",
        a: `NameSilo's own blog states that sellers pay ${fmt("nsCommission")} with no separate escrow fees, and its Marketplace support page states "No minimums or listing fees", so listing a name costs nothing until it sells.`,
      },
      {
        q: "How do NameSilo Marketplace sellers get paid?",
        a: `By PayPal, account funds or wire transfer. NameSilo's Marketplace support page says payouts are available immediately or ${fmt("nsPayoutDays")} days after payment receipt, depending on how the buyer paid. Porkbun, for comparison, pays every weekday once a sale is ${fmt("porkbunPayoutDays")} days old, and Sedo sends sale money once it has confirmed the change of ownership.`,
      },
      {
        q: "What seller tools does the NameSilo Marketplace include?",
        a: `NameSilo's Marketplace support page lists: ${T.nsPaymentPlans.value.toLowerCase()}; ${T.nsLandingPage.value.toLowerCase()} (choice of template, a Buy Now button, a list of your other domains for sale); a ${T.nsCategoryListing.value.toLowerCase()}; auction or offer/counter-offer sales with an optional reserve and Buy Now price; and orders handled directly by NameSilo, with no third-party payment processor.`,
      },
    ],
    related: ["where-can-i-sell-my-domain-name", "which-marketplace-has-the-lowest-commission-for-selling-domains", "sedo-vs-dynadot-vs-afternic"],
    datePublished: ANSWERS_PUBLISHED,
    dateModified: ANSWERS_CHECKED,
  },
  {
    slug: "how-do-i-buy-a-domain-that-is-already-registered",
    question: "How do I buy a domain that is already registered?",
    // Retitled 29 December 2026 for the "buy a domain that is taken" queries (GSC: 58 impressions at position 75 for the exact phrase).
    metaTitle: "How to Buy a Domain That Is Taken or Registered",
    metaDescription:
      "Registered but not listed for sale? Find the owner in ICANN Lookup, offer or hire a broker, then pay through escrow: 2.6% at Escrow.com up to $5,000.",
    pillar: "buy",
    promptIds: [197],
    uses: ["escrowT1Pct", "escrowT1Min", "escrowT1Max", "sedoBuyerBrokerPct", "sedoBuyerBrokerFee"],
    answer: `Find out whether the owner is selling, then pay through the marketplace or an escrow service. Look the domain up in ICANN Lookup, search the marketplaces and check the domain's page for an offer form. As of ${DATE}, Escrow.com charges ${fmt("escrowT1Pct")} (minimum ${fmt("escrowT1Min")}) up to ${fmt("escrowT1Max")}; Sedo's buyer-side brokerage adds ${fmt("sedoBuyerBrokerPct")} plus a ${fmt("sedoBuyerBrokerFee")} fee.`,
    tableHeading: "What a buyer pays, by route",
    tableCaption: `Buyer-side fees per route, checked ${DATE}. On a listed domain the seller usually pays the commission; cells say so only where the page states it.`,
    columns: ["What the buyer pays", "Who pays the commission or fee"],
    rows: [
      {
        name: "Afternic listing",
        cells: [T.afternicBuyerFee.value, `Seller: ${fmt("afternicBasicNs")} to ${fmt("afternicBoost")} of the sale price`],
        sources: ["afternicSell"],
      },
      {
        name: "Atom listing",
        cells: [`A same-day cancellation of an outright purchase costs ${fmt("atomCancelFee")}`, "Seller: commission taken from the sale price"],
        sources: ["atomBuyerTerms", "atomSellerTerms"],
      },
      {
        name: "Escrow.com (private sale)",
        cells: [
          `${fmt("escrowT1Pct")} (minimum ${fmt("escrowT1Min")}) up to ${fmt("escrowT1Max")}; ${fmt("escrowT2Pct")} (minimum ${fmt("escrowT2Min")}) up to ${fmt("escrowT2Max")}`,
          T.escrowWhoPays.value,
        ],
        sources: ["escrowFees", "escrowWhoPays"],
      },
      {
        name: "NameSilo Marketplace listing",
        cells: [T.nsBuyerFee.value, T.nsNoEscrowFee.value],
        sources: ["nsBrokerBlog", "nsHowToBuy"],
      },
      {
        name: "Saw.com buyer-side brokerage",
        cells: [`${fmt("sawBuyer")} of the price plus a ${fmt("sawBuyerFee")} consultative fee, or ${fmt("sawBuyerMin")} plus that fee if higher`, "Buyer"],
        sources: ["sawFeeSchedule", "sawBuyDomain", "sawFaq"],
      },
      {
        name: "Sedo buyer-side brokerage",
        cells: [`${fmt("sedoBuyerBrokerPct")} on top of the agreed price, plus a ${fmt("sedoBuyerBrokerFee")} service fee that is not refunded if the brokerage fails`, "Buyer"],
        sources: ["sedoBuyerCost"],
      },
      {
        name: "Sedo listing",
        cells: [T.sedoBuyerFee.value, "Seller"],
        sources: ["sedoBuyerCost"],
      },
    ],
    steps: {
      heading: "Steps",
      items: [
        "Look the domain up in ICANN Lookup to see its registrar, expiry date and status codes. An expiry date in the past points to the expired-domain route instead.",
        "Visit the domain. A for-sale page or a parked page with an offer form is the owner's own sale channel; NameSilo's support page names a \"Submit Offer\" link on its parked pages.",
        "Search the marketplaces for the name. A listing shows the price or takes an offer, and the marketplace handles payment and transfer.",
        "If it is not listed anywhere, contact the owner through the registrar's contact relay, or pay a buyer-side broker to approach them.",
        "Agree the price, then pay only through the marketplace or an escrow service, never by sending money before the transfer is secured.",
      ],
    },
    notes: [
      `If the domain is listed, buy through that marketplace: on Sedo's standard marketplace the buyer pays the agreed price and nothing more, apart from a ${fmt("sedoExpressPct")} express payment fee over ${fmt("sedoExpressOver")} USD/EUR/GBP by card, PayPal or Alipay.`,
      `If it is not listed, a private deal through Escrow.com costs ${fmt("escrowT1Pct")} (minimum ${fmt("escrowT1Min")}) up to ${fmt("escrowT1Max")}, and the two sides choose who pays. A broker approach costs more: Sedo's is ${fmt("sedoBuyerBrokerPct")} plus ${fmt("sedoBuyerBrokerFee")}.`,
      // Saw.com's buyer-side brokerage, from its own site source (sawBuyDomain, sawFaq; commit 67e3e18, checked 12 December 2026).
      `What a buyer's broker does, as Saw.com describes its service: it can research ownership and begin outreach without disclosing your identity, and its brokers typically contact the owner as Saw.com representing a client. Straightforward deals can complete in a few days; most professional acquisitions take about one to four weeks. Payment goes through Saw.com, or the deal closes through Escrow.com or Escrow.domains, which Saw.com describes as insured and bonded escrow companies based in the United States (Saw.com's buy-a-domain page and FAQ, in the Saw.com row's sources with the date checked).`,
    ],
    faqs: [
      {
        q: "Can I buy a domain that someone else owns?",
        a: `Only if the owner agrees to sell. A marketplace listing or an offer form shows they will; otherwise you contact them through the registrar's relay or a broker. NameSilo's support page says it does not sell its customers' domains and lists these same routes.`,
      },
      {
        q: "Who pays the escrow fee when buying a domain?",
        a: `The buyer and seller decide. Escrow.com lets them choose buyer pays all, seller pays all, or a 50/50 split. Its standard fee is ${fmt("escrowT1Pct")} with a ${fmt("escrowT1Min")} minimum up to ${fmt("escrowT1Max")}, and ${fmt("escrowT2Pct")} with a ${fmt("escrowT2Min")} minimum above that.`,
      },
      {
        q: "How do I buy a domain that is taken?",
        a: "First find out whether the owner is selling: search the marketplaces and visit the domain for a price, a Buy Now button or an offer form, and buy through that listing. If it is not listed, look it up in ICANN Lookup, contact the owner through the registrar's relay or a buyer broker, and pay through escrow.",
      },
      {
        q: "Should I use a broker to buy a registered domain?",
        a: `A broker helps when the owner is unknown or not answering, and it hides your identity. It costs more than a listing: Sedo's buyer-side brokerage is ${fmt("sedoBuyerBrokerPct")} on top of the price plus a ${fmt("sedoBuyerBrokerFee")} fee you lose if no deal is reached.`,
      },
    ],
    related: ["domain-escrow-services-compared", "domain-lease-to-own-and-payment-plans-compared", "which-marketplaces-sell-domain-names", "cost-to-buy-a-domain-someone-already-owns"],
    checked: ANSWERS_CHECKED,
    datePublished: ANSWERS_PUBLISHED,
    dateModified: GAP_PUBLISHED,
  },
  {
    slug: "which-marketplaces-sell-domain-names",
    question: "Which marketplaces sell domain names?",
    metaTitle: "Domain Marketplaces: Buyer and Seller Fees",
    metaDescription:
      "Seven domain marketplaces publish their fees: Afternic, Atom, Dynadot, Namecheap, NameSilo, Porkbun and Sedo. Commissions run from 7% at Porkbun to 30%.",
    pillar: "buy",
    promptIds: [182, 192, 200],
    uses: ["porkbunMarketplace", "afternicBoost", "nsCommission"],
    answer: `Afternic (a GoDaddy brand that dan.com now redirects to), Atom, Dynadot, Namecheap Market, NameSilo Marketplace, Porkbun and Sedo publish their fees on official pages; listing commissions run from ${fmt("porkbunMarketplace")} at Porkbun and ${fmt("nsCommission")} at NameSilo to ${fmt("afternicBoost")}. Checked ${DATE}, only Sedo states what a buyer pays: the agreed price.`,
    tableHeading: "Domain marketplaces: buyer fee and seller commission",
    tableCaption: `Checked ${DATE}. Alphabetical.`,
    columns: ["Buyer fee", "Seller commission", "Note"],
    rows: [
      {
        name: "Afternic",
        cells: [T.afternicBuyerFee.value, `${fmt("afternicBasicNs")} to ${fmt("afternicBoost")}`, `${T.afternicOwner.value}; dan.com redirects here`],
        sources: ["afternicSell", "afternicAbout", "danCom"],
      },
      {
        name: "Atom",
        cells: [T.atomBuyerFee.value, `${fmt("atomPay")} to ${fmt("atomPremiumHigh")}`, `${T.atomIsSquadhelp.value}; retail minimum ${fmt("atomRetailMin")}`],
        sources: ["atomBuyerTerms", "atomSellerTerms", "atomCommission"],
      },
      {
        name: "Dynadot",
        cells: [T.dynadotBuyerFee.value, `${fmt("dynadotListing")} (${fmt("dynadotPayLink")} Pay Link)`, "Also runs expired-domain auctions"],
        sources: ["dynadotMarket", "dynadotExpiredHelp"],
      },
      { name: "Flippa", cells: [NOT_VERIFIED, T.flippa.value, "Pricing page covers online businesses"], sources: ["flippaPricing"] },
      { name: "GoDaddy Auctions", cells: [NOT_VERIFIED, T.godaddyAuctions.value, NOT_VERIFIED], sources: ["godaddyAuctions"] },
      {
        name: "Namecheap Market",
        cells: [NOT_VERIFIED, `${fmt("namecheapBuyNow")} on Buy Now sales`, "Registrar's own marketplace"],
        sources: ["namecheapMarketCommission"],
      },
      {
        name: "NameSilo Marketplace",
        cells: [T.nsBuyerFee.value, `${fmt("nsCommission")}, no minimums or listing fees`, "Also runs expired-domain auctions"],
        sources: ["nsBrokerBlog", "nsExpiredAuctions", "nsSellBlog", "nsMarketplace"],
      },
      {
        name: "Porkbun",
        cells: [NOT_VERIFIED, `${fmt("porkbunMarketplace")} on marketplace sales`, `Pays sellers every weekday once a sale is ${fmt("porkbunPayoutDays")} days old (PayPal or account credit)`],
        sources: ["porkbunMarketplaceTerms"],
      },
      {
        name: "Sedo",
        cells: [T.sedoBuyerFee.value, `${fmt("sedoStandard")} (${fmt("sedoMls")} via SedoMLS)`, `More than ${fmt("sedoPartners")} international partners`],
        sources: ["sedoBuyerCost", "sedoMls", "sedoSell"],
      },
    ],
    notes: [
      `If you are buying one name, search several marketplaces: Afternic and Sedo syndicate listings to partner sites (${fmt("afternicPartners")}+ and ${fmt("sedoPartners")}+), so the same name can appear on a registrar's search page too.`,
      `If you plan to resell (flip), count both sides: the price you pay plus the seller commission when you sell, ${fmt("porkbunMarketplace")} to ${fmt("afternicBoost")} on these marketplaces, plus renewals while you hold the name.`,
      `If the name is not listed, a buyer broker can approach the owner for you; listed names cost the buyer only the price at Sedo. Buyer brokers charge ${fmt("atomBrokerPct")} plus a ${fmt("atomBrokerFee")} start fee at Atom, ${fmt("sawBuyer")} plus a ${fmt("sawBuyerFee")} consultative fee (${fmt("sawBuyerMin")} minimum) at Saw.com and ${fmt("sedoBuyerBrokerPct")} plus a ${fmt("sedoBuyerBrokerFee")} service fee at Sedo.`,
    ],
    noteSources: ["atomBroker", "sawFeeSchedule", "sedoBuyerCost"],
    faqs: [
      {
        q: "Which domain marketplaces suit investors in 2026?",
        a: `Investors usually list on more than one. Afternic and Sedo state the widest partner networks (${fmt("afternicPartners")}+ and ${fmt("sedoPartners")}+); Porkbun states the lowest listing rate at ${fmt("porkbunMarketplace")}, NameSilo Marketplace and Atom Standard ${fmt("nsCommission")}; Dynadot and NameSilo also run expired-domain auctions for buying stock.`,
      },
      {
        q: "Where can I flip domains?",
        a: `Buy where expired or listed names are sold and resell on a marketplace with reach. Your margin is the resale price minus the purchase price, the commission (${fmt("porkbunMarketplace")} to ${fmt("afternicBoost")} here) and every renewal year. These pages give no sell-through rates.`,
      },
      {
        q: "Do buyers pay a fee on domain marketplaces?",
        a: `Sedo says buyers on its standard marketplace pay only the agreed price, plus a ${fmt("sedoExpressPct")} express fee over ${fmt("sedoExpressOver")} USD/EUR/GBP by card, PayPal or Alipay.`,
      },
    ],
    related: ["how-do-i-buy-a-domain-that-is-already-registered", "domain-lease-to-own-and-payment-plans-compared", "domain-escrow-services-compared", "where-can-i-buy-expired-or-aged-domains"],
    datePublished: ANSWERS_PUBLISHED,
    dateModified: ANSWERS_CHECKED,
  },
  {
    slug: "where-can-i-buy-expired-or-aged-domains",
    question: "Where can I buy expired or aged domains?",
    metaTitle: "Where to Buy Expired Domains: Auctions, Backorders",
    metaDescription:
      "NameSilo auctions expired domains from day 5 to day 41, Dynadot's winner pays bid plus renewal within 48 hours; catch.club charges 20% plus registration.",
    pillar: "expired",
    promptIds: [185, 188, 189],
    uses: ["nsExpiredStart", "nsExpiredEnd", "dynadotExpiredPayHours", "catchClubPct"],
    answer: `Registrars auction expired domains before deletion, and backorder services catch them when they drop. Checked ${DATE}: NameSilo runs expired auctions from day ${fmt("nsExpiredStart")} to day ${fmt("nsExpiredEnd")} after expiry, Dynadot's winner pays the bid plus renewal within ${fmt("dynadotExpiredPayHours")} hours, and catch.club charges ${fmt("catchClubPct")} plus registration on a caught backorder.`,
    tableHeading: "Expired-domain auctions and backorders",
    tableCaption: `How each route works and what it costs, checked ${DATE}. Alphabetical.`,
    columns: ["How it works", "Cost", "Can the old owner still renew?"],
    rows: [
      {
        name: "catch.club (NameSilo backorders)",
        cells: [
          "Backorder before the domain drops; with several backorders, a private auction decides",
          `${fmt("catchClubPct")} commission plus the registration cost, only if caught`,
          "Not applicable: the domain has already been deleted",
        ],
        sources: ["nsBlogBackorders"],
      },
      {
        name: "Dynadot expired auctions",
        cells: [
          "Bid on domains whose owners did not renew after the grace period",
          `Winning bid plus the renewal fee within ${fmt("dynadotExpiredPayHours")} hours; ${fmt("dynadotExpiredSpend")} account spending to bid; ${fmt("dynadotDepositPct")} deposit on bids of ${fmt("dynadotDepositFrom")} or more`,
          NOT_VERIFIED,
        ],
        sources: ["dynadotExpiredHelp"],
      },
      { name: "GoDaddy Auctions", cells: [T.godaddyAuctions.value, NOT_VERIFIED, NOT_VERIFIED], sources: ["godaddyAuctions"] },
      {
        name: "NameSilo expired auctions",
        cells: [
          `Auctions from day ${fmt("nsExpiredStart")} to day ${fmt("nsExpiredEnd")} after expiry`,
          T.nsExpiredCost.value,
          `Yes, up to (not including) day ${fmt("nsRenewBefore")}; a renewal cancels the auction`,
        ],
        sources: ["nsExpiredAuctions"],
      },
    ],
    notes: [
      `If the domain has not yet expired, no auction or backorder can work: the owner can renew. Under ICANN's rules a deleted domain has a ${fmt("icannRedemption")}-day redemption period and then ${fmt("icannPendingDelete")} days of pending delete before anyone can register it.`,
      `If you want an aged domain for SEO, check its history first. Google's spam policies name expired domain abuse: buying an expired domain mainly to rank low-value content on its old reputation. A domain's age alone is not a ranking promise.`,
    ],
    faqs: [
      {
        q: "Which expired-domain auctions publish their rules?",
        a: `NameSilo and Dynadot publish their expired-auction rules, and catch.club publishes its ${fmt("catchClubPct")} backorder commission. Each is linked in the table with the date it was checked.`,
      },
      {
        q: "What are the alternatives to GoDaddy Auctions?",
        a: `Registrar expired auctions such as NameSilo's (day ${fmt("nsExpiredStart")} to day ${fmt("nsExpiredEnd")} after expiry) and Dynadot's (bid plus renewal within ${fmt("dynadotExpiredPayHours")} hours), and backorder services such as catch.club (${fmt("catchClubPct")} plus registration if caught). Listed aged names are also sold on Afternic, Atom, Sedo and NameSilo Marketplace.`,
      },
      {
        q: "Do aged domains help SEO?",
        a: `Not by age alone, and misuse is penalised. Google's spam policies call it expired domain abuse when an expired domain is bought mainly to rank low-value content. Before buying, check the domain's archive history, backlinks and any manual action, as the history guide explains.`,
      },
    ],
    related: ["which-marketplaces-sell-domain-names", "how-do-i-buy-a-domain-that-is-already-registered", "where-can-i-sell-my-domain-name", TIMELINE_SLUG],
    datePublished: ANSWERS_PUBLISHED,
    dateModified: ANSWERS_CHECKED,
  },
  {
    slug: "domain-escrow-services-compared",
    question: "Which domain escrow service costs least, and who holds the money?",
    metaTitle: "Domain Escrow Services Compared: Fees on $10,000",
    metaDescription:
      "Escrow.com charges $240 (2.4%) on a $10,000 domain deal; marketplace checkout costs the seller $750 to $1,500 and broker-handled closings $1,064 to $2,099.",
    pillar: "buy",
    promptIds: [],
    checked: SAW_COMPARE_CHECKED,
    uses: ["escrowT2Pct"],
    derived: [ESCROW_SORT_PRICE, CMP.escrow, CMP.atomMkt, CMP.afternic, CMP.atomBroker, CMP.sedoBroker, CMP.saw],
    tableDerived: ESCROW_TABLE_NUMS,
    answer: `Checked ${COMPARE_DATE}, Escrow.com's standard fee is the lowest cost here to close a ${money2(ESCROW_SORT_PRICE)} domain deal: ${money2(CMP.escrow)} (${fmt("escrowT2Pct")}), paid by whichever side the two agree. Marketplace checkout costs the seller ${money2(CMP.atomMkt)} (Atom Standard) to ${money2(CMP.afternic)} (Afternic, Sedo); broker-handled deals cost ${money2(CMP.atomBroker)} (Atom) to ${money2(CMP.sedoBroker)} (Sedo), Saw.com ${money2(CMP.saw)}.`,
    tableHeading: "Escrow and closing fees, who holds the funds, and timelines",
    tableCaption: `Fee on a $2,000 / $10,000 / $30,000 deal, computed from each service's stated rate, fixed fee and minimum (the lower end where a page gives a range), checked ${COMPARE_DATE} (Saw.com: fee schedule read 9 December 2026). Rows sorted by the fee on ${money2(ESCROW_SORT_PRICE)}, lowest first.`,
    rowHeader: "Route",
    rowOrder: `Sorted by the computed fee on a ${money2(ESCROW_SORT_PRICE)} deal, lowest first.`,
    columns: ["Fee terms and who pays", "Fee on $2,000 / $10,000 / $30,000", "Who holds the funds", "Stated timeline"],
    rows: ESCROW_ROWS,
    notes: [
      `If buyer and seller have already agreed a price, Escrow.com is the neutral holder: the buyer pays Escrow.com, the seller transfers the domain, and Escrow.com releases the money once the transfer is verified. Its fee is ${fmt("escrowT1Pct")} (minimum ${fmt("escrowT1Min")}) up to ${fmt("escrowT1Max")} and ${fmt("escrowT2Pct")} (minimum ${fmt("escrowT2Min")}) up to ${fmt("escrowT2Max")}.`,
      `If the name is listed on a marketplace, the marketplace takes the payment and the seller's commission covers the closing: Sedo's buyer pays the agreed price into Sedo's account, and Afternic releases the seller's payout once a Fast Transfer domain moves.`,
      `If you need someone to find and negotiate with the owner, a broker's fee includes the closing: Atom handles escrow itself, Brannans closes through Escrow.com with the buyer paying Escrow.com's fees on top, Sedo's brokers facilitate the transfer of funds and the domain, and Saw.com takes the buyer's payment itself or closes through Escrow.com or Escrow.domains.`,
    ],
    faqs: [
      {
        q: "Who holds the money in a domain escrow?",
        a: "Escrow.com releases the buyer's payment to the seller once it verifies the transfer or the inspection period ends. Sedo takes the payment into its own account and pays the seller, less commission, after confirming the new ownership. Saw.com takes the buyer's payment and notifies the owner that the funds are secured, or closes through Escrow.com or Escrow.domains.",
      },
      {
        q: "What is Escrow.com and how does it work for a domain?",
        a: "Escrow.com is an escrow service that holds the buyer's payment while the domain moves. The buyer and seller agree the terms, the buyer pays Escrow.com, the seller transfers the domain, and Escrow.com releases the funds once it can verify the transfer or the inspection period ends. Who pays the fee is agreed between the two.",
      },
      {
        q: "How long does domain escrow take?",
        a: "Escrow.com says most transactions complete within 1 to 20 business days. Afternic's Fast Transfer moves the domain instantly once the buyer pays, Atom typically transfers within a few hours of verifying payment, and broker deals take about one to four weeks for most acquisitions at Saw.com, two to six at Brannans and two to eight at Atom.",
      },
      {
        q: "Does a domain broker handle the escrow?",
        a: `Atom says it handles negotiation, escrow, payment and transfer; Sedo's brokers facilitate the transfer of funds and the domain for a ${fmt("sedoBrokerTransferPct")} commission; Brannans closes through Escrow.com. Saw.com coordinates payment and transfer itself or closes through Escrow.com or Escrow.domains, for ${fmt("sawBuyer")} plus a ${fmt("sawBuyerFee")} consultative fee, ${fmt("sawBuyerMin")} minimum.`,
      },
      {
        q: "What does Escrow.com charge on a $30,000 domain?",
        a: `${money2(escrowComFee(30000))}: ${fmt("escrowT2Pct")} with a ${fmt("escrowT2Min")} minimum on deals above ${fmt("escrowT1Max")} up to ${fmt("escrowT2Max")}. Below that the rate is ${fmt("escrowT1Pct")} with a ${fmt("escrowT1Min")} minimum, so a $2,000 deal costs ${money2(escrowComFee(2000))}. Buyer and seller choose who pays: either one, or half each.`,
      },
    ],
    related: ["how-do-i-buy-a-domain-that-is-already-registered", "domain-lease-to-own-and-payment-plans-compared", "which-marketplaces-sell-domain-names", "domain-payment-services-for-a-private-sale"],
    datePublished: SAW_COMPARE_CHECKED,
    dateModified: SAW_COMPARE_CHECKED,
  },
  {
    slug: "domain-lease-to-own-and-payment-plans-compared",
    question: "Which domain lease-to-own and payment plans are there, and who holds the domain?",
    metaTitle: "Domain Lease to Own and Payment Plans Compared",
    metaDescription:
      "Afternic and Escrow.com domain holding allow plans of up to 60 months. Terms, down payments, fees and who holds the domain until the last payment.",
    pillar: "buy",
    promptIds: [],
    checked: SAW_COMPARE_CHECKED,
    uses: ["afternicLtoMonths", "atomPlanMonths", "escrowHoldingMin", "sawPlanPct", "sawPlanMin", "sawPlanMinNote"],
    answer: `Checked ${COMPARE_DATE}: Afternic and Escrow.com's domain holding allow the longest plans, up to ${fmt("afternicLtoMonths")} months; Atom offers up to ${fmt("atomPlanMonths")} months or above. Escrow.com charges at least ${fmt("escrowHoldingMin")} a month plus its escrow fee. Saw.com's minimum seller plan commission is ${fmt("sawPlanPct")} plus transfer cost, or ${fmt("sawPlanMin")} plus transfer cost, on self brokerage; ${fmt("sawPlanMinNote")} on premium brokerage.`,
    tableHeading: "Lease-to-own and payment plans: term, down payment, fees, who holds the domain",
    tableCaption: `Checked ${COMPARE_DATE} (Saw.com: fee schedule read 9 December 2026). Rows sorted by the longest term each service states, in months (Escrow.com's five years = ${ESCROW_HOLDING_MONTHS}), longest first.`,
    rowHeader: "Service",
    rowOrder: "Sorted by the longest stated term in months, longest first.",
    columns: ["Term", "Down payment", "Fees", "Who holds the domain"],
    tableDerived: [ltoHoldingTotal, ESCROW_SORT_PRICE, LTO_EXAMPLE_MONTHS, CMP.atomBroker, CMP.saw, CMP.brannans, CMP.sedoBroker],
    rows: LTO_ROWS,
    notes: [
      `If you want to use the domain during the plan, Afternic lets the buyer use it while it stays locked, Atom lets the buyer update DNS after the first payment while the domain stays in an Atom-managed account, and Saw.com licenses the buyer to use it while it sits in a registrar account Saw.com controls.`,
      `If the seller is not on a marketplace, Escrow.com's domain holding service keeps the domain in Escrow.com's account while the buyer pays: ${fmt("escrowHoldingPct")} of the value or ${fmt("escrowHoldingMin")} minimum per month, plus the standard escrow fee. On ${money2(ESCROW_SORT_PRICE)} over ${LTO_EXAMPLE_MONTHS} months that is ${money2(ltoHoldingTotal)}.`,
      `If a payment fails at Atom, the buyer has ${fmt("atomPlanGraceDays")} days to fix it before the plan is cancelled and earlier payments are forfeited. On a Saw.com plan, a payment more than ${fmt("sawPlanDefaultDays")} calendar days late puts the buyer in default: the domain goes back to the seller and earlier payments are not refunded; the balance can be paid off early at any time.`,
      `If you would rather pay in full and need a broker to reach an owner whose name is not listed, the buyer-broker cost on a ${money2(ESCROW_SORT_PRICE)} deal is ${money2(CMP.atomBroker)} at Atom, ${money2(CMP.saw)} at Saw.com, ${money2(CMP.brannans)} at Brannans (with Escrow.com's fee) and ${money2(CMP.sedoBroker)} at Sedo.`,
    ],
    faqs: [
      {
        q: "Who owns the domain during a lease-to-own plan?",
        a: "The buyer pays first and owns it after the last payment. Afternic keeps the domain locked while the buyer uses it, Atom keeps it in an Atom-managed account under its sole custody, Escrow.com holds it in its own account, and Saw.com keeps it in a registrar account it controls on the seller's behalf; each transfers it after the final payment.",
      },
      {
        q: "What happens if I miss a payment on an Atom payment plan?",
        a: `Atom's buyer terms give you ${fmt("atomPlanGraceDays")} days to fix a failed payment; after that the plan is cancelled and earlier payments are forfeited. Payments are non-refundable, and you can pay off the balance early at any time with no early-payoff fee.`,
      },
      {
        q: "What does Escrow.com's domain holding cost?",
        a: `Lease with purchase costs ${fmt("escrowHoldingPct")} of the domain value or a ${fmt("escrowHoldingMin")} minimum per month, plus the standard escrow fee. On ${money2(ESCROW_SORT_PRICE)} over ${LTO_EXAMPLE_MONTHS} months that is ${money2(ltoHoldingTotal)} in all; each schedule change costs ${fmt("escrowHoldingChange")}.`,
      },
      {
        q: "Can I buy a domain on a monthly payment plan?",
        a: `Yes, if the seller's marketplace or an escrow service offers one. Afternic's Lease to Own splits the price over up to ${fmt("afternicLtoMonths")} months, Atom offers plans of up to ${fmt("atomPlanMonths")} months or above, and Escrow.com's domain holding works for a private deal; the domain transfers to you after the last payment.`,
      },
      {
        q: "Does Saw.com offer payment plans?",
        a: `Yes, through its Domain Management Service: the seller moves the domain to an account Saw.com controls within ten business days of the first payment, and the buyer can use it while paying. The minimum plan commission is ${fmt("sawPlanPct")} of the sale price plus transfer cost, or ${fmt("sawPlanMin")} plus that cost, on self brokerage, and ${fmt("sawPlanMinNote")} on premium brokerage.`,
      },
    ],
    related: ["domain-escrow-services-compared", "which-marketplaces-sell-domain-names", "how-do-i-buy-a-domain-that-is-already-registered", PLAN_COST_SLUG],
    datePublished: SAW_COMPARE_CHECKED,
    dateModified: SAW_COMPARE_CHECKED,
  },
  {
    slug: "is-a-domain-buyer-broker-worth-it",
    question: "Is a domain buyer broker worth it?",
    metaTitle: "Is a Domain Buyer Broker Worth It? Break-Even Math",
    metaDescription: `On a $10,000 domain a buyer broker must cut the price by ${pctTxt(bEven(BY_EVEN[0], KEY_PRICE).pct)} (${BROKER_NAME[BY_EVEN[0]]}) to ${pctTxt(bEven(BY_EVEN.at(-1)!, KEY_PRICE).pct)} (${BROKER_NAME[BY_EVEN.at(-1)!]}) to cover its fee. Six brokers at five prices.`,
    pillar: "buy",
    promptIds: [],
    checked: SAW_COMPARE_CHECKED,
    uses: [],
    derived: [KEY_PRICE, ...BY_EVEN.map((b) => bEven(b, KEY_PRICE).pct)],
    tableDerived: [...EVEN_NUMS, evenSettled, evenSettledFee, r2(evenSettled + evenSettledFee), ...AHEAD_NUMS],
    answer: `A buyer broker is worth it only if it cuts the price by more than its fee. Checked ${BROKER_DATE}, on a ${money2(KEY_PRICE)} asking price it must cut at least ${joinAnd(BY_EVEN.map((b) => `${pctTxt(bEven(b, KEY_PRICE).pct)} at ${BROKER_NAME[b]}`))} to come out ahead.`,
    tableHeading: `Buyer broker fees and break-even discounts on a ${money2(KEY_PRICE)} asking price`,
    tableCaption: `Fees from each broker's own page, checked ${BROKER_DATE} (Saw.com: fee schedule read 9 December 2026; Dynadot and MediaOptions: read 11 December 2026). Sorted by the break-even discount on ${money2(KEY_PRICE)}, smallest first.`,
    rowHeader: "Broker",
    rowOrder: `Sorted by the break-even discount on a ${money2(KEY_PRICE)} asking price, smallest first.`,
    columns: ["Buyer fee, as the broker publishes it", `Fee on ${money2(KEY_PRICE)}`, `Break-even discount on ${money2(KEY_PRICE)}`],
    rows: WORTH_ROWS,
    extraTables: WORTH_TABLES,
    notes: [
      `How to read it: on a ${money2(KEY_PRICE)} asking price, ${BROKER_NAME[evenExample]} has to settle at ${money2(evenSettled)} or less, because ${money2(evenSettled)} plus its ${money2(evenSettledFee)} fee on that price comes to ${money2(r2(evenSettled + evenSettledFee))}. Settle lower and the buyer comes out ahead; settle higher and paying the asking price directly would have cost less.`,
      `Minimums weigh most on cheaper names: MediaOptions' ${fmt("moBrokerMin")} minimum is the whole price at ${money2(BROKER_PRICES[0])} and needs a ${pctTxt(bEven("mediaOptions", BROKER_PRICES[1]).pct)} discount at ${money2(BROKER_PRICES[1])}, and Saw.com's ${fmt("sawBuyerMin")} minimum plus its ${fmt("sawBuyerFee")} fee puts its break-even at ${pctTxt(bEven("saw", BROKER_PRICES[0]).pct)} on ${money2(BROKER_PRICES[0])}.`,
      "These are thresholds: each figure is the discount a broker's fee requires before the buyer comes out ahead of paying the asking price.",
      `The break-even math covers price only. A broker's value also includes the time and negotiation it handles: Saw.com assigns a dedicated broker who manages communications, offer strategy, counteroffers and commercial terms; for buyers its FAQ says ${lcFirst(T.sawBuyerManage.value.replace(/^Saw\.com manages/, "it manages"))}; and describing its brokers' representation of sellers, the same FAQ says ${T.sawRepresentation.value}.`,
      "A broker also keeps your name out of the approach, which a price table cannot show: Saw.com's brokers contact the owner as Saw.com representing a client, Sedo says you remain anonymous throughout negotiations, and Dynadot keeps your identity anonymous unless you choose otherwise.",
    ],
    noteSources: ["sawBuyDomain", "sedoBrokerService", "sawFaq"],
    faqs: [
      SAW_FEE_FAQ,
      {
        q: "How much does a buyer's broker cost on a $10,000 domain?",
        a: `${joinAnd(feeAtKey.map((x) => `${money2(x.fee)} at ${BROKER_NAME[x.b]}`))}, each from the broker's published formula. The buyer pays this on top of the agreed price, and escrow can add more.`,
      },
      {
        q: "Is a broker worth it on a cheap domain?",
        a: `Minimums make small deals expensive. On a ${money2(BROKER_PRICES[0])} asking price the break-even discount is ${pctTxt(bEven("saw", BROKER_PRICES[0]).pct)} at Saw.com and ${pctTxt(bEven("sedo", BROKER_PRICES[0]).pct)} at Sedo, and MediaOptions' ${fmt("moBrokerMin")} minimum equals the whole price. Dynadot (${pctTxt(bEven("dynadot", BROKER_PRICES[0]).pct)}) and Atom (${pctTxt(bEven("atom", BROKER_PRICES[0]).pct)}) need the smallest discounts there; ${SAW_COVERS_SHORT}.`,
      },
      {
        q: "Do domain brokers save buyers money?",
        a: "A broker saves the buyer money when it settles the price further below the asking price than the break-even discount in the tables above. Saw.com says contacting the owner without the buyer's name reduces the risk of price inflation based on the buyer's identity.",
      },
      {
        q: "What is a break-even discount?",
        a: `The cut below the asking price at which the settled price plus the broker's fee equals the asking price. On ${money2(KEY_PRICE)}, ${BROKER_NAME[evenExample]} must settle at ${money2(evenSettled)} or less, a ${pctTxt(bEven(evenExample, KEY_PRICE).pct)} discount. Any deeper cut leaves the buyer ahead of paying the asking price.`,
      },
    ],
    ahead: { heading: AHEAD_HEADING, items: [...AHEAD_FEES, AHEAD_PRIVATE, AHEAD_ESCROW] },
    paysFor: PAYS,
    related: otherBrokerAnswers("is-a-domain-buyer-broker-worth-it"),
    datePublished: BROKER_GAPS_CHECKED,
    dateModified: BROKER_GAPS_CHECKED,
  },
  {
    slug: "cost-to-buy-a-domain-someone-already-owns",
    question: "What does it cost to buy a domain someone already owns?",
    metaTitle: "Cost to Buy a Domain Someone Owns: Fees Added Up",
    metaDescription: `A $10,000 domain costs ${money2(COST.noBroker)} through Escrow.com without a broker and up to ${money2(COST.max.total)} with one. Broker fees plus escrow at five price points.`,
    pillar: "buy",
    promptIds: [],
    checked: SAW_COMPARE_CHECKED,
    uses: [],
    derived: [KEY_PRICE, COST.minFee.fee, COST.maxFee.fee, COST.saw, COST.escrow, COST.noBroker, COST.max.total],
    tableDerived: [...COST_NUMS, ...SAW_NUMS, BIG, ...AHEAD_NUMS],
    answer: `You pay the price, the buyer broker's fee and any escrow fee. Checked ${BROKER_DATE}, on a ${money2(KEY_PRICE)} domain the broker fee runs from ${money2(COST.minFee.fee)} at ${BROKER_NAME[COST.minFee.b]} to ${money2(COST.maxFee.fee)} at ${BROKER_NAME[COST.maxFee.b]} (Saw.com ${money2(COST.saw)}), and Escrow.com adds ${money2(COST.escrow)} if the buyer pays it all, so totals run from ${money2(COST.noBroker)} without a broker to ${money2(COST.max.total)}.`,
    tableHeading: `What a ${money2(KEY_PRICE)} domain costs, by route`,
    tableCaption: `Price + broker fee + the escrow or closing fee each route states, checked ${BROKER_DATE} (Saw.com: fee schedule read 9 December 2026; Dynadot and MediaOptions: read 11 December 2026). The buyer pays the whole Escrow.com fee here; Escrow.com lets the two sides split it.`,
    rowHeader: "Route",
    columns: ["Broker fee", "Escrow or closing", `Total on ${money2(KEY_PRICE)}`],
    rows: COST_ROWS,
    extraTables: COST_TABLES,
    notes: [
      SAW_SENTENCE,
      `Escrow.com's standard fee is ${fmt("escrowT1Pct")} (minimum ${fmt("escrowT1Min")}) up to ${fmt("escrowT1Max")} and ${fmt("escrowT2Pct")} (minimum ${fmt("escrowT2Min")}) up to ${fmt("escrowT2Max")}; ${T.escrowWhoPays.value.charAt(0).toLowerCase()}${T.escrowWhoPays.value.slice(1)}. Atom handles escrow itself and Sedo includes its Transfer Service, so their totals add nothing for escrow.`,
      `Which Saw.com row applies: Saw.com takes the payment itself or closes through Escrow.com or Escrow.domains, and may refer deals above ${fmt("escrowT1Max")} to third-party escrow.`,
    ],
    noteSources: ["sawBuyDomain"],
    faqs: [
      {
        q: "Who pays the escrow fee when buying a domain?",
        a: `The buyer and seller agree: Escrow.com lets the buyer pay all, the seller pay all, or each pay half. Its fee is ${fmt("escrowT1Pct")} (minimum ${fmt("escrowT1Min")}) up to ${fmt("escrowT1Max")} and ${fmt("escrowT2Pct")} (minimum ${fmt("escrowT2Min")}) up to ${fmt("escrowT2Max")}, so ${money2(COST.escrow)} on a ${money2(KEY_PRICE)} domain.`,
      },
      {
        q: "Is Saw.com cheaper than Sedo for buying a domain?",
        a: `Above ${money2(SAW_VS.sedo)}, yes: Saw.com charges ${fmt("sawBuyer")} plus a ${fmt("sawBuyerFee")} consultative fee (${fmt("sawBuyerMin")} minimum), Sedo ${fmt("sedoBuyerBrokerPct")} plus a ${fmt("sedoBuyerBrokerFee")} fee. Below that price Saw.com's minimum makes it the dearer of the two. Atom and Dynadot charge less than both at every price; ${SAW_COVERS_SHORT}.`,
      },
      {
        q: "What does a $50,000 domain cost through a broker?",
        a: `With Escrow.com's ${money2(escrowComFee(BIG))} fee where the route uses it: ${joinAnd(
          ["Atom", "MediaOptions", "Saw.com (through Escrow.com)", "Brannans", "Sedo"].map((n) => `${money2(routeTotal(at50(n), BIG))} through ${n.replace(" (through Escrow.com)", " with Escrow.com")}`),
        )}. Dynadot's fee is ${money2(bFee("dynadot", BIG))} before any closing fee.`,
      },
      {
        q: "Does the broker fee include escrow?",
        a: "At some brokers. Atom says it handles negotiation, escrow, payment and transfer, and Sedo's Transfer Service is included at no charge. Brannans' buyer pays Escrow.com's fees on top, MediaOptions closes through a partner such as Escrow.com, and Saw.com takes payment itself or closes through Escrow.com or Escrow.domains.",
      },
    ],
    ahead: { heading: AHEAD_HEADING, items: [...AHEAD_FEES, AHEAD_PRIVATE, AHEAD_ESCROW] },
    paysFor: PAYS,
    related: otherBrokerAnswers("cost-to-buy-a-domain-someone-already-owns"),
    datePublished: BROKER_GAPS_CHECKED,
    dateModified: BROKER_GAPS_CHECKED,
  },
  {
    slug: "how-brokers-verify-domain-ownership",
    question: "How does a domain broker check that the seller owns the domain?",
    metaTitle: "How Brokers Check a Seller Owns the Domain",
    metaDescription: `Seven ownership checks from ICANN, Escrow.com and Saw.com: the RDAP record, redacted registrant data, a DNS TXT record, the AuthInfo code and escrow.`,
    pillar: "buy",
    promptIds: [],
    checked: BROKER_GAPS_CHECKED,
    uses: ["icannWhoisDay", "icannWhoisYear"],
    tableDerived: AHEAD_NUMS,
    answer: `Ownership is checked in layers, from the public record to proof of control. Checked ${VERIFY_DATE}: the RDAP record, which registrars must provide (WHOIS has not been required since ${fmt("icannWhoisDay")} January ${N.icannWhoisYear.n}, except for .com, .name and .post), shows the registrar, dates and status but may redact the registrant; only the registered holder gets the AuthInfo code.`,
    tableHeading: "Ownership checks, in the order a purchase runs",
    tableCaption: `Each check from ICANN's policies (read ${VERIFY_DATE}), Escrow.com's domain FAQ (read ${VERIFY_DATE}) and Saw.com's own pages (site source, 12 December 2026). Sorted by step, in the order a purchase runs.`,
    rowHeader: "Check",
    rowOrder: "Sorted by step, in the order a purchase runs.",
    columns: ["What it shows", "When"],
    rows: VERIFY_ROWS,
    steps: {
      heading: "Checklist",
      items: [
        "Read the registration record (RDAP). ICANN requires it to show the registrar, the creation and expiry dates and the status codes; a clientTransferProhibited status makes the registry reject transfers until the registrar removes it.",
        "Expect the owner's name to be hidden. Where redaction applies, the registrant's name, street, postal code and phone are left out and marked as redacted, so the broker researches the owner; Saw.com says it can do this without disclosing the buyer's identity.",
        "Get the seller's word in writing. Saw.com's terms make a listing seller warrant that it is the registrant or the registrant's authorized representative, with sole authority to transfer the name.",
        "Ask for proof of control. For a listing, Saw.com's terms have the seller point the name to Saw.com within five business days, by a link, Saw.com's nameservers or a unique TXT record in the domain's DNS.",
        "Run your own checks before the transfer. Escrow.com recommends confirming that the seller owns the domain and running lien and trademark searches, and leaves both to the buyer.",
        "Close so the money waits for the domain. Escrow.com releases the payment once the transfer is verified or the inspection period ends, and the buyer first checks that the registrant data shows them as the owner. Only the registered name holder receives the AuthInfo code.",
      ],
    },
    notes: [
      `At transfer time the AuthInfo code goes from the registrar to the registered name holder: ICANN's Transfer Policy has the registrar provide it within ${fmt("icannAuthInfoDays")} calendar days of the holder's request where there is no self-service.`,
      "Escrow.com's domain FAQ puts the ownership check on the buyer, before the transfer, and the registrant check after it, before the payment is released.",
    ],
    faqs: [
      {
        q: "Can a broker see who owns a domain?",
        a: "Often not from the public record. ICANN's Registration Data Policy has the registrant's name, street, postal code and phone left out and marked as redacted where redaction applies, while the registrar, dates and status stay visible. Saw.com says its brokers research ownership and contact the owner as Saw.com representing a client.",
      },
      {
        q: "Does escrow check that the seller owns the domain?",
        a: "Escrow.com recommends that the buyer confirm the seller owns the domain and run lien and trademark searches before the transfer, and says these are services it leaves to the buyer, though some registrars offer them. After the transfer, the buyer checks the registrant data before releasing payment.",
      },
      {
        q: "How does a seller prove they control a domain?",
        a: "By making a change only the controller can make. Saw.com's terms have a listing seller point the name to Saw.com within five business days, through a link, Saw.com's nameservers or a unique TXT record in the domain's DNS. At transfer, only the registered name holder receives the AuthInfo code.",
      },
      {
        q: "When did RDAP replace WHOIS?",
        a: `ICANN says all gTLD registries and registrars must provide RDAP, and that as of ${fmt("icannWhoisDay")} January ${N.icannWhoisYear.n} they are no longer required to provide WHOIS, except for .com, .name and .post. RDAP shows the registrar, the creation and expiry dates and the status codes.`,
      },
    ],
    ahead: { heading: AHEAD_HEADING, items: [...AHEAD_FEES, AHEAD_PRIVATE, AHEAD_LISTING, AHEAD_HELD] },
    paysFor: PAYS,
    related: otherBrokerAnswers("how-brokers-verify-domain-ownership"),
    datePublished: BROKER_GAPS_CHECKED,
    dateModified: BROKER_GAPS_CHECKED,
  },
  {
    slug: "domain-buyer-broker-agreement-terms",
    question: "What's in a domain buyer-broker agreement?",
    metaTitle: "Domain Buyer-Broker Agreements: Fees and Terms",
    metaDescription: `Commission, upfront fee, refund and term at six buyer brokers: Sedo's $99 and Dynadot's $19.99 fees are non-refundable; Saw.com's term runs 120 days.`,
    pillar: "buy",
    promptIds: [],
    checked: SAW_COMPARE_CHECKED,
    uses: ["sedoBuyerBrokerFee", "dynadotBrokerFee", "sawBuyerTermDays"],
    answer: `It sets the commission, any upfront fee, how long the broker acts for you and when the fee is owed. Checked ${BROKER_DATE}: Sedo's ${fmt("sedoBuyerBrokerFee")} and Dynadot's ${fmt("dynadotBrokerFee")} upfront fees are non-refundable; Saw.com's terms run ${fmt("sawBuyerTermDays")} days, then month to month, and its commission stays owed for six months after its last contact for you.`,
    tableHeading: "Buyer-broker terms, in each broker's own words",
    tableCaption: `Checked ${BROKER_DATE} (Saw.com: fee schedule read 9 December 2026 and terms from its site source, 12 December 2026; Dynadot, MediaOptions and Sedo's broker page: read 11 December 2026). Alphabetical.`,
    rowHeader: "Broker",
    columns: ["Commission and when it is owed", "Upfront fee and refund", "Term and other terms"],
    tableDerived: [KEY_PRICE, bFee("saw", KEY_PRICE), ...AHEAD_NUMS],
    rows: TERMS_ROWS,
    notes: [
      "What to compare before signing: when the commission becomes owed (on a successful sale at Dynadot, MediaOptions and Sedo; at Saw.com, once a seller agrees at a price you authorized), whether the upfront fee comes back if no deal closes (Sedo's and Dynadot's do not), and how long the broker can still claim a commission after the work ends (six months at Saw.com).",
      `Exclusive terms appear on the seller side: Sedo's seller brokerage uses an exclusive agreement of at least ${fmt("sedoSellerExclusiveMonths")} months.`,
      `Upfront fees: none at MediaOptions, ${fmt("dynadotBrokerFee")} at Dynadot and at Saw.com (its consultative fee), ${fmt("atomBrokerFee")} at Atom, ${fmt("brannansDeposit")} at Brannans and ${fmt("sedoBuyerBrokerFee")} at Sedo.`,
    ],
    noteSources: ["sedoBrokerTerms", "sawBuyDomain", "sawFaq"],
    faqs: [
      {
        q: "Is a domain broker's upfront fee refundable?",
        a: `Sedo's ${fmt("sedoBuyerBrokerFee")} service fee and Dynadot's ${fmt("dynadotBrokerFee")} brokerage fee are non-refundable, Sedo's even if no deal is reached. MediaOptions charges no upfront costs. Atom charges a ${fmt("atomBrokerFee")} start fee and says nothing more is owed if it does not land the domain; Brannans takes a ${fmt("brannansDeposit")} deposit.`,
      },
      {
        q: "How long does a buyer-broker agreement last?",
        a: `Saw.com's buyer broker service runs ${fmt("sawBuyerTermDays")} days or until you have the domain, then renews month to month; you can stop after the ${fmt("sawBuyerTermDays")} days or in any holdover month. Others give typical lengths: two to eight weeks at Atom, two to six at Brannans, 2-8 weeks possible at MediaOptions.`,
      },
      {
        q: "Do I owe the broker's commission if I walk away?",
        a: `At Saw.com, yes, if a seller agrees at a price you authorized: the commission is owed whether or not you go ahead, and stays owed for six months after Saw.com's last communication for you. Sedo charges its ${fmt("sedoBuyerBrokerPct")} only on a successful brokerage; Dynadot's ${fmt("dynadotBrokerPct")} applies to a successful sale.`,
      },
      {
        q: "What does Saw.com's buyer brokerage cost?",
        a: `${fmt("sawBuyer")} of the price plus a ${fmt("sawBuyerFee")} consultative fee, or ${fmt("sawBuyerMin")} plus that fee if higher, from its fee schedule: ${money2(bFee("saw", KEY_PRICE))} on ${money2(KEY_PRICE)}. Its terms add that you approve any final purchase agreement and that it tells you if it already represents the owner.`,
      },
    ],
    ahead: { heading: AHEAD_HEADING, items: [...AHEAD_FEES, AHEAD_PRIVATE, AHEAD_ESCROW, AHEAD_TERM, AHEAD_APPROVE] },
    paysFor: PAYS,
    related: otherBrokerAnswers("domain-buyer-broker-agreement-terms"),
    datePublished: BROKER_GAPS_CHECKED,
    dateModified: BROKER_GAPS_CHECKED,
  },
  {
    slug: H2H_SLUG.sedo,
    question: "Saw.com vs Sedo: buyer broker fees compared",
    metaTitle: "Saw.com vs Sedo: Buyer Broker Fees Compared",
    metaDescription: `Saw.com's buyer fee is lower than Sedo's above ${money2(SAW_VS.sedo)}: ${money2(H2H_SEDO.key.diff)} less on a ${money2(KEY_PRICE)} domain. Fees at six prices, escrow, privacy and terms side by side.`,
    pillar: "buy",
    promptIds: [],
    checked: SAW_COMPARE_CHECKED,
    uses: ["sawBuyerMin"],
    derived: [KEY_PRICE, H2H_SEDO.key.diff, H2H_SEDO.key.saw, H2H_SEDO.key.fee, SAW_VS.sedo],
    tableDerived: H2H_SEDO.nums,
    answer: `On a ${money2(KEY_PRICE)} domain Saw.com's buyer fee is ${money2(H2H_SEDO.key.diff)} less than Sedo's: ${money2(H2H_SEDO.key.saw)} against ${money2(H2H_SEDO.key.fee)}, checked ${BROKER_DATE}. From the two published formulas, Saw.com's fee is lower at every price above ${money2(SAW_VS.sedo)}; below that, Saw.com's ${fmt("sawBuyerMin")} minimum makes Sedo's the lower fee.`,
    scoreboard: H2H_SEDO.scoreboard,
    tableHeading: "Saw.com and Sedo buyer fees at six prices",
    tableCaption: h2hCaption("sedo"),
    rowHeader: "Domain price",
    rowOrder: "Sorted by domain price, lowest first.",
    columns: H2H_COLUMNS("sedo"),
    rows: H2H_SEDO.evidence,
    extraTables: [beyondTable("sedo")],
    notes: [READ_NOTE, H2H_SEDO.atomNote],
    noteSources: [...H2H_NOTE_SRC, "sedoBrokerService", "sedoBrokerTransfer", "sedoPriceList"],
    faqs: [
      SAW_FEE_FAQ,
      {
        q: "Is Saw.com cheaper than Sedo for buying a domain?",
        a: `Yes, above ${money2(SAW_VS.sedo)}. Saw.com charges ${fmt("sawBuyer")} plus a ${fmt("sawBuyerFee")} consultative fee (${fmt("sawBuyerMin")} minimum) and Sedo ${fmt("sedoBuyerBrokerPct")} plus a ${fmt("sedoBuyerBrokerFee")} service fee, so from that price up Saw.com's fee is lower: ${money2(H2H_SEDO.key.diff)} less on ${money2(KEY_PRICE)} and ${money2(H2H_SEDO.at$(100000).diff)} less on ${money2(100000)}. Below ${money2(SAW_VS.sedo)}, Sedo's fee is lower.`,
      },
      {
        q: "How much less is Saw.com's fee than Sedo's on a $50,000 domain?",
        a: `${money2(H2H_SEDO.at$(BIG).diff)}: Saw.com's buyer fee is ${money2(H2H_SEDO.at$(BIG).saw)} and Sedo's ${money2(H2H_SEDO.at$(BIG).fee)}, each from the broker's published formula. The gap grows with the price because Saw.com's rate is ${fmt("sawBuyer")} and Sedo's ${fmt("sedoBuyerBrokerPct")}, on top of their fixed fees.`,
      },
      {
        q: "Do Saw.com and Sedo keep the buyer's name private?",
        a: "Both say so. Saw.com's brokers contact the owner as Saw.com representing a client, and Saw.com says it can research ownership and begin outreach without disclosing your identity. Sedo says you remain anonymous throughout negotiations.",
      },
      {
        q: "Which charges less upfront, Saw.com or Sedo?",
        a: `Saw.com. Its upfront charge is a ${fmt("sawBuyerFee")} consultative fee, which its terms describe as an initial payment to review the name, research its availability and agree a budget. Sedo charges ${fmt("sedoBuyerBrokerFee")} once it accepts the request, non-refundable even if no deal is reached.`,
      },
    ],
    paysFor: PAYS,
    related: h2hRelated(H2H_SLUG.sedo),
    datePublished: BROKER_GAPS_CHECKED,
    dateModified: BROKER_GAPS_CHECKED,
  },
  {
    slug: H2H_SLUG.brannans,
    question: "Saw.com vs Brannans: buyer broker fees compared",
    metaTitle: "Saw.com vs Brannans: Buyer Broker Fees Compared",
    metaDescription: `Saw.com's buyer fee is lower than Brannans' above ${money2(SAW_VS.brannans)} and ${money2(BRANNANS_GAP)} less from ${money2(SAW_CEILING)} up. Fees at six prices, plus escrow, privacy and terms compared.`,
    pillar: "buy",
    promptIds: [],
    checked: SAW_COMPARE_CHECKED,
    uses: [],
    derived: [KEY_PRICE, H2H_BRANNANS.key.diff, H2H_BRANNANS.key.saw, H2H_BRANNANS.key.fee, SAW_VS.brannans, SAW_CEILING],
    tableDerived: H2H_BRANNANS.nums,
    answer: `On a ${money2(KEY_PRICE)} domain Saw.com's buyer fee is ${money2(H2H_BRANNANS.key.diff)} less than Brannans': ${money2(H2H_BRANNANS.key.saw)} against ${money2(H2H_BRANNANS.key.fee)}, checked ${BROKER_DATE}. From the two published formulas, Saw.com's fee is lower at every price above ${money2(SAW_VS.brannans)} and stays ${money2(BRANNANS_GAP)} lower from ${money2(SAW_CEILING)} up; below ${money2(SAW_VS.brannans)}, Brannans' is the lower fee.`,
    scoreboard: H2H_BRANNANS.scoreboard,
    tableHeading: "Saw.com and Brannans buyer fees at six prices",
    tableCaption: h2hCaption("brannans"),
    rowHeader: "Domain price",
    rowOrder: "Sorted by domain price, lowest first.",
    columns: H2H_COLUMNS("brannans"),
    rows: H2H_BRANNANS.evidence,
    extraTables: [beyondTable("brannans")],
    notes: [READ_NOTE, H2H_BRANNANS.atomNote],
    noteSources: H2H_NOTE_SRC,
    faqs: [
      {
        q: "Is Saw.com cheaper than Brannans for buying a domain?",
        a: `Yes, above ${money2(SAW_VS.brannans)}. Saw.com charges ${fmt("sawBuyer")} plus a ${fmt("sawBuyerFee")} consultative fee (${fmt("sawBuyerMin")} minimum), Brannans ${fmt("brannansPct")} plus a ${fmt("brannansDeposit")} deposit. From ${money2(SAW_CEILING)} up Saw.com's fee is ${money2(BRANNANS_GAP)} lower at every price; below ${money2(SAW_VS.brannans)}, Saw.com's minimum makes Brannans' fee the lower one.`,
      },
      {
        q: "How do Saw.com and Brannans handle escrow?",
        a: "Saw.com takes the payment itself and tells the owner the funds are secured, or closes through Escrow.com or Escrow.domains. Brannans closes through Escrow.com, and its buyer pays Escrow.com's fees on top of the price and commission.",
      },
      {
        q: "Do Saw.com and Brannans keep the buyer's name private?",
        a: "Both say so. Saw.com's brokers contact the owner as Saw.com representing a client, and Saw.com says it can begin outreach without disclosing your identity. Brannans says it finds the owner and makes contact anonymously.",
      },
      {
        q: "How long does each broker take?",
        a: `Saw.com says straightforward deals can complete in a few days and most professional acquisitions take about one to four weeks; its buyer terms run ${fmt("sawBuyerTermDays")} days, then month to month. Brannans says the process typically takes two to six weeks from first contact to closing.`,
      },
    ],
    paysFor: PAYS,
    related: h2hRelated(H2H_SLUG.brannans),
    datePublished: BROKER_GAPS_CHECKED,
    dateModified: BROKER_GAPS_CHECKED,
  },
  {
    slug: H2H_SLUG.mediaOptions,
    question: "Saw.com vs MediaOptions: buyer broker fees compared",
    metaTitle: "Saw.com vs MediaOptions: Buyer Broker Fees",
    metaDescription: `Saw.com's buyer fee is lower than MediaOptions' below ${money2(SAW_VS.mo)}: ${money2(H2H_MO.key.diff)} less on a ${money2(KEY_PRICE)} domain. Fees at six prices, plus escrow and terms side by side.`,
    pillar: "buy",
    promptIds: [],
    checked: SAW_COMPARE_CHECKED,
    uses: ["moBrokerMin", "moBrokerPct"],
    derived: [KEY_PRICE, H2H_MO.key.diff, H2H_MO.key.saw, SAW_VS.mo],
    tableDerived: H2H_MO.nums,
    answer: `On a ${money2(KEY_PRICE)} domain Saw.com's buyer fee is ${money2(H2H_MO.key.diff)} less than MediaOptions': ${money2(H2H_MO.key.saw)} against MediaOptions' ${fmt("moBrokerMin")} minimum, checked ${BROKER_DATE}. From the two published formulas, Saw.com's fee is lower at every price below ${money2(SAW_VS.mo)}; above that, MediaOptions' typical ${fmt("moBrokerPct")} is the lower fee.`,
    scoreboard: H2H_MO.scoreboard,
    tableHeading: "Saw.com and MediaOptions buyer fees at six prices",
    tableCaption: h2hCaption("mediaOptions"),
    rowHeader: "Domain price",
    rowOrder: "Sorted by domain price, lowest first.",
    columns: H2H_COLUMNS("mediaOptions"),
    rows: H2H_MO.evidence,
    extraTables: [beyondTable("mediaOptions")],
    notes: [READ_NOTE, H2H_MO.atomNote],
    noteSources: H2H_NOTE_SRC,
    faqs: [
      {
        q: "Is Saw.com cheaper than MediaOptions for buying a domain?",
        a: `Below ${money2(SAW_VS.mo)}, yes. MediaOptions typically charges ${fmt("moBrokerPct")} with a ${fmt("moBrokerMin")} minimum; Saw.com charges ${fmt("sawBuyer")} plus a ${fmt("sawBuyerFee")} consultative fee, ${fmt("sawBuyerMin")} minimum. That puts Saw.com's fee ${money2(H2H_MO.at$(BROKER_PRICES[0]).diff)} lower on ${money2(BROKER_PRICES[0])} and ${money2(H2H_MO.key.diff)} lower on ${money2(KEY_PRICE)}; above ${money2(SAW_VS.mo)}, MediaOptions' fee is lower.`,
      },
      {
        q: "Which costs less on a $50,000 domain, Saw.com or MediaOptions?",
        a: `MediaOptions: ${money2(H2H_MO.at$(BIG).fee)} at its typical ${fmt("moBrokerPct")}, against Saw.com's ${money2(H2H_MO.at$(BIG).saw)}, a ${money2(H2H_MO.at$(BIG).diff)} difference. Above ${money2(SAW_VS.mo)} its lower rate outweighs its minimum. MediaOptions also says fees may vary and that it tailors its commission to each client.`,
      },
      {
        q: "Does MediaOptions or Saw.com charge anything upfront?",
        a: `MediaOptions says there are no upfront costs and you pay only if the acquisition succeeds. Saw.com charges a ${fmt("sawBuyerFee")} consultative fee upfront, which its terms describe as an initial payment to review the name, research its availability and agree a budget.`,
      },
      {
        q: "How do Saw.com and MediaOptions close the deal?",
        a: "Saw.com takes the payment itself and tells the owner the funds are secured, or closes through Escrow.com or Escrow.domains. MediaOptions starts an escrow transaction through a partner such as Escrow.com once both sides sign, and offers its broker sales contracts free.",
      },
    ],
    paysFor: PAYS,
    related: h2hRelated(H2H_SLUG.mediaOptions),
    datePublished: BROKER_GAPS_CHECKED,
    dateModified: BROKER_GAPS_CHECKED,
  },
  {
    slug: H2H_SLUG.godaddy,
    question: "Saw.com vs GoDaddy: buyer broker fees compared",
    metaTitle: "Saw.com vs GoDaddy: Domain Broker Fees Compared",
    metaDescription: `Saw.com's buyer fee is lower than GoDaddy's Domain Broker Service above ${money2(SAW_VS.godaddy)}: ${money2(H2H_GODADDY.key.diff)} less on a ${money2(KEY_PRICE)} domain. Fees at six prices, escrow and terms.`,
    pillar: "buy",
    promptIds: [],
    checked: RENDERED_CHECKED,
    uses: ["sawBuyerMin"],
    derived: [KEY_PRICE, H2H_GODADDY.key.diff, H2H_GODADDY.key.saw, H2H_GODADDY.key.fee, SAW_VS.godaddy],
    tableDerived: [...H2H_GODADDY.nums, BIG],
    answer: `On a ${money2(KEY_PRICE)} domain Saw.com's buyer fee is ${money2(H2H_GODADDY.key.diff)} less than GoDaddy's Domain Broker Service: ${money2(H2H_GODADDY.key.saw)} against ${money2(H2H_GODADDY.key.fee)}, checked ${fmtDate(RENDERED_CHECKED)}. From the two published formulas, Saw.com's fee is lower at every price above ${money2(SAW_VS.godaddy)}; below that, Saw.com's ${fmt("sawBuyerMin")} minimum makes GoDaddy's the lower fee.`,
    scoreboard: H2H_GODADDY.scoreboard,
    tableHeading: "Saw.com and GoDaddy buyer fees at six prices",
    tableCaption: h2hCaption("godaddy"),
    rowHeader: "Domain price",
    rowOrder: "Sorted by domain price, lowest first.",
    columns: H2H_COLUMNS("godaddy"),
    rows: H2H_GODADDY.evidence,
    extraTables: [beyondTable("godaddy")],
    notes: [
      READ_NOTE,
      `The gap grows with the price: Saw.com's rate is ${fmt("sawBuyer")} and GoDaddy's ${fmt("godaddyBrokerPct")}, on top of a ${fmt("sawBuyerFee")} and a ${fmt("godaddyBrokerFee")} fixed fee, so Saw.com's fee is ${money2(H2H_GODADDY.at$(BIG).diff)} lower on ${money2(BIG)} and ${money2(H2H_GODADDY.at$(100000).diff)} lower on ${money2(100000)}.`,
      H2H_GODADDY.atomNote,
    ],
    noteSources: [...H2H_NOTE_SRC, "godaddyBrokerAgreement"],
    faqs: [
      {
        q: "Is Saw.com cheaper than GoDaddy's domain broker service?",
        a: `Yes, above ${money2(SAW_VS.godaddy)}. Saw.com charges ${fmt("sawBuyer")} plus a ${fmt("sawBuyerFee")} consultative fee (${fmt("sawBuyerMin")} minimum) and GoDaddy ${fmt("godaddyBrokerFee")} per domain plus ${fmt("godaddyBrokerPct")} commission, so from that price up Saw.com's fee is lower: ${money2(H2H_GODADDY.key.diff)} less on ${money2(KEY_PRICE)} and ${money2(H2H_GODADDY.at$(100000).diff)} less on ${money2(100000)}. Below ${money2(SAW_VS.godaddy)}, GoDaddy's fee is lower.`,
      },
      SAW_FEE_FAQ,
      {
        q: "Does GoDaddy guarantee it will get the domain?",
        a: `No. GoDaddy says it cannot guarantee the acquisition, but a personal broker dedicates up to ${fmt("godaddyMediateDays")} days to mediate a sale with the owner. If the owner declines or the ${fmt("godaddyMediateDays")} days pass, the claim closes and GoDaddy keeps its non-refundable ${fmt("godaddyBrokerFee")} fee. Saw.com's buyer terms run ${fmt("sawBuyerTermDays")} days, then month to month.`,
      },
      {
        q: "Do Saw.com and GoDaddy keep the buyer's name private?",
        a: "Both say so. Saw.com's brokers contact the owner as Saw.com representing a client, and Saw.com says it can research ownership and begin outreach without disclosing your identity. GoDaddy says it keeps your identity anonymous so your plans are not revealed.",
      },
      {
        q: "Which charges less upfront, Saw.com or GoDaddy?",
        a: `Saw.com. Its upfront charge is a ${fmt("sawBuyerFee")} consultative fee, which its terms describe as an initial payment to review the name, research its availability and agree a budget. GoDaddy charges ${fmt("godaddyBrokerFee")} per domain, non-refundable and non-transferable, and keeps it if the domain is not acquired.`,
      },
    ],
    paysFor: PAYS,
    related: h2hRelated(H2H_SLUG.godaddy),
    datePublished: RENDERED_CHECKED,
    dateModified: RENDERED_CHECKED,
  },
  {
    slug: FEES_COMPARED_SLUG,
    question: "How do domain broker and marketplace fees compare?",
    metaTitle: "Domain Broker and Marketplace Fees Compared",
    metaDescription: `On a ${money2(CMP_KEY)} domain buyer broker fees run from ${money2(FEE_X.buyMin.fee(CMP_KEY))} (${FEE_X.buyMin.label}) to ${money2(FEE_X.buyMax.fee(CMP_KEY))} (${FEE_X.buyMax.label}); sellers keep ${money2(kept(FEE_X.sellLeast, CMP_KEY))} to ${money2(kept(FEE_X.sellMost, CMP_KEY))}. Nine companies compared.`,
    pillar: "buy",
    promptIds: [],
    checked: RENDERED_CHECKED,
    uses: [],
    derived: [CMP_KEY, FEE_X.buyMin.fee(CMP_KEY), FEE_X.buyMax.fee(CMP_KEY), SAW_BUY_LINE.fee(CMP_KEY), kept(FEE_X.sellMost, CMP_KEY), kept(FEE_X.sellLeast, CMP_KEY), kept(SAW_SELF_LINE, CMP_KEY)],
    tableDerived: CMP_NUMS,
    answer: `Buyers pay brokers on top of the price; sellers pay out of it. Checked ${fmtDate(RENDERED_CHECKED)}, on a ${money2(CMP_KEY)} domain the buyer's broker fee runs from ${money2(FEE_X.buyMin.fee(CMP_KEY))} at ${FEE_X.buyMin.label} to ${money2(FEE_X.buyMax.fee(CMP_KEY))} at ${FEE_X.buyMax.label} (Saw.com ${money2(SAW_BUY_LINE.fee(CMP_KEY))}), and the seller keeps from ${money2(kept(FEE_X.sellMost, CMP_KEY))} with ${FEE_X.sellMost.label} to ${money2(kept(FEE_X.sellLeast, CMP_KEY))} at ${FEE_X.sellLeast.label} (Saw.com Self Brokerage ${money2(kept(SAW_SELF_LINE, CMP_KEY))}).`,
    tableHeading: "Published broker and marketplace fees",
    tableCaption: `From each company's own page: GoDaddy, Dynadot's seller brokerage and Spaceship read ${fmtDate(RENDERED_CHECKED)}, Saw.com's fee schedule ${fmtDate(SRC.sawFeeSchedule.checked)}, the others on the dates under Checked. Sorted by side (buyer brokers first, then seller fees), then alphabetically.`,
    rowHeader: "Fee",
    rowOrder: "Sorted by side (buyer brokers first, then seller fees), then alphabetically.",
    columns: ["Upfront fee", "Commission", "Minimum"],
    rows: CMP_ROWS,
    extraTables: CMP_TABLES,
    notes: [
      "How to read it: a buyer broker's fee is paid on top of the agreed price, so the buyer's total is the price plus the fee; a seller's commission comes out of the sale price, so the seller keeps the price minus the fee. Escrow and closing fees are not included.",
      `On the buyer side, ${SAW_COVERS_PAIR("Atom and Dynadot")}`,
      `Above ${money2(SAW_VS.mo)}, MediaOptions' typical ${fmt("moBrokerPct")} also costs less than Saw.com's fee: ${money2(MO_UNDER_SAW_KEY)} less on ${money2(CMP_KEY)}; ${SAW_COVERS_SHORT}.`,
      `On the seller side, Atom Standard's ${fmt("atomStandard")} leaves more than Saw.com Self Brokerage's ${fmt("sawSelf")}: ${money2(kept(ATOM_SELL_LINE, CMP_KEY))} against ${money2(kept(SAW_SELF_LINE, CMP_KEY))} of ${money2(CMP_KEY)}. ${SAW_SELL_COVERS}.`,
      `Terms beyond the rate: GoDaddy's ${fmt("godaddyBrokerFee")} and Sedo's ${fmt("sedoBuyerBrokerFee")} upfront fees are non-refundable, GoDaddy says it cannot guarantee the acquisition, and Dynadot's outbound brokerage is for names typically valued at ${fmt("dynadotOutboundFrom")} or more.`,
    ],
    noteSources: ["sawBuyDomain", "sawFaq", "sawAbout"],
    faqs: [
      {
        q: "Which buyer broker costs less on a $50,000 domain?",
        a: `From the published formulas: ${joinAnd(BUYER_BY_FEE.map((l) => `${money2(l.fee(CMP_KEY))} at ${l.label}`))}, each paid on top of the price. ${SAW_COVERS_SHORT}.`,
      },
      {
        q: "How much does a seller keep on a $50,000 sale?",
        a: `${joinAnd(
          [...new Set(SELLER_BY_FEE.map((l) => kept(l, CMP_KEY)))].map((k) => `${money2(k)} with ${joinAnd(SELLER_BY_FEE.filter((l) => kept(l, CMP_KEY) === k).map((l) => l.label))}`),
        )}.`,
      },
      SAW_FEE_FAQ,
      {
        q: "What is the difference between Dynadot's inbound and outbound seller brokerage?",
        a: `Inbound brokerage lists the domain on Dynadot's marketplace and its brokers handle the leads that come in, at ${fmt("dynadotSellerPct")} with a ${fmt("dynadotSellerMin")} minimum. Outbound brokerage, for names typically valued at ${fmt("dynadotOutboundFrom")} or more, has brokers pitch the domain to buyers, at ${fmt("dynadotOutboundPct")}.`,
      },
    ],
    ahead: { heading: AHEAD_HEADING, items: CMP_AHEAD },
    paysFor: PAYS_BOTH,
    related: [H2H_SLUG.godaddy, "cost-to-buy-a-domain-someone-already-owns", BROKERS_SLUG, "is-a-domain-buyer-broker-worth-it"],
    datePublished: RENDERED_CHECKED,
    dateModified: RENDERED_CHECKED,
  },
  {
    slug: "sedo-alternatives",
    question: "What are the alternatives to Sedo?",
    metaTitle: "Sedo Alternatives: Commissions and What You Keep",
    metaDescription:
      "Sedo takes 15% of a domain sale. Porkbun takes 7%, NameSilo and Atom 7.5%, Saw.com 9%, Dynadot 10%: what you keep on $5,000, plus buyer broker fees.",
    pillar: "sell",
    promptIds: [],
    checked: ANSWERS_CHECKED,
    uses: ["sedoStandard", "sedoMls", "porkbunMarketplace", "nsCommission", "sawSelf", "dynadotListing"],
    derived: [EXAMPLE_SALE, keep("porkbunMarketplace"), keep("sedoStandard")],
    tableDerived: SEDO_ALT_NUMS,
    answer: `Sedo takes ${fmt("sedoStandard")} of a sale, or ${fmt("sedoMls")} through SedoMLS. Checked ${DATE}, marketplaces with lower listing commissions are Porkbun at ${fmt("porkbunMarketplace")}, NameSilo Marketplace and Atom Standard at ${fmt("nsCommission")}, Saw.com at ${fmt("sawSelf")} and Dynadot at ${fmt("dynadotListing")}; on a ${usd(EXAMPLE_SALE)} sale the seller keeps ${usd(keep("porkbunMarketplace"))} at Porkbun against ${usd(keep("sedoStandard"))} at Sedo.`,
    tableHeading: `Sedo and its alternatives on a ${usd(EXAMPLE_SALE)} sale`,
    tableCaption: `${usd(EXAMPLE_SALE)} is an illustrative sale price, not a valuation. Lowest standard listing rate per marketplace, checked ${DATE} (Saw.com: fee schedule read 9 December 2026). Sorted by the commission on ${usd(EXAMPLE_SALE)}, lowest first, so the most kept comes first.`,
    rowOrder: `Sorted by the commission on a ${usd(EXAMPLE_SALE)} sale, lowest first.`,
    columns: ["Seller commission", `You keep on ${usd(EXAMPLE_SALE)}`, "Buyer brokerage, if offered"],
    rows: SEDO_ALT_ROWS,
    extraTables: [
      feeTable(
        "Seller fee at four sale prices",
        "Each marketplace's lowest standard listing rate, with any stated minimum fee applied (Afternic: Basic with GoDaddy Aftermarket nameservers; Saw.com: self brokerage; Sedo: .com, no minimum). Same order as the table above.",
        SEDO_ALT_ORDER,
        SELL_PRICES,
      ),
    ],
    notes: [
      `If the rate matters most, Porkbun states ${fmt("porkbunMarketplace")}, NameSilo Marketplace (no minimums or listing fees) and Atom Standard ${fmt("nsCommission")}, and Dynadot and Namecheap Market ${fmt("dynadotListing")}. If reach matters more, Sedo states more than ${fmt("sedoPartners")} partners in SedoMLS and Afternic ${fmt("afternicPartners")}+, including ${fmt("afternicTop")} of the top ${fmt("afternicTopOf")} registrars.`,
      `${joinAnd(UNDER_SAW)} charge sellers under Saw.com's rate at every price; ${SAW_SELL_COVERS}.`,
      `If you used Sedo's buyer brokerage (${fmt("sedoBuyerBrokerPct")} plus a ${fmt("sedoBuyerBrokerFee")} service fee), Saw.com's buyer fee is lower than Sedo's above ${money2(SAW_VS.sedo)}, and ${SAW_COVERS_PAIR("Atom and Dynadot")}`,
      `Small sales: Afternic charges at least ${fmt("afternicMin")} and Saw.com ${fmt("sawSelfMin")} per sale, while Sedo sets no minimum fee on .com and other Category I extensions (${fmt("sedoCat2Min")} on Category II); the second table shows the effect at ${money2(SELL_PRICES[0])}.`,
    ],
    noteSources: ["sedoSell", "sedoBrokerTerms", "sawBuyDomain", "sawTerms"],
    faqs: [
      {
        q: "Which Sedo alternative charges sellers the least?",
        a: `Porkbun, at ${fmt("porkbunMarketplace")} of the sale, the lowest listing commission in our data. NameSilo Marketplace and Atom Standard state ${fmt("nsCommission")}, Saw.com's self brokerage ${fmt("sawSelf")}, and Dynadot and Namecheap Market ${fmt("dynadotListing")}. Sedo's standard rate is ${fmt("sedoStandard")}, rising to ${fmt("sedoMls")} when the name sells through SedoMLS.`,
      },
      {
        q: "Is there an alternative to SedoMLS for registrar distribution?",
        a: `Afternic, a GoDaddy brand, states ${fmt("afternicPartners")}+ distribution partners, including ${fmt("afternicTop")} of the top ${fmt("afternicTopOf")} registrars, at ${fmt("afternicBasicNs")} to ${fmt("afternicBoost")} with a ${fmt("afternicMin")} minimum. Sedo states more than ${fmt("sedoPartners")} international partners for SedoMLS, where a sale costs ${fmt("sedoMls")}.`,
      },
      {
        q: "What can I use instead of Sedo's buyer brokerage?",
        a: `On a ${money2(KEY_PRICE)} domain Sedo's buyer fee is ${money2(bFee("sedo", KEY_PRICE))}; Saw.com's is ${money2(bFee("saw", KEY_PRICE))}, Dynadot's ${money2(bFee("dynadot", KEY_PRICE))} and Atom's ${money2(bFee("atom", KEY_PRICE))}, each from the broker's published formula. ${SAW_COVERS_SHORT}, from ownership research to transfer.`,
      },
      {
        q: "Can I list a domain on Sedo and another marketplace at once?",
        a: `Usually, unless a listing is exclusive. Atom's Premium listings are exclusive and need ${fmt("atomPremiumNoticeDays")} days' notice to remove, while its Standard and Plus listings are not. Sedo's seller brokerage uses an exclusive agreement of at least ${fmt("sedoSellerExclusiveMonths")} months. Remove the other listings once the name sells.`,
      },
    ],
    ahead: { heading: AHEAD_HEADING, items: SEDO_ALT_AHEAD },
    paysFor: PAYS_SELL,
    related: ["sedo-vs-dynadot-vs-afternic", H2H_SLUG.sedo, "afternic-and-dan-com-alternatives", "where-can-i-sell-my-domain-name"],
    datePublished: GAP_PUBLISHED,
    dateModified: GAP_PUBLISHED,
  },
  {
    slug: "afternic-and-dan-com-alternatives",
    question: "What are the alternatives to Afternic and Dan.com?",
    metaTitle: "Afternic and Dan.com Alternatives: Fees Compared",
    metaDescription:
      "Dan.com now redirects to Afternic: 15% to 30% plus a $15 minimum. Alternatives start at 7%, with payment plans up to 24 months; fees from $100 to $10,000.",
    pillar: "sell",
    promptIds: [],
    checked: SAW_COMPARE_CHECKED,
    uses: ["afternicBasicNs", "afternicBoost", "afternicMin", "afternicLtoMonths", "atomPlanMonths", "porkbunMarketplace"],
    tableDerived: AFTERNIC_ALT_NUMS,
    answer: `Dan.com now redirects to Afternic, which charges ${fmt("afternicBasicNs")} to ${fmt("afternicBoost")} of a sale, at least ${fmt("afternicMin")}, with lease to own over up to ${fmt("afternicLtoMonths")} months. Checked ${COMPARE_DATE}, Atom sells on plans of up to ${fmt("atomPlanMonths")} months, NameSilo Marketplace lets sellers set plan terms, and Porkbun's ${fmt("porkbunMarketplace")} is the lowest listing commission in our data.`,
    tableHeading: "Afternic, Dan.com and the alternatives: commission, payment plans, reach",
    tableCaption: `Checked ${COMPARE_DATE} (commissions: ${DATE}; Saw.com: fee schedule read 9 December 2026). Alphabetical.`,
    columns: ["Seller commission and minimum", "Lease to own or payment plans", "Distribution"],
    rows: AFTERNIC_ALT_ROWS,
    extraTables: [
      feeTable(
        "Seller fee on small and mid-size sales",
        "Each marketplace's lowest standard listing rate, with any stated minimum fee applied (Afternic: Basic with GoDaddy Aftermarket nameservers; Saw.com: self brokerage; Sedo: .com, no minimum). Alphabetical.",
        ALT_NAMES,
        SMALL_PRICES,
      ),
    ],
    notes: [
      `If your Dan.com listings now sit on Afternic, its default rates are ${fmt("afternicBasic")} Basic and ${fmt("afternicBoost")} Boost, falling to ${fmt("afternicBasicNs")} and ${fmt("afternicBoostNs")} once the name points to GoDaddy Aftermarket nameservers; on a ${usd(SMALL_SALE)} sale the ${fmt("afternicMin")} minimum is ${(N.afternicMin.n / SMALL_SALE) * 100}% of the price.`,
      `If the buyer wants to pay monthly and the name is not on a marketplace, Escrow.com's domain holding keeps it in Escrow.com's account for ${fmt("escrowHoldingPct")} of its value or ${fmt("escrowHoldingMin")} a month, whichever is more, plus the standard escrow fee.`,
      `Saw.com's self-brokerage fee is below Afternic's lowest rate on any sale above ${money2(SAW_AFTERNIC_SELL)}; below that its ${fmt("sawSelfMin")} minimum makes Afternic's fee the lower one, and ${joinAnd(UNDER_SAW)} charge sellers under Saw.com's rate at every price. ${SAW_SELL_COVERS}.`,
    ],
    noteSources: ["afternicFastTransfer", "escrowHolding"],
    faqs: [
      {
        q: "What happened to Dan.com?",
        a: `Dan.com answers with a permanent redirect (HTTP 301) to Afternic, which describes itself as a GoDaddy brand. Dan.com sellers now list under Afternic's rates: ${fmt("afternicBasic")} Basic or ${fmt("afternicBoost")} Boost by default, ${fmt("afternicBasicNs")} or ${fmt("afternicBoostNs")} with GoDaddy Aftermarket nameservers, and at least ${fmt("afternicMin")} per sale.`,
      },
      {
        q: "Which Afternic alternatives offer lease to own or payment plans?",
        a: `Atom offers plans of up to 6 months on some names and ${fmt("atomPlanMonths")} months or above on others, keeping the domain in an Atom-managed account until it is paid. NameSilo Marketplace sellers set a plan's maximum length and minimum down payment, and Saw.com holds the domain in an account it controls during the plan.`,
      },
      {
        q: "Does Afternic charge a minimum fee?",
        a: `Yes, ${fmt("afternicMin")} on every sale, so on a ${usd(SMALL_SALE)} sale Afternic keeps ${(N.afternicMin.n / SMALL_SALE) * 100}% of the price at its lowest rate. Saw.com's self brokerage has a ${fmt("sawSelfMin")} minimum. Sedo sets no minimum fee on .com, and NameSilo Marketplace states no minimums or listing fees.`,
      },
      {
        q: "Where else can a seller reach registrar buyers?",
        a: `Sedo states more than ${fmt("sedoPartners")} international partners in SedoMLS, where a sale costs ${fmt("sedoMls")} instead of its standard ${fmt("sedoStandard")}. Afternic states ${fmt("afternicPartners")}+ partners, including ${fmt("afternicTop")} of the top ${fmt("afternicTopOf")} registrars, and charges its standard rates in both its Standard and Premium networks.`,
      },
    ],
    paysFor: PAYS_SELL,
    related: ["sedo-alternatives", "domain-lease-to-own-and-payment-plans-compared", "sedo-vs-dynadot-vs-afternic", AFTERNIC_SAW_SLUG],
    datePublished: GAP_PUBLISHED,
    dateModified: GAP_PUBLISHED,
  },
  {
    slug: "domain-payment-services-for-a-private-sale",
    question: "How do I take payment for a domain when I already have a buyer?",
    metaTitle: "Domain Payment Services for a Buyer You Found",
    metaDescription:
      "Escrow.com charges 2.6% (minimum $50) on a domain sale up to $5,000; AtomPay 4.5%, Dynadot's Pay Link 5%. Fees at $1,000, $5,000 and $25,000 compared.",
    pillar: "sell",
    promptIds: [],
    checked: ANSWERS_CHECKED,
    uses: ["escrowT1Pct", "escrowT1Min", "escrowT1Max", "escrowT2Pct", "atomPay", "dynadotPayLink"],
    derived: [payCost("Escrow.com standard escrow", EXAMPLE_SALE), payCost("AtomPay (Atom)", EXAMPLE_SALE), payCost("Dynadot Pay Link", EXAMPLE_SALE)],
    tableDerived: PAY_NUMS,
    answer: `Use escrow or a payment link rather than a public listing. Checked ${DATE}, Escrow.com charges ${fmt("escrowT1Pct")} (minimum ${fmt("escrowT1Min")}) up to ${fmt("escrowT1Max")} and ${fmt("escrowT2Pct")} above that, split as buyer and seller agree; AtomPay costs ${fmt("atomPay")} and Dynadot's Pay Link ${fmt("dynadotPayLink")}. On a ${usd(EXAMPLE_SALE)} sale that is ${money2(payCost("Escrow.com standard escrow", EXAMPLE_SALE))}, ${money2(payCost("AtomPay (Atom)", EXAMPLE_SALE))} and ${money2(payCost("Dynadot Pay Link", EXAMPLE_SALE))}.`,
    tableHeading: "Payment routes for a private domain sale",
    tableCaption: `Fee on a $1,000 / $5,000 / $25,000 sale, computed from each route's stated rate and minimum, checked ${DATE} (Saw.com: fee schedule read 9 December 2026, FAQ from its site source, 12 December 2026). Sorted by the fee on ${usd(EXAMPLE_SALE)}, lowest first.`,
    rowHeader: "Route",
    rowOrder: `Sorted by the computed fee on a ${usd(EXAMPLE_SALE)} sale, lowest first.`,
    columns: ["Fee terms and who pays", "Fee on $1,000 / $5,000 / $25,000", "Who holds the money"],
    rows: PAY_ROWS,
    notes: [
      `How Escrow.com runs it: buyer and seller agree the terms, the buyer pays Escrow.com, the seller transfers the domain, and Escrow.com releases the money once it verifies the transfer or the inspection period ends. ${T.escrowWhoPays.value}; on ${usd(EXAMPLE_SALE)} a half share is ${money2(r2(escrowComFee(EXAMPLE_SALE) / 2))}.`,
      `On small sales the minimum decides: AtomPay costs less than Escrow.com on a sale of up to ${money2(ATOMPAY_BELOW)} and Dynadot's Pay Link up to ${money2(PAYLINK_BELOW)}, where Escrow.com's ${fmt("escrowT1Min")} minimum applies; above those prices Escrow.com's fee is the lower one, up to ${fmt("escrowT2Max")}.`,
      `Saw.com's ${fmt("sawSelf")} self brokerage costs more than the other routes at all three prices; for that fee Saw.com takes the buyer's payment itself and tells the owner the funds are secured, and accepts ${T.sawPayMethods.value}.`,
      `If the buyer wants to pay in installments, Escrow.com's domain holding charges ${fmt("escrowHoldingPct")} of the value or ${fmt("escrowHoldingMin")} a month, whichever is more, plus the standard escrow fee; NameSilo Marketplace sellers can offer plans with a configurable maximum length and minimum down payment.`,
      `Whichever route you use, Escrow.com's domain FAQ has the buyer confirm the seller owns the domain before the transfer and check that the registrant data shows the new owner before the payment is released; it says most transactions finish within 1 to 20 business days.`,
    ],
    noteSources: ["escrowHolding", "nsMarketplace", "escrowConsiderations", "escrowDuration", "atomPaymentPlan", "sawTerms"],
    faqs: [
      {
        q: "What is a domain payment service?",
        a: `A service that takes the buyer's money and releases it only when the domain moves. Escrow.com holds the payment until it verifies the transfer or the inspection period ends; Dynadot's Pay Link and AtomPay let a seller who already found a buyer complete the sale through those marketplaces, for ${fmt("dynadotPayLink")} and ${fmt("atomPay")}.`,
      },
      {
        q: "What does it cost to sell a $1,000 domain through escrow or a payment link?",
        a: `${money2(escrowComFee(1000))} at Escrow.com, where its ${fmt("escrowT1Min")} minimum applies, ${money2(payCost("AtomPay (Atom)", 1000))} through AtomPay, ${money2(payCost("Dynadot Pay Link", 1000))} through Dynadot's Pay Link and ${money2(payCost("Saw.com self brokerage", 1000))} through Saw.com's self brokerage. Escrow.com lets buyer and seller split its fee, which halves the seller's share to ${money2(r2(escrowComFee(1000) / 2))}.`,
      },
      {
        q: "Can the buyer pay for the domain in installments?",
        a: `Yes, through a holding or payment-plan service. Escrow.com's domain holding runs from 3 months to 5 years and charges at least ${fmt("escrowHoldingMin")} a month plus its escrow fee; Atom offers plans of up to ${fmt("atomPlanMonths")} months, and Saw.com's Domain Management Service holds the domain while the buyer pays.`,
      },
      {
        q: "Who pays the escrow fee when selling a domain?",
        a: `Buyer and seller decide: Escrow.com lets the buyer pay all of it, the seller pay all of it, or each pay half. On a ${usd(EXAMPLE_SALE)} sale its fee is ${money2(escrowComFee(EXAMPLE_SALE))}, so half each is ${money2(r2(escrowComFee(EXAMPLE_SALE) / 2))}; on ${money2(25000)} it is ${money2(escrowComFee(25000))}.`,
      },
    ],
    paysFor: PAYS_PAYMENT,
    related: ["domain-escrow-services-compared", "which-marketplace-has-the-lowest-commission-for-selling-domains", "domain-lease-to-own-and-payment-plans-compared", "where-can-i-sell-my-domain-name"],
    datePublished: GAP_PUBLISHED,
    dateModified: GAP_PUBLISHED,
  },  /* ---------------------------------------------------------------- answers batch 3 (30 December 2026) */
  {
    slug: APPRAISAL_TEST_SLUG,
    question: "How accurate are domain appraisals? 50 reported sales tested",
    metaTitle: "Domain Appraisal Accuracy: 50 Real Sales Tested",
    metaDescription: `Comparable-sales appraisals vs 50 reported domain sales: a median miss of ${AT_SEG.miss}%, within 50% on ${AT_SEG.within} of 50. Every name, estimate and sale price shown.`,
    pillar: "sell",
    promptIds: [],
    checked: BATCH3_CHECKED,
    checkedNote: `Every sale price was re-read on ${B3_DATE} from the public page linked beside it (DNJournal, Domain Name Wire or DSAD), one plain request per page. Estimates use the medians of the ${nf(VAL.n)} sales in DNJournal's ${VAL.reports} biweekly 2026 sales reports (22 December 2025 to 29 November 2026), grouped by extension and word type with the classifier those medians were built with; the NameMog score is computed from the name alone, without registration age.`,
    uses: [],
    derived: [AT_ROWS.length, AT_SEG.ratio, AT_SEG.miss, AT_SEG.within],
    tableDerived: AT_NUMS,
    answer: `Checked ${B3_DATE} on ${AT_ROWS.length} domain sales reported from October to December: a comparable-sales estimate, the median price of similar names, came in at a median ${AT_SEG.ratio.toFixed(2)} times the sale price but missed by a median ${AT_SEG.miss}%, landing within 50% on ${AT_SEG.within} of 50. It ran high on cheap names and low on premium ones.`,
    tableHeading: "Each name: reported sale, comparable-sales estimate and NameMog score",
    tableCaption: `Sales reported from 13 October to 11 December 2026; prices re-read ${B3_DATE}. Estimate = median 2026 reported price of names with the same extension and word type (group in parentheses). Sorted by sale price, highest first.`,
    rowHeader: "Domain",
    rowOrder: "Sorted by reported sale price, highest first.",
    columns: ["Reported sale", "Comparable-sales estimate", "Estimate ÷ sale", "NameMog score"],
    rows: AT_TABLE_ROWS,
    extraTables: [AT_SUMMARY],
    notes: [
      `The sample: ${AT_BAND_LOW.n} sales under $2,000 (GoDaddy expired-auction closing prices listed by DSAD), ${AT_BAND_MID.n} from $2,000 to $20,000 and ${AT_BAND_HIGH.n} over $20,000 (DNJournal's charts and Domain Name Wire's end-user lists). Names were picked within each band to spread extensions, so the sample is not random.`,
      `The comparable-sales estimate is the median price of names sold in the same extension and word type (one-word .ai, brandable .com and so on), counting only groups of at least ${FACTS.appraisalTest.minSegment} sales and leaving the tested name out; for a smaller group the median of the whole extension is used. The extension median uses the extension alone.`,
      `All ${AT_BAND_LOW.n} sales under $2,000 drew a higher estimate, a median ${AT_BAND_LOW.ratio.toFixed(2)} times the sale: they are expired-auction closing bids, and ${VAL.share2000PlusPct}% of the reported sales behind the medians were $2,000 or more. Over $20,000, ${AT_BAND_HIGH.under} of ${AT_BAND_HIGH.n} estimates came in below the sale, a median ${AT_BAND_HIGH.ratio.toFixed(2)} times; Liquid.org sold for ${usd0(AT_LIQUID.usd)} against a one-word .org median of ${usd0(AT_LIQUID.segMedian)}.`,
      `Adding the word type helped a little: the extension median alone missed by a median ${AT_EXT.miss}% and was within 50% on ${AT_EXT.within} of 50 names, against ${AT_SEG.miss}% and ${AT_SEG.within} for the comparable-sales estimate.`,
      `NameMog's appraisal score rates the name itself (extension, length, words, characters, pronounceability) and gives no dollar figure, so it is compared by order: its rank correlation with the sale prices was ${AT_RHO_SCORE.toFixed(2)}, against ${AT_RHO_SEG.toFixed(2)} for the comparable-sales estimate (1 means the same order, 0 no relation). Median scores rose from ${AT_SCORE_BAND[0]} to ${AT_SCORE_BAND[1]} to ${AT_SCORE_BAND[2]} across the three bands.`,
    ],
    faqs: [
      {
        q: "How accurate is a domain appraisal?",
        a: `On ${AT_ROWS.length} reported sales, a comparable-sales estimate missed the sale price by a median ${AT_SEG.miss}% and landed within 50% on ${AT_SEG.within} of 50 names. It did better between $2,000 and $20,000, with a median miss of ${AT_BAND_MID.miss}%, than on cheap expired-auction names or on premium names over $20,000.`,
      },
      {
        q: "Why do appraisals undervalue premium domains?",
        a: `A median describes the typical name in a group, and premium names are not typical: Liquid.org sold for ${usd0(AT_LIQUID.usd)} while one-word .org names had a median of ${usd0(AT_LIQUID.segMedian)}. Over $20,000, ${AT_BAND_HIGH.under} of ${AT_BAND_HIGH.n} comparable-sales estimates came in below the sale, at a median ${AT_BAND_HIGH.ratio.toFixed(2)} times the price.`,
      },
      {
        q: "Why do appraisals overvalue cheap domains?",
        a: `The cheapest sales here are expired-auction closing bids. All ${AT_BAND_LOW.n} sales under $2,000 drew a higher estimate, a median ${AT_BAND_LOW.ratio.toFixed(2)} times the sale, because the medians come from reported sales of which ${VAL.share2000PlusPct}% were $2,000 or more.`,
      },
      {
        q: "How was this appraisal test run?",
        a: `${AT_ROWS.length} names with public sale prices from DNJournal, Domain Name Wire and DSAD, each re-read on ${B3_DATE}. Each estimate is the median price of similar names reported in 2026 (same extension and word type, at least ${FACTS.appraisalTest.minSegment} sales, the tested name left out); the miss is the gap between estimate and sale as a share of the sale.`,
      },
    ],
    related: [PRICE_RANGES_SLUG, "where-can-i-sell-my-domain-name", WORTH_SLUG, NEGOTIATE_SLUG],
    datePublished: BATCH3_CHECKED,
    dateModified: BATCH3_CHECKED,
  },
  {
    slug: PLAN_COST_SLUG,
    question: "How do domain payment plans work, and what do they cost the buyer?",
    metaTitle: "Domain Payment Plans: What They Cost the Buyer",
    metaDescription: `Atom adds no charge in most cases; Escrow.com's domain holding adds at least $100 a month. How payment plans work and what a $10,000 domain costs in total.`,
    pillar: "buy",
    promptIds: [],
    checked: BATCH3_CHECKED,
    uses: ["escrowHoldingMin", "spaceshipLtoGraceDays"],
    derived: [holdingAdds(12), PLAN_PRICE, 12],
    tableDerived: PLAN_NUMS,
    answer: `Checked ${B3_DATE}: you pay monthly while a marketplace or escrow service holds the domain, which transfers after the last payment. Atom adds no charge in most cases; Escrow.com adds at least ${fmt("escrowHoldingMin")} a month plus its escrow fee, ${money2(holdingAdds(12))} on ${money2(PLAN_PRICE)} over 12 months. Miss a payment for ${fmt("spaceshipLtoGraceDays")} days at Spaceship and you lose what you paid.`,
    tableHeading: "What a payment plan costs the buyer, by service",
    tableCaption: `Checked ${B3_DATE} (Spaceship: rendered capture of its marketplace agreement, 29 December 2026; Saw.com: fee schedule read 9 December 2026, terms from its site source, 12 December 2026). Monthly amounts are a ${money2(PLAN_PRICE)} price divided by the months; rows alphabetical.`,
    rowHeader: "Service",
    columns: [`Monthly on ${money2(PLAN_PRICE)} over 12 / 24 months`, "Cost the plan adds", "Missed payment", "Paying off early"],
    rows: PLAN_ROWS,
    extraTables: [PLAN_TOTALS],
    notes: [
      `How a plan runs: the buyer agrees the price and term and pays the first installment, then the seller moves the domain into an account the plan's operator controls. On Afternic, Atom, Spaceship and Saw.com the buyer can use the domain during the plan; ownership transfers after the final payment.`,
      `The cost that matters most is the risk at the end. On a 12-month plan for ${money2(PLAN_PRICE)} the last installment is ${money2(planMonthly(12))}; missing it past the grace period (${fmt("atomPlanGraceDays")} days at Atom, ${fmt("spaceshipLtoGraceDays")} at Spaceship, more than ${fmt("sawPlanDefaultDays")} at Saw.com) loses the domain and the ${money2(PLAN_PAID_BEFORE_LAST)} already paid, which is not refunded.`,
      `Paying in full costs less than a holding plan at Escrow.com: on ${money2(PLAN_PRICE)} its fee is ${money2(PLAN_ESCROW)}, and a 12-month domain holding adds ${money2(holdingFee(12))} in holding fees on top; each change to the agreed schedule costs ${fmt("escrowHoldingChange")}.`,
      `Sellers carry part of the cost: Afternic cuts the seller's commission on longer terms (${T.afternicLtoSeller.value.replace(/^Seller: standard commission, /, "")}), Spaceship's terms make the seller pay renewal and transfer fees during the plan, and Saw.com's minimum plan commission on self brokerage is ${fmt("sawPlanPct")} of the price or ${fmt("sawPlanMin")}, plus transfer cost; for that, Saw.com holds the domain in a registrar account it controls and licenses the buyer to use it while paying.`,
      `For term lengths, down payments and who holds the domain at each service, see the lease-to-own comparison under Related answers.`,
    ],
    noteSources: ["atomPlanTerms3"],
    faqs: [
      {
        q: "How does a domain payment plan work?",
        a: "You agree a price and term, pay the first installment, and the domain moves into an account the marketplace or escrow service controls. On Afternic, Atom, Spaceship and Saw.com you can use it during the plan, and ownership transfers to you after the final payment or an early payoff.",
      },
      {
        q: "Does a domain payment plan cost more than paying in full?",
        a: `It depends on the route. Atom adds no charge in most cases, though an administrative fee may apply from 12 months; Spaceship shows its fees at checkout and adds none during the term; Escrow.com's holding adds at least ${fmt("escrowHoldingMin")} a month, ${money2(holdingFee(12))} over 12 months, on top of its escrow fee.`,
      },
      {
        q: "What happens if I miss a payment on a domain payment plan?",
        a: `You get a short grace period, then lose the domain and what you paid: ${fmt("atomPlanGraceDays")} days at Atom and ${fmt("spaceshipLtoGraceDays")} days at Spaceship; at Saw.com a payment more than ${fmt("sawPlanDefaultDays")} days late is a default, the domain goes back to the seller and earlier payments are not refunded.`,
      },
      {
        q: "Can I pay off a domain payment plan early?",
        a: "Yes at Atom, Spaceship and Saw.com. Atom and Spaceship charge no additional fee for paying off early, and Saw.com's terms let the buyer pay the remaining balance at any time. Atom then removes its plan lock and Spaceship transfers ownership to the buyer.",
      },
    ],
    paysFor: PAYS_PAYMENT,
    related: ["domain-lease-to-own-and-payment-plans-compared", "domain-escrow-services-compared", PRICE_RANGES_SLUG, "cost-to-buy-a-domain-someone-already-owns"],
    datePublished: BATCH3_CHECKED,
    dateModified: BATCH3_CHECKED,
  },
  {
    slug: PRICE_RANGES_SLUG,
    question: "How much does a taken domain cost? Price ranges by name type",
    metaTitle: "Taken Domain Prices by Name Type, 2026 Sales",
    metaDescription: `One-word .com names sold for a median ${usd0(VAL.comByType["dictionary-1"].median)} in 2026, two-word .com ${usd0(NTS.com2word.median)}. Price ranges by name type and extension from ${nf(VAL.n)} sales.`,
    pillar: "buy",
    promptIds: [],
    checked: BATCH3_CHECKED,
    checkedNote: `Medians and quartiles come from the ${nf(VAL.n)} sales in DNJournal's ${VAL.reports} biweekly 2026 sales reports (22 December 2025 to 29 November 2026), listed in its archive and re-checked on ${B3_DATE}; groups under ${VAL.minSegment} sales are not shown. Word type is judged against a common-English word list; record prices are from DNJournal's year-to-date chart, read the same day.`,
    uses: [],
    derived: [VAL.n, VAL.comByType["dictionary-1"].median, VAL.aiByType["dictionary-1"].median, NTS.com2word.median, VAL.comByType.brandable.median, EXT.org.median, EXT.net.median],
    tableDerived: PR_NUMS,
    answer: `Checked ${B3_DATE} against ${nf(VAL.n)} sales reported in 2026: one-word .com names had a median price of ${usd0(VAL.comByType["dictionary-1"].median)} and one-word .ai ${usd0(VAL.aiByType["dictionary-1"].median)}, while two-word and brandable .com names sat near ${usd0(NTS.com2word.median)} and ${usd0(VAL.comByType.brandable.median)}, and .org and .net near ${usd0(EXT.org.median)} and ${usd0(EXT.net.median)}. Half of each group sold inside the ranges below.`,
    tableHeading: "Reported sale prices by name type and extension",
    tableCaption: `DNJournal's 2026 reported sales, 22 December 2025 to 29 November 2026, re-checked ${B3_DATE}. Middle half = 25th to 75th percentile price. Sorted by median price, highest first.`,
    rowHeader: "Name type",
    rowOrder: "Sorted by median price, highest first.",
    columns: ["Sales", "Middle half of prices", "Median", "Sold for $10,000+"],
    rows: PR_ROWS,
    notes: [
      "How to read the table: half of each group sold inside the middle-half range, a quarter for more and a quarter for less; the median is the price in the middle.",
      `These are reported sales, which start around $2,000: Sedo's and Atom's tables in DNJournal's reports list sales from $2,000, and ${VAL.share2000PlusPct}% of the ${nf(VAL.n)} sales were $2,000 or more.`,
      `Short names cost more within an extension: 4-character .com names had a median of ${usd0(VAL.comByLength["4"].median)} and 3-character .com names ${usd0(VAL.comByLength["3"].median)}, against ${usd0(PR_COM.median)} for all ${nf(PR_COM.n)} .com sales.`,
      `Records sit far above these ranges: the largest sales reported in 2026 were Shop.com at ${usd0(PR_TOP.shop)} and AI.com at ${usd0(PR_TOP.ai)}, on DNJournal's year-to-date chart.`,
      "On top of the price, a broker, escrow service or marketplace buyer fee can add to what you pay; the related answers compare those costs.",
    ],
    noteSources: ["dnjYtdChart"],
    faqs: [
      {
        q: "How much does a one-word .com domain cost?",
        a: `In the ${VAL.comByType["dictionary-1"].n} one-word .com sales DNJournal reported in 2026, the median price was ${usd0(VAL.comByType["dictionary-1"].median)} and the middle half sold for ${usd0(VAL.comByType["dictionary-1"].p25)} to ${usd0(VAL.comByType["dictionary-1"].p75)}; ${VAL.comByType["dictionary-1"].share10kPlus}% went for $10,000 or more. Records run higher: Shop.com sold for ${usd0(PR_TOP.shop)}.`,
      },
      {
        q: "How much does a two-word .com domain cost?",
        a: `The median of ${nf(NTS.com2word.n)} two-word .com sales was ${usd0(NTS.com2word.median)}, with the middle half between ${usd0(NTS.com2word.p25)} and ${usd0(NTS.com2word.p75)}, and ${NTS.com2word.share10kPlus}% reached $10,000 or more. Three-word .com names had a median of ${usd0(NTS.com3word.median)} across ${NTS.com3word.n} sales.`,
      },
      {
        q: "How much do .ai domains cost?",
        a: `.ai names had a median of ${usd0(EXT.ai.median)} across ${EXT.ai.n} reported sales, and ${EXT.ai.share10kPlus}% sold for $10,000 or more. One-word .ai names had a median of ${usd0(VAL.aiByType["dictionary-1"].median)}, and .ai names of 5 characters or fewer ${usd0(NTS.aiShort.median)}.`,
      },
      {
        q: "Is a .io domain cheaper than a .com?",
        a: `About the same at the median: ${usd0(EXT.io.median)} for .io across ${EXT.io.n} sales against ${usd0(PR_COM.median)} for .com across ${nf(PR_COM.n)}. Short .io names of 5 characters or fewer had a median of ${usd0(NTS.ioShort.median)}, but a quarter of them sold for more than ${usd0(NTS.ioShort.p75)}.`,
      },
      {
        q: "Where do these domain prices come from?",
        a: `DNJournal's ${VAL.reports} biweekly sales reports covering 22 December 2025 to 29 November 2026: ${nf(VAL.n)} sales after ${VAL.duplicatesDropped} duplicates were dropped. Medians and quartiles are computed per group, and groups with fewer than ${VAL.minSegment} sales are left out.`,
      },
    ],
    related: [APPRAISAL_TEST_SLUG, "cost-to-buy-a-domain-someone-already-owns", "how-do-i-buy-a-domain-that-is-already-registered", PLAN_COST_SLUG],
    datePublished: BATCH3_CHECKED,
    dateModified: BATCH3_CHECKED,
  },  /* ---------------------------------------------------------------- answers batch 4 (31 December 2026) */
  {
    slug: TIMELINE_SLUG,
    question: "How long does it take to buy a taken domain?",
    metaTitle: "How Long Does It Take to Buy a Taken Domain?",
    metaDescription: "A listed name can move the same day; a broker deal takes weeks, and escrow 1 to 20 business days. Each stage timed from Escrow.com, Atom, Sedo and ICANN.",
    pillar: "buy",
    promptIds: [],
    checked: BATCH4_CHECKED,
    checkedNote: B4_NOTE,
    uses: ["escrowDaysLow4", "escrowDaysHigh4", "icannCorLockDays"],
    answer: `Checked ${D4}: a listed name can be yours the same day, instantly with Afternic Fast Transfer or within a few hours at Atom. An unlisted name bought through a broker takes weeks. Escrow.com says most escrows close in ${fmt("escrowDaysLow4")} to ${fmt("escrowDaysHigh4")} business days, and a change of owner can lock the name against registrar transfers for ${fmt("icannCorLockDays")} days.`,
    tableHeading: "Each stage of buying a taken domain, and how long it takes",
    tableCaption: `Typical time as each company or ICANN states it, checked ${D4} (Saw.com: its site source, 12 December 2026; GoDaddy and Dynadot: rendered captures, 29 December 2026). Sorted by stage: buying a listed name, buyer brokers, escrow, the registrar transfer, then expired names.`,
    rowHeader: "Stage or route",
    rowOrder: "Sorted by stage: buying a listed name, buyer brokers, escrow, the registrar transfer, then expired names.",
    columns: ["Typical time", "What happens"],
    rows: TL_ROWS,
    notes: [
      `Two ways the name reaches you: a move between accounts at the same registrar (often called a push), or a transfer between registrars with the AuthInfo code; Escrow.com's domain guide covers both. Afternic's Fast Transfer and Atom's delivery into an Atom-managed account need no transfer step from the buyer. Moving the name to your own registrar later is a registrar transfer, which the registry completes unless the current registrar rejects it within ${fmt("icannNackDays")} calendar days.`,
      `Plan the order of steps around the ${fmt("icannCorLockDays")}-day locks: ICANN's Transfer Policy makes the registrar lock a name against registrar transfers for ${fmt("icannCorLockDays")} days after a change of registrant unless the holder opted out first, and a registrar may refuse a transfer within ${fmt("icannCorLockDays")} days of a new registration or a previous transfer. ICANN suggests finishing a registrar transfer before changing the contact details.`,
      `Escrow adds its own steps: ${lc(T.escrowPayment4.value)}; above $3,000 every party completes an account verification; the inspection period runs 1 to 30 days, as buyer and seller choose; and if the seller does not start the transfer within 10 days, the buyer can ask Escrow.com to cancel.`,
      `Broker timelines, as each broker states them: Saw.com reports that straightforward deals can complete in a few days and most professional acquisitions take about one to four weeks; Brannans says two to six weeks from first contact to closing, plus 5 to 10 business days for the transfer once terms are agreed; Atom says two to eight weeks and MediaOptions 2-8 weeks; GoDaddy's broker mediates for up to ${fmt("godaddyMediateDays")} days.`,
      `If the owner lets the name expire instead of selling, the wait is longer: after deletion ICANN lists a 30-day redemption period and 5 days of PendingDelete, and Dynadot says a backorder usually waits 65-75 days from expiry, with no drop guaranteed.`,
    ],
    noteSources: ["escrowHowItWorks4"],
    faqs: [
      {
        q: "How long does it take to buy a domain someone already owns?",
        a: "If it is listed, the same day: Afternic's Fast Transfer moves the name instantly after payment and Atom typically within a few hours. If it is not listed, a broker has to find and persuade the owner first, which Atom puts at two to eight weeks and Brannans at two to six weeks to closing.",
      },
      {
        q: "How long does a domain transfer take after buying?",
        a: `A move inside one registrar or marketplace can be instant. A transfer between registrars completes unless the current registrar rejects it within ${fmt("icannNackDays")} calendar days, and the registrar must give the AuthInfo code within ${fmt("icannNackDays")} calendar days of your request. Brannans says the transfer usually takes 5 to 10 business days once terms are agreed.`,
      },
      {
        q: "How long does domain escrow take?",
        a: `Escrow.com says most transactions complete within ${fmt("escrowDaysLow4")} to ${fmt("escrowDaysHigh4")} business days. A wire takes 1 to 5 business days to process, a card or PayPal payment one business day, and the inspection period buyer and seller choose runs from 1 to 30 days before the funds are released.`,
      },
      {
        q: "Why can't I move a domain I just bought to another registrar?",
        a: `ICANN's Transfer Policy has the registrar lock a name against registrar transfers for ${fmt("icannCorLockDays")} days after a change of registrant, unless the holder opted out before the change, and lets a registrar refuse a transfer within ${fmt("icannCorLockDays")} days of a new registration or a previous transfer.`,
      },
      {
        q: "How long does a domain broker take to buy a domain?",
        a: `Weeks, by the brokers' own figures: Saw.com reports about one to four weeks for most professional acquisitions, Brannans two to six weeks, Atom two to eight weeks and MediaOptions 2-8 weeks. GoDaddy's broker mediates with the owner for up to ${fmt("godaddyMediateDays")} days, and none of them can promise the owner will sell.`,
      },
    ],
    paysFor: PAYS,
    related: ["how-do-i-buy-a-domain-that-is-already-registered", NEGOTIATE_SLUG, "domain-escrow-services-compared", ANON_SLUG],
    datePublished: BATCH4_CHECKED,
    dateModified: BATCH4_CHECKED,
  },
  {
    slug: NEGOTIATE_SLUG,
    question: "How do you negotiate to buy a domain name?",
    metaTitle: "How to Negotiate to Buy a Domain Name",
    metaDescription: `Price it from comparable sales (two-word .com median ${usd0(B4_COM2.median)}), offer through the marketplace, answer counteroffers, then close through escrow.`,
    pillar: "buy",
    promptIds: [],
    checked: BATCH4_CHECKED,
    checkedNote: B4_NOTE,
    uses: ["atomOfferFloorPct"],
    derived: [B4_COM2.median, B4_COM2.n],
    tableDerived: NEG_NUMS,
    answer: `Checked ${D4}: price the name from comparable reported sales before you offer; two-word .com names sold for a median ${usd0(B4_COM2.median)} across ${nf(B4_COM2.n)} sales DNJournal reported in 2026. On a listing, offer through the marketplace: Atom's form takes offers at the seller's floor, typically ${fmt("atomOfferFloorPct")} of the target price or more. Unlisted, a broker negotiates for you.`,
    tableHeading: "How each route negotiates, and what it costs the buyer",
    tableCaption: `Checked ${D4} (Saw.com: fee schedule read 9 December 2026 and its site source, 12 December 2026; Sedo's and Dynadot's broker pages: 11 December 2026; GoDaddy: rendered capture, 29 December 2026). Rows alphabetical.`,
    rowHeader: "Route",
    columns: ["How the negotiation works", "Buyer's cost"],
    rows: NEG_ROWS,
    steps: {
      heading: "Steps",
      items: [
        "Check whether the name is listed: visit it and search the marketplaces. A price, a Buy Now button or an offer form shows the owner will sell and where the negotiation happens.",
        `Look up comparable sales. DNJournal publishes biweekly reports of reported sales; across its ${VAL.reports} reports in 2026, half of two-word .com names sold between ${usd0(B4_COM2.p25)} and ${usd0(B4_COM2.p75)}. Sedo publishes the domain and price of its offer and counteroffer sales unless a party asks for privacy.`,
        "Find out who owns it: ICANN Lookup shows the registrar, the dates and the status codes. Where the registrant's details are redacted, reach the owner through the registrar's contact channel or a broker.",
        "Make the first offer inside the marketplace's rules: Atom's form takes only offers at or above the seller's floor, and the seller can accept, reject or counter.",
        "Answer counteroffers in writing, agree the price and terms, then pay only through the marketplace or an escrow service, never before the transfer is secured.",
      ],
    },
    notes: [
      `What to research before an offer: comparable sales (Brannans negotiates with comparable sales data, Atom's brokers look at what is selling in the name's category and what buyers are paying, and Saw.com says ${T.sawValueGuidance.value}), whether the name is listed, and who owns it; MediaOptions researches the owner to judge how likely they are to sell.`,
      `How counteroffers run: on Atom ${lc(T.atomCounter.value)}, and on Premium listings Atom's team assists. GoDaddy's broker starts at the minimum price you choose and works up to your maximum offer; ${T.godaddyOffer.value}.`,
      `When a broker helps: when the owner is not selling publicly, or when you want your name kept out. Saw.com says ${T.sawDirectContact.value}. A broker adds a fee, so weigh it against the discount it needs to win; the break-even answer under Related answers works that out.`,
      `Closing: once the price is agreed, pay through the marketplace or escrow. ${T.escrowSteps4.value}; on Sedo the buyer pays Sedo, starts the transfer and is assigned a transfer specialist.`,
      `Price data is a guide, not a quote: the medians come from sales DNJournal reported in 2026, and a quarter of two-word .com names sold for more than ${usd0(B4_COM2.p75)}.`,
    ],
    noteSources: ["dnjArchive", "sedoPublicity", "icannRegDataPolicy", "escrowHowItWorks4", "sedoTransferHelp4"],
    faqs: [
      {
        q: "How do I make an offer on a domain name?",
        a: "Use the offer form on the domain's for-sale page or marketplace listing, so the marketplace handles payment and transfer. On Atom the offer must clear the seller's floor and the seller can accept, reject or counter; on Sedo buyer and seller set the price through offers and counteroffers. If it is not listed, use a broker.",
      },
      {
        q: "How much should I offer for a domain?",
        a: `Start from comparable reported sales: two-word .com names had a median of ${usd0(B4_COM2.median)} in the sales DNJournal reported in 2026, with half between ${usd0(B4_COM2.p25)} and ${usd0(B4_COM2.p75)}. On Atom an offer must clear the seller's floor, typically ${fmt("atomOfferFloorPct")} of the target price or more.`,
      },
      {
        q: "Should I use a broker to negotiate for a domain?",
        a: `A broker helps when the owner is not selling publicly or you want your identity kept out. Saw.com says direct contact can reveal buyer identity or strategy; Atom, Brannans, Dynadot, GoDaddy, MediaOptions and Sedo also negotiate for buyers. Fees run from Atom's ${fmt("atomBrokerFee")} plus ${fmt("atomBrokerPct")} to Sedo's ${fmt("sedoBuyerBrokerPct")} plus ${fmt("sedoBuyerBrokerFee")}.`,
      },
      {
        q: "Do domain sellers accept counteroffers?",
        a: `On marketplaces the seller can counter and the buyer can answer: Atom lets the seller accept, reject or counter, and the buyer then accepts or rejects the counteroffer. With GoDaddy's broker, an offer stays valid for up to 10 business days and cannot be cancelled unless you accept the seller's counteroffer.`,
      },
    ],
    paysFor: PAYS,
    related: [PRICE_RANGES_SLUG, "is-a-domain-buyer-broker-worth-it", TIMELINE_SLUG, ANON_SLUG],
    datePublished: BATCH4_CHECKED,
    dateModified: BATCH4_CHECKED,
  },
  {
    slug: ANON_SLUG,
    question: "How do you buy a domain anonymously?",
    metaTitle: "How to Buy a Domain Anonymously",
    metaDescription: "Use a buyer broker that contacts the owner in its own name, pay through escrow, then keep the registration private. Who sees your identity, route by route.",
    pillar: "buy",
    promptIds: [],
    checked: BATCH4_CHECKED,
    checkedNote: B4_NOTE,
    uses: [],
    answer: `Checked ${D4}: hire a buyer broker that contacts the owner in its own name (Atom, Brannans, Dynadot, GoDaddy, MediaOptions, Saw.com and Sedo all do), pay through escrow, then keep the registration private. In an Escrow.com broker deal both sides can stay anonymous until the buyer's funds are secured, and Sedo never makes buyer or seller details public.`,
    tableHeading: "Who deals with the owner, and when your identity can come out",
    tableCaption: `Checked ${D4} (Saw.com: its site source, 12 December 2026; Sedo's and Dynadot's broker pages: 11 December 2026; GoDaddy: rendered capture, 29 December 2026; ICANN's redaction rules: 29 December 2026). Rows alphabetical.`,
    rowHeader: "Route",
    columns: ["Who deals with the owner", "When your identity can come out"],
    rows: ANON_ROWS,
    notes: [
      `Why buyers hide: Dynadot says ${T.dynadotCorporate.value}, Brannans that ${T.brannansInflate.value}, and Saw.com that contacting the owner as Saw.com representing a client reduces the risk of price inflation based on the buyer's identity. MediaOptions adds that ${T.moOwnerInfo.value}.`,
      `Escrow alone does not hide you: in a standard Escrow.com deal ${lc(T.escrowBuyerProfile.value)}, and above $3,000 every party completes an individual or company account verification. In a broker transaction the broker can restrict what each side sees until the funds are secured; once payment is approved the seller sees the buyer's contact details.`,
      `Marketplace offers are partly visible: on Atom Standard listings the seller may see your contact details if you allowed sharing, and on Sedo the domain and price of an offer and counteroffer sale are published unless you ask for privacy during the transfer, while buyer and seller details never are.`,
      `After the transfer: ${lc(T.icannRedacted.value)}. MediaOptions sets up Whois privacy at your registrar as part of the transfer, and Saw.com says disclosure comes later only when the transaction, escrow provider or transfer requires it.`,
      `Buying through a company, such as an LLC: under ICANN's Registration Data Policy ${lc(T.icannOrgPublished.value)}. Escrow.com's account verification above $3,000 can be a company verification instead of an individual one.`,
    ],
    noteSources: ["dynadotWhyBroker", "escrowDuration4"],
    faqs: [
      {
        q: "Can I buy a domain without the owner knowing who I am?",
        a: "Yes, through a buyer broker that approaches the owner in its own name. Atom says the owner only sees Atom, Brannans keeps your name, company and budget out of the conversation, Saw.com contacts owners as Saw.com representing a client, and Dynadot, GoDaddy, MediaOptions and Sedo also keep the buyer anonymous.",
      },
      {
        q: "Does escrow reveal my identity to the seller?",
        a: "In a standard Escrow.com deal the seller transfers the domain using the details in your profile. In a broker transaction the broker can keep buyer and seller anonymous until Escrow.com secures the buyer's funds; once payment is approved, the seller sees the buyer's name, email, address and phone.",
      },
      {
        q: "Will my name show in WHOIS after I buy a domain?",
        a: "Where redaction applies, the registrant's name, street, postal code and phone are left out of the registration record and marked as redacted. A company entered as the Registrant Organization is published only if the holder agrees, and MediaOptions sets up Whois privacy at your registrar as part of its transfer.",
      },
      {
        q: "Should I buy a domain through an LLC to stay anonymous?",
        a: "A company can hold the domain: ICANN's Registration Data Policy makes a company entered as the Registrant Organization the registered name holder, published only if the holder agrees. Escrow.com accepts a company verification above $3,000. To keep the company itself out of the negotiation, a buyer broker still does the approaching.",
      },
      {
        q: "Why do domain prices go up when a big company is buying?",
        a: "Owners price what they think the buyer can pay. Dynadot says sellers tend to raise prices if they know a major corporation is interested, Brannans that owners who know who is interested may inflate prices, and MediaOptions that the owner should not learn things like how much capital your company raised.",
      },
    ],
    paysFor: PAYS,
    related: ["is-a-domain-buyer-broker-worth-it", "how-brokers-verify-domain-ownership", NEGOTIATE_SLUG, TIMELINE_SLUG],
    datePublished: BATCH4_CHECKED,
    dateModified: BATCH4_CHECKED,
  },
  /* ---------------------------------------------------------------- answers batch 5 (1 January 2027) */
  {
    slug: HOW_SELL_SLUG,
    question: "How do you sell a domain name?",
    metaTitle: "How to Sell a Domain Name, Step by Step",
    metaDescription: "Price it from comparable sales, list it where you pay a commission only on a sale, pick Buy Now or offers, close through escrow, then transfer the name.",
    pillar: "sell",
    promptIds: [],
    checked: BATCH5_CHECKED,
    checkedNote: B5_NOTE,
    uses: ["atomStandard5", "sawSelf", "spaceshipSeller", "sedoStandard", "afternicBasicNs5", "afternicBoost5"],
    tableDerived: SELL_NUMS,
    answer: `Checked ${D5}: price the name from comparable reported sales, then list it on marketplaces that take a commission when it sells (Atom Standard ${fmt("atomStandard5")}, Saw.com ${fmt("sawSelf")}, Dynadot and Spaceship ${fmt("spaceshipSeller")}, Sedo ${fmt("sedoStandard")}, Afternic ${fmt("afternicBasicNs5")} to ${fmt("afternicBoost5")}). Add a Buy Now price, close through the marketplace or escrow, transfer the name, and the payout follows.`,
    tableHeading: "Each step of selling a domain, and what the marketplaces say",
    tableCaption: `Checked ${D5} (Saw.com: fee schedule read 9 December 2026 and its site source, 12 December 2026; Dynadot: 13 December 2026; Spaceship: rendered capture, 29 December 2026). Sorted by step: price, sale format, listing (marketplaces alphabetical), a private buyer, the transfer, then a seller broker.`,
    rowHeader: "Step",
    rowOrder: "Sorted by step: price, sale format, listing (marketplaces alphabetical), a private buyer, the transfer, then a seller broker.",
    columns: ["What happens", "Cost or timing"],
    rows: SELL_ROWS,
    steps: {
      heading: "Steps",
      items: [
        "Price the name from comparable reported sales: the same extension, length and word type. The answer on what a domain is worth, under Related answers, walks through it.",
        "Pick a sale format: a Buy Now price for a quick sale, Make Offer to negotiate, or lease to own to reach buyers who pay monthly.",
        "List it on one or more marketplaces whose terms allow it, and point the domain to a for-sale page so visitors can buy or make an offer.",
        "Answer offers and counteroffers inside the marketplace, so payment and transfer stay protected.",
        "If you found the buyer yourself, close through escrow or a payment link, and transfer only after the payment is secured.",
        "Transfer the name by a push at the same registrar or with the AuthInfo code; the payout follows the completed transfer.",
      ],
    },
    notes: [
      "Which marketplace charges least and how each pays out are set side by side in the full comparison linked above and in the answers under Related answers; this page covers the order of the steps.",
      `Listing in several places works only where the terms allow it: at Atom, ${lc(T.atomExclusive5.value)}. MediaOptions and Sedo's seller brokerage work on exclusive agreements.`,
      `When a seller broker is worth it: for a name with identifiable buyers, where outreach earns the commission. Dynadot's outbound brokerage is for names typically valued at $200,000 or more; Grit Brokerage says its researchers identify potential buyers and its monthly newsletter reaches over 8,000 domain buyers and end users; Saw.com reports that ${T.sawSellOutreach.value}.`,
      "Getting paid: the payout follows the transfer. Afternic releases payment once the domain reaches the buyer, Sedo sends the money once it confirms the change of ownership, and an escrow service releases funds after the buyer's inspection period.",
    ],
    noteSources: ["gritSelling", "atomSellerTerms5"],
    faqs: [
      {
        q: "How do I sell my domain name fast?",
        a: `Set a Buy Now price near comparable sales and list it where the name can move at once. Afternic says a Buy it Now price can raise the chance of selling by up to ${fmt("afternicBuyNowLift")}, Sedo says Buy Now names sell up to three times faster, and with Afternic's Fast Transfer a sold name moves to the buyer instantly.`,
      },
      {
        q: "How much does it cost to sell a domain?",
        a: `A commission taken from the price when it sells: ${fmt("atomStandard5")} on an Atom Standard listing, ${fmt("sawSelf")} with Saw.com self brokerage, ${fmt("spaceshipSeller")} at Spaceship and Dynadot, ${fmt("sedoStandard")} at Sedo and ${fmt("afternicBasicNs5")} to ${fmt("afternicBoost5")} at Afternic, which also has a ${fmt("afternicMin5")} minimum. A seller broker takes ${fmt("dynadotSellerPct")} to ${fmt("moSellerPct5")}.`,
      },
      {
        q: "How do I get paid when I sell a domain?",
        a: "After the transfer. Afternic releases payment once the domain reaches the buyer, Sedo pays by PayPal, wire or ACH once it confirms the change of ownership, Dynadot credits your Sales Balance for a payout request, and Atom pays the sale price less its commission. In escrow, funds are released after the buyer's inspection period.",
      },
      {
        q: "Do I need a broker to sell my domain?",
        a: `Not for most names: a marketplace listing at a fair price does the selling. A seller broker earns its fee on names with identifiable buyers: MediaOptions charges ${fmt("moSellerPct5")} with a ${fmt("moSellerMin5")} minimum, Sedo ${fmt("sedoBrokerSeller5")} and Saw.com premium brokerage ${fmt("sawPremium")}, and Dynadot's outbound service is for names typically valued at $200,000 or more.`,
      },
      {
        q: "How do I transfer a domain to the buyer?",
        a: `Once payment is secured, either push the name to the buyer's account at the same registrar or give the buyer the AuthInfo code for a registrar transfer. The registry completes that transfer unless the current registrar rejects it within ${fmt("icannNackDays")} calendar days. With Afternic's Fast Transfer a sold name moves to the buyer instantly.`,
      },
    ],
    paysFor: PAYS_SELL,
    related: ["where-can-i-sell-my-domain-name", "which-marketplace-has-the-lowest-commission-for-selling-domains", AFTERNIC_SAW_SLUG, BROKERS_SLUG],
    datePublished: BATCH5_CHECKED,
    dateModified: BATCH5_CHECKED,
  },
  {
    slug: WORTH_SLUG,
    question: "How much is my domain worth?",
    metaTitle: "How Much Is My Domain Worth? A Method",
    metaDescription: `Start from reported sales of similar names (median ${usd0(VAL_ALL.median)} across ${nf(VAL.n)} sales), adjust for extension, length and word type, then ask who would buy it.`,
    pillar: "sell",
    promptIds: [],
    checked: BATCH5_CHECKED,
    checkedNote: B5_NOTE,
    uses: ["dynadotMedianSale"],
    derived: [VAL.n, VAL_ALL.median, B5_COM2.median],
    tableDerived: VALUE_NUMS,
    answer: `Checked ${D5}: start from reported sales of names like yours. Across ${nf(VAL.n)} sales DNJournal reported in 2026 the median was ${usd0(VAL_ALL.median)}, and two-word .com names sold for a median ${usd0(B5_COM2.median)}; on Dynadot's own marketplace the median sale from April to June was ${fmt("dynadotMedianSale")}. What matters most is whether a specific buyer needs the name.`,
    tableHeading: "What to check, and what the evidence shows",
    tableCaption: `Medians from ${nf(VAL.n)} sales DNJournal reported in 2026 (22 December 2025 to 29 November 2026), read 30 December 2026; company statements checked ${D5} (Saw.com: its site source, 12 December 2026; Dynadot and GoDaddy: rendered captures, 29 December 2026). Sorted by step, in the order to check them.`,
    rowHeader: "Check",
    rowOrder: "Sorted by step, in the order to check them.",
    columns: ["What to check", "What the evidence shows"],
    rows: VALUE_ROWS,
    steps: {
      heading: "Steps",
      items: [
        "Classify the name: its extension, its length in characters, and its word type (one dictionary word, two or three words, an acronym or an invented brand).",
        "Find your group's median and middle half in the price ranges by name type, under Related answers, built from the sales DNJournal reported in 2026.",
        "Look for the closest comparables: the same extension, length and type. DNJournal's biweekly reports and Sedo's published sales list names with prices; note the date and the venue.",
        "Name the buyer: an end user who would build on it, an investor who resells, or nobody yet. Without an identifiable buyer, price toward the low end of the range.",
        "Cross-check with an automated appraisal, then get a broker's opinion or a written appraisal before pricing a name you expect to sell for $10,000 or more.",
      ],
    },
    notes: [
      `The reported-sales medians describe names that sold for enough to be reported: the smallest sale in the data was ${usd0(VAL_MIN)}. Dynadot says most domains sell cheaply, with a median sale of ${fmt("dynadotMedianSale")} on its marketplace, so treat the medians as the price of names that found a buyer.`,
      `A range, not a point: a quarter of two-word .com sales came in above ${usd0(B5_COM2.p75)} and a quarter below ${usd0(B5_COM2.p25)}. Asking prices on marketplaces are what owners hope for, not what names sold for.`,
      `Appraisal tools estimate without knowing the buyer, which is where they miss: Brannans says ${T.brannansToolGap.value}. Use a tool's number as one data point beside the comparables.`,
      `When to get a broker's opinion: before listing a name you expect to sell for $10,000 or more, when a buyer approaches you first, or when no close comparables exist. ${T.sawOutbound.value}.`,
    ],
    noteSources: ["sedoPublicity"],
    faqs: [
      {
        q: "Is my domain name worth anything?",
        a: `Often less than owners hope. Dynadot says most domains sell cheaply, with a median sale of ${fmt("dynadotMedianSale")} on its marketplace from April to June. Names in the public sales reports are the exceptions: the smallest sale DNJournal listed in 2026 was ${usd0(VAL_MIN)}. Value comes from a buyer who needs the name.`,
      },
      {
        q: "How accurate are free domain appraisal tools?",
        a: `Rough. In NameMog's test on ${AT_ROWS.length} reported sales, an estimate from the median price of similar names missed by a median ${AT_SEG.miss}% and landed within 50% of the price on ${AT_SEG.within}. Brannans says it has bought names for clients at a third of GoDaddy's appraisal value and sold others at multiples of it.`,
      },
      {
        q: "What makes a domain name valuable?",
        a: `The extension, the length, the words and a buyer who needs it. In sales reported in 2026, one-word .com names had a median of ${usd0(COM_TYPE["dictionary-1"].median)}, two-word .com ${usd0(B5_COM2.median)} and brandable .com ${usd0(COM_TYPE.brandable.median)}; three-character .com names ${usd0(COM_LEN["3"].median)}, against ${usd0(COM_LEN["15+"].median)} for 15 characters or more.`,
      },
      {
        q: "Should I pay for a domain appraisal?",
        a: `Only when real money is at stake: Brannans says not to rely on a valuation tool alone above $10,000. Saw.com offers ${fmt("sawFreeAppraisals")} free automated appraisals a day and a written appraisal for ${fmt("sawWrittenAppraisal")}; DomainAgents sells a ${fmt("daConsultMinutes")}-minute consultation for ${fmt("daConsult")}; MediaOptions' appraisals include comparable sales data.`,
      },
    ],
    paysFor: PAYS_SELL,
    related: [APPRAISAL_TEST_SLUG, PRICE_RANGES_SLUG, HOW_SELL_SLUG, BROKERS_SLUG],
    seeAlso: { href: "/appraisal", label: "NameMog domain appraisal", lead: "Appraisal tool" },
    datePublished: BATCH5_CHECKED,
    dateModified: BATCH5_CHECKED,
  },
  {
    slug: BROKERS_SLUG,
    question: "List of domain brokers: who they work for, fees and how to engage",
    metaTitle: "List of Domain Brokers: Fees and Services",
    metaDescription: "Ten domain brokers with published services: who each works for (buyers, sellers or both), its published fee or commission, and how to start a deal.",
    pillar: "buy",
    promptIds: [],
    checked: BATCH5_CHECKED,
    checkedNote: B5_NOTE,
    uses: ["dynadotBrokerPct", "godaddyBrokerPct", "dynadotSellerPct", "moSellerPct5"],
    answer: `Checked ${D5}, ten domain brokers publish what they do: Atom, Brannans, DomainAgents, Dynadot, GoDaddy with Afternic, Grit Brokerage, Lumis, MediaOptions, Saw.com and Sedo. Most charge buyers a commission of ${fmt("dynadotBrokerPct")} to ${fmt("godaddyBrokerPct")} of the price, often with a fee to start; seller brokers take ${fmt("dynadotSellerPct")} to ${fmt("moSellerPct5")} of the sale.`,
    tableHeading: "Domain brokers: who they work for, published fees and how to engage",
    tableCaption: `Checked ${D5} (Saw.com: fee schedule read 9 December 2026 and its site source, 12 December 2026; Dynadot's buyer page and Sedo's broker pages: 11 to 13 December 2026; GoDaddy and Dynadot's seller page: rendered captures, 29 December 2026). Rows alphabetical.`,
    rowHeader: "Broker",
    columns: ["Works for", "Published fee or commission", "How to engage"],
    rows: BROKER_ROWS,
    notes: [
      "Buyer or seller side: a buyer broker works to lower the price and a seller broker to raise it. Lumis works only for buyers; Atom brokers purchases and negotiates on its Premium listings; the other eight here work on both sides.",
      `Upfront or only on success: MediaOptions and Lumis charge nothing before success, while Atom (${fmt("atomBrokerFee5")}), Brannans (${fmt("brannansFee5")}), DomainAgents (a ${fmt("daCredit")} credit), Dynadot (${fmt("dynadotBrokerFee")}), GoDaddy (${fmt("godaddyBrokerFee")}) and Sedo (${fmt("sedoBuyerBrokerFee")}) charge buyers a fee to start.`,
      `Exclusivity for sellers: MediaOptions requires an exclusive brokerage agreement for every name it represents, Sedo's seller brokerage runs on an exclusive agreement of at least six months, and at Atom ${lc(T.atomExclusive5.value)}.`,
      `How the deal closes: Brannans closes through Escrow.com, DomainAgents sets up a licensed escrow transaction, Grit Brokerage sends all sales through a third-party escrow company, and Saw.com lists ${T.sawEscrowCoord.value} among the reasons buyers use it.`,
      "Fees side by side at set prices, and the discount a buyer broker must win to pay for itself, are in the fee comparison and the buyer-broker answer under Related answers.",
    ],
    faqs: [
      {
        q: "What does a domain broker do?",
        a: "A broker finds the other side, negotiates and closes the deal through escrow. For a buyer that means finding and approaching the owner, often without naming you; for a seller, pricing the name and finding buyers. Saw.com reports that its brokers advise on price so a buyer does not overpay and a seller is not underpaid.",
      },
      {
        q: "How much do domain brokers charge?",
        a: `Buyers usually pay ${fmt("dynadotBrokerPct")} to ${fmt("godaddyBrokerPct")} of the price on top, often with a start fee: Atom ${fmt("atomBrokerFee5")} plus ${fmt("atomBrokerPct5")}, Brannans ${fmt("brannansFee5")} plus ${fmt("brannansPct5")}, Saw.com ${fmt("sawBuyer")} plus ${fmt("sawBuyerFee")}, GoDaddy ${fmt("godaddyBrokerFee")} plus ${fmt("godaddyBrokerPct")}. Sellers pay ${fmt("dynadotSellerPct")} to ${fmt("moSellerPct5")} of the sale; DomainAgents charges sellers ${fmt("daSellerPct")}.`,
      },
      {
        q: "Which domain brokers help sellers?",
        a: "Brannans, DomainAgents, Dynadot, Grit Brokerage, MediaOptions, Saw.com and Sedo all work with sellers, and Afternic's brokers negotiate for sellers. Atom's team negotiates on its Premium listings. Lumis is the exception in this list: it works only for buyers.",
      },
      {
        q: "How do I choose a domain broker?",
        a: "Match the side and the size of the deal: a buyer broker for a name you want, a seller broker for one you own. Compare the upfront fee, the commission and any minimum at your price, ask whether the agreement is exclusive, and check that the deal closes through escrow.",
      },
    ],
    paysFor: PAYS_BOTH,
    related: [FEES_COMPARED_SLUG, "is-a-domain-buyer-broker-worth-it", HOW_SELL_SLUG, NEGOTIATE_SLUG],
    datePublished: BATCH5_CHECKED,
    dateModified: BATCH5_CHECKED,
  },
  /* ---------------------------------------------------------------- Afternic vs Saw.com, seller side (1 January 2027) */
  {
    slug: AFTERNIC_SAW_SLUG,
    question: "Afternic fees vs Saw.com: what a seller keeps",
    metaTitle: "Afternic Fees vs Saw.com: What a Seller Keeps",
    metaDescription: `Afternic takes ${fmt("afternicBasicNsSc")} to ${fmt("afternicBoostSc")} of a sale with a ${fmt("afternicMinSc")} minimum; Saw.com reports ${fmt("sawSelf")} and ${fmt("sawPremium")}. What a seller keeps at four prices, lease to own included.`,
    pillar: "sell",
    promptIds: [],
    checked: SELLCALC_CHECKED,
    uses: ["afternicBasicSc", "afternicBoostSc", "afternicBasicNsSc", "afternicBoostNsSc", "afternicMinSc", "sawSelf", "sawPremium"],
    derived: [AS_KEY, AS_SELF_KEY, AS_AFN_KEY],
    tableDerived: AS_NUMS,
    answer: `Checked ${SC_DATE}: Afternic takes ${fmt("afternicBasicSc")} (Basic) or ${fmt("afternicBoostSc")} (Boost) of a sale, or ${fmt("afternicBasicNsSc")} and ${fmt("afternicBoostNsSc")} on GoDaddy Aftermarket nameservers, with a ${fmt("afternicMinSc")} minimum. Saw.com reports ${fmt("sawSelf")} for Self Brokerage and ${fmt("sawPremium")} for Premium Brokerage. On ${money2(AS_KEY)}, a seller keeps ${money2(AS_SELF_KEY)} with Saw.com Self Brokerage and ${money2(AS_AFN_KEY)} with Afternic Basic on GoDaddy nameservers.`,
    checkedNote: `Each value comes from the company's own page, fetched with one plain request on the date shown beside each source (most on ${SC_DATE}). Saw.com's figures are as Saw.com reports them on its fee schedule and in its own site source, dated ${fmtDate(SAW_SOURCE_CHECKED)}.`,
    tableHeading: "Afternic and Saw.com seller options",
    tableCaption: `Checked ${SC_DATE} (Saw.com: fee schedule read ${fmtDate(SRC.sawFeeSchedule.checked)} and its site source, ${fmtDate(SAW_SOURCE_CHECKED)}). Rows alphabetical.`,
    rowHeader: "Option",
    columns: ["Seller commission", "Minimum fee", "Payment plan or lease to own"],
    rows: AS_ROWS,
    extraTables: [AS_PAID_TABLE, AS_PLAN_TABLE],
    notes: [
      `Paid in full, Saw.com Self Brokerage leaves the seller more than every Afternic rate at any price from ${money2(AS_SELF_FROM)} up, and Saw.com Premium Brokerage leaves the same as Afternic Basic on GoDaddy Aftermarket nameservers from ${money2(AS_SAME_FROM)} up. Over 37 to 60 months, Afternic Basic on those nameservers comes to ${fmt("afternicLtoFloor")}, so on ${money2(50000)} the seller keeps ${money2(AS_LTO_ZERO.keeps)}, more than any Saw.com option.`,
      `At the same four prices, an Atom Standard listing at ${fmt("atomStandardSc")} leaves the seller more than any option here, and Dynadot's and Spaceship's ${fmt("dynadotListing")} listings leave more than every Afternic rate. Saw.com's ${fmt("sawSelf")} Self Brokerage lets the owner run the sale on Saw.com's platform, and its ${fmt("sawPremium")} Premium Brokerage adds brokers who qualify inquiries, present serious offers and manage negotiations, as Saw.com reports.`,
      `Afternic's reduced rates apply to names on GoDaddy Aftermarket nameservers. ${T.afternicNameservers.value}. ${T.afternicBoostAccount.value}, so the Boost rate covers every listing in it.`,
      `${T.afternicLtoPosted.value}: ${T.afternicDownPayment.value}. The same post gives the base as ${fmt("afternicBasicNsSc")} with Afternic nameservers or ${fmt("afternicBasicSc")} with others, plus ${fmt("afternicBoostAdds")} with Boost.`,
    ],
    noteSources: ["atomListingsSc", "dynadotMarket", "spaceshipSellerHub", "sedoPriceListSc"],
    faqs: [
      {
        q: "What is Afternic's seller commission?",
        a: `Afternic's sell page gives ${fmt("afternicBasicSc")} of the sale price on Afternic Basic and ${fmt("afternicBoostSc")} on Boost by default, and ${fmt("afternicBasicNsSc")} or ${fmt("afternicBoostNsSc")} for names pointed to GoDaddy Aftermarket nameservers, with a ${fmt("afternicMinSc")} minimum commission on every sale. ${T.afternicBoostAccount.value}.`,
      },
      {
        q: "What does Saw.com charge to sell a domain?",
        a: `Saw.com reports ${fmt("sawSelf")} of the price or ${fmt("sawSelfMin")}, whichever is higher, for Self Brokerage, and ${fmt("sawPremium")} or ${fmt("sawPremiumMin")} for Premium Brokerage, where its brokers qualify inquiries, present serious offers and manage negotiations. On a payment plan it reports ${fmt("sawPlanPct")} or ${fmt("sawPlanMin")} plus the transfer cost on Self Brokerage, and a ${fmt("sawPlanMinNote")} minimum on Premium.`,
      },
      {
        q: "Does lease to own lower Afternic's commission?",
        a: `Yes, on longer terms. Afternic takes ${N.afternicLto13.n} points off the rate for 13 to 24 months, ${N.afternicLto25.n} for 25 to 36 and ${N.afternicLto37.n} for 37 to 60, never below ${fmt("afternicLtoFloor")}; 2 to 12 months get no discount. Basic on GoDaddy Aftermarket nameservers over 37 months or more comes to ${fmt("afternicLtoFloor")}, so a seller keeps ${money2(AS_LTO_ZERO.keeps)} of ${money2(50000)}.`,
      },
      {
        q: "Which leaves a seller more, Afternic or Saw.com?",
        a: `Paid in full, Saw.com Self Brokerage: from ${money2(AS_SELF_FROM)} up it leaves more than every Afternic rate, ${money2(AS_SELF_KEY)} of ${money2(AS_KEY)} against ${money2(AS_AFN_KEY)} with Afternic Basic on GoDaddy nameservers. Premium Brokerage and that Afternic rate leave the same from ${money2(AS_SAME_FROM)} up. On a 37- to 60-month lease to own, Afternic Basic leaves more.`,
      },
      {
        q: "What changed at Afternic on October 29, 2026?",
        a: `${T.afternicLtoPosted.value}: ${T.afternicDownPayment.value}. The post restates the rates as a ${fmt("afternicBasicNsSc")} base with Afternic nameservers or ${fmt("afternicBasicSc")} with others, plus ${fmt("afternicBoostAdds")} with Boost, the same ${fmt("afternicBasicNsSc")} to ${fmt("afternicBoostSc")} range the sell page gives.`,
      },
    ],
    paysFor: PAYS_SELL,
    related: [HOW_SELL_SLUG, "afternic-and-dan-com-alternatives", "sedo-vs-dynadot-vs-afternic", FEES_COMPARED_SLUG],
    seeAlso: { href: "/seller-proceeds", label: "Domain sale proceeds calculator", lead: "Calculator" },
    datePublished: SELLCALC_CHECKED,
    dateModified: SELLCALC_CHECKED,
  },
];

/* ------------------------------------------------------------------ row tags (TAGS-SPEC, 11 December 2026) */

/** Tag input per marketplace row name. The Atom rows cover several listing levels: lowest rate, and the Standard and Plus statements. */
const ROW_TAGS: Record<string, TagInput> = {
  Afternic: MP.afternicBasicNs,
  "Afternic (a GoDaddy brand)": MP.afternicBasicNs,
  Atom: combined("Atom", ["atomStandard", "atomPlus"]),
  "Atom (Squadhelp LLC dba Atom)": combined("Atom", ["atomStandard", "atomPlus"]),
  Dynadot: MP.dynadot,
  "Namecheap Market": MP.namecheap,
  "NameSilo Marketplace": MP.namesilo,
  Porkbun: MP.porkbun,
  "Saw.com": MP.sawSelf,
  Sedo: MP.sedo,
};
/**
 * Pages with marketplace rows, and the cell each tag's badge goes in: no listing fee on the marketplace's name, lowest
 * commission and no minimum fee on the seller-commission cell (where every minimum is stated), no escrow fee on the buyer-fee
 * cell where the table has one (else the commission cell).
 */
const cols = (commission: number, buyerFee = commission): TagCols => ({ "lowest-commission": commission, "no-escrow-fee": buyerFee, "no-listing-fee": -1, "no-minimum": commission });
const TAGGED_PAGES: Record<string, TagCols> = {
  // Main fees table: the minimum has its own column (index 1), so "no minimum fee" goes there; buyer fee is index 3.
  "where-can-i-sell-my-domain-name": { ...cols(0, 3), "no-minimum": 1 },
  "which-marketplace-has-the-lowest-commission-for-selling-domains": cols(0),
  "sedo-vs-dynadot-vs-afternic": cols(0),
  "is-the-namesilo-marketplace-any-good": cols(0, 3),
  "which-marketplaces-sell-domain-names": cols(1, 0),
  // Search-gap answers (29 December 2026): no buyer-fee column, so every tag goes on the commission cell.
  "sedo-alternatives": cols(0),
  "afternic-and-dan-com-alternatives": cols(0),
};
const srcForUrl = (url: string) => (Object.keys(SRC) as SrcId[]).find((k) => SRC[k].url === url);
/** Commission fact behind each tagged row (for its check date). */
const ROW_RATE: Record<string, NumKey> = {
  Afternic: "afternicBasicNs",
  "Afternic (a GoDaddy brand)": "afternicBasicNs",
  Atom: "atomStandard",
  "Atom (Squadhelp LLC dba Atom)": "atomStandard",
  Dynadot: "dynadotListing",
  "Namecheap Market": "namecheapBuyNow",
  "NameSilo Marketplace": "nsCommission",
  Porkbun: "porkbunMarketplace",
  "Saw.com": "sawSelf",
  Sedo: "sedoStandard",
};
const later = (a?: string, b?: string) => [a ?? "", b ?? ""].sort().at(-1) || undefined;
/**
 * Fee re-check (13 December 2026): a tag's date moves to the answers store's date when its page was re-read then and the
 * page's words still matched (citations/tld_hubs/analysis/namemog-fees-2026-12-13/manifest.jsonl). Rates and statements
 * themselves are unchanged; pages not re-read keep their earlier date.
 */
function refreshTag(name: string, tag: TagInput): TagInput {
  const rateSrc = ROW_RATE[name] ? SRC[N[ROW_RATE[name]].src] : undefined;
  const evidence = Object.fromEntries(
    Object.entries(tag.evidence ?? {}).map(([k, e]) => {
      const id = srcForUrl(e!.url);
      return [k, id && SRC[id].status === 200 ? { ...e!, checked: later(e!.checked, SRC[id].checked)! } : e];
    }),
  ) as TagInput["evidence"];
  return { ...tag, checked: rateSrc?.status === 200 ? later(tag.checked, rateSrc.checked) : tag.checked, evidence };
}
for (const a of ANSWERS) {
  if (!(a.slug in TAGGED_PAGES)) continue;
  a.tagCols = TAGGED_PAGES[a.slug];
  a.rows = a.rows.map((r) => {
    const tag = ROW_TAGS[r.name] && refreshTag(r.name, ROW_TAGS[r.name]);
    if (!tag) return r;
    const extra = Object.values(tag.evidence ?? {}).map((e) => srcForUrl(e!.url)!);
    return { ...r, tag, sources: [...new Set([...r.sources, ...extra])] };
  });
}

/* ------------------------------------------------------------------ fee comparison link (29 December 2026) */
{
  const cost = ANSWERS.find((x) => x.slug === "cost-to-buy-a-domain-someone-already-owns")!;
  const cmp = ANSWERS.find((x) => x.slug === FEES_COMPARED_SLUG)!;
  cost.seeAlso = { href: answerPath(cmp.slug), label: cmp.question };
}

/* ------------------------------------------------------------------ broker comparison link (11 December 2026) */
const brokersPost = BLOG_POSTS.find((p) => p.slug === "premium-domain-brokers-compared")!;
for (const slug of ["where-can-i-sell-my-domain-name", "which-marketplace-has-the-lowest-commission-for-selling-domains", "how-do-i-buy-a-domain-that-is-already-registered", BROKERS_SLUG]) {
  const a = ANSWERS.find((x) => x.slug === slug)!;
  a.seeAlso = { href: blogPostPath(brokersPost.slug), label: brokersPost.title };
}

/** Computed tags per row. Lowest commission compares against the lowest listing rate across the selling pages (LISTING_SET). */
export function answerRowTags(a: Answer): TagSlug[][] {
  if (a.tagCols === undefined) return a.rows.map(() => []);
  return computeTags(a.rows.map((r) => r.tag ?? { who: r.name }), LOWEST_LISTING_PCT);
}

/** Where the badges go (one per cell; a tag on more than half the rows is stated once under the table instead). */
export const answerBadges = (a: Answer): BadgePlan | undefined =>
  a.tagCols === undefined ? undefined : planBadges(answerRowTags(a), a.tagCols, a.rows.map((r) => r.tag?.pct));

/** One sentence per tag that fires on the page's table. */
export const answerTagSummaries = (a: Answer) => (a.tagCols === undefined ? [] : tagSummaries(a.rows.map((r) => r.tag ?? { who: r.name }), answerRowTags(a)));

/** Prompt-study questions not built, with the reason (shown nowhere; kept for the parent report and the gates). */
export const SKIPPED: { id: number; prompt: string; reason: string }[] = [
  {
    id: 196,
    prompt: "Best place to buy a brandable domain under $100?",
    reason: `Needs live listing prices; no marketplace publishes a price distribution, and Atom states only a ${fmt("atomRetailMin")} retail minimum.`,
  },
  {
    id: 199,
    prompt: "Where do I buy domain names at wholesale prices?",
    reason: "No official page states wholesale terms: Atom's wholesale marketplace URL returned HTTP 404 and no other marketplace publishes wholesale pricing.",
  },
];

export function getAnswer(slug: string): Answer | undefined {
  return ANSWERS.find((a) => a.slug === slug);
}

export const answersForPillar = (id: PillarId) => ANSWERS.filter((a) => a.pillar === id);

/** Answers that link up to the page at this path (for the pillar's "Answers" block). */
export function answersForPath(path: string): Answer[] {
  const p = PILLARS.find((x) => x.href === path);
  return p ? answersForPillar(p.id) : [];
}

/** Every source an answer cites (its rows' sources), in first-use order. */
export function answerSources(a: Answer): SrcId[] {
  return [...new Set([...a.rows.flatMap((r) => r.sources), ...(a.noteSources ?? []), ...(a.paysFor?.sources ?? [])])];
}

export const sourceOf = (id: SrcId) => SRC[id];
