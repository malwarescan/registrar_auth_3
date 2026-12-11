/**
 * /answers: one page per distinct marketplace question from the ChatGPT prompt study
 * (citations/tld_hubs/analysis/answer-hubs-2026-12-09/questions-namemog.csv). Rephrasings are merged into one
 * page and listed as FAQs. Every number in the prose is printed by fmt() from lib/answers/facts.ts; the answer
 * sentence may only use the numbers its `uses` list names (plus `derived` values computed here from them).
 * Rows are alphabetical. NameSilo (the operator) gets the same rule as everyone else, Not-verified cells included.
 */
import { N, NOT_VERIFIED, SRC, T, ANSWERS_CHECKED, TAGS_CHECKED, fmt, fmtDate, type NumKey, type SrcId } from "./facts";
import { LOWEST_LISTING_PCT, MARKETPLACES as MP, combined } from "@/lib/tags/marketplace";
import { computeTags, planBadges, tagSummaries, type BadgePlan, type TagCols, type TagInput, type TagSlug } from "@/lib/tags/tags";
import { BLOG_POSTS, blogPostPath } from "@/lib/blog/posts";
import { ALTERNATIVES_GUIDE } from "@/lib/guides/content/alternatives";
import { HISTORY_SLUG, GUIDES } from "@/lib/guides/guides";
import { NAMES_SAW, SAW_DISCLOSURE } from "@/lib/site";

export const ANSWERS_PATH = "/answers";
export const answerPath = (slug: string) => `${ANSWERS_PATH}/${slug}`;

export const ANSWERS_DISCLOSURE =
  "NameMog is run by NameSilo. NameSilo runs the NameSilo Marketplace, its expired-domain auctions and the catch.club backorder service that appear on these pages. They follow the same rule as every other marketplace here: a cell shows a value only when an official page states it, with the date we checked, and otherwise says \"Not verified\".";

/** The page's disclosure: ANSWERS_DISCLOSURE, plus the Saw.com line on pages that list Saw.com. */
export const answerDisclosure = (a: Answer) => (NAMES_SAW.test(JSON.stringify(a)) ? `${ANSWERS_DISCLOSURE} ${SAW_DISCLOSURE}` : ANSWERS_DISCLOSURE);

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
export type EvidenceRow = { name: string; cells: string[]; sources: SrcId[]; tag?: TagInput };
export type AnswerFaq = { q: string; a: string };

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
  /** Columns between the row name and the Checked/Source columns. */
  columns: string[];
  rows: EvidenceRow[];
  /** Pages with marketplace rows only: the cell each tag's badge goes in (index into `cells`; -1 = the row name). */
  tagCols?: TagCols;
  /** "If A → B" routing and limits, shown under the table. */
  notes: string[];
  steps?: { heading: string; items: string[] };
  faqs: AnswerFaq[];
  related: string[];
  /** Optional link to a deeper comparison on the site (rendered under "Full comparison"). */
  seeAlso?: { href: string; label: string };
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
    cells: [`${fmt("nsCommission")}, no separate escrow fees, no minimums or listing fees`, T.nsPayout.value, T.nsBuyerFee.value],
    sources: ["nsBrokerBlog", "nsSellBlog", "nsMarketplace"],
  }),
  namecheapSell: (): EvidenceRow => ({
    name: "Namecheap Market",
    cells: [`${fmt("namecheapBuyNow")} on Buy Now sales; minimum ${NOT_VERIFIED}`, NOT_VERIFIED, NOT_VERIFIED],
    sources: ["namecheapMarketCommission"],
  }),
  porkbunSell: (): EvidenceRow => ({
    name: "Porkbun",
    cells: [`${fmt("porkbunMarketplace")} on marketplace sales; minimum ${NOT_VERIFIED}`, NOT_VERIFIED, NOT_VERIFIED],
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

const SELL_COLUMNS = ["Seller commission", "Payout", "Buyer fee"];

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
const keep = (pctKey: NumKey) => EXAMPLE_SALE * (1 - N[pctKey].n / 100);
const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

/* ------------------------------------------------------------------ pages */

export const ANSWERS: Answer[] = [
  {
    slug: "where-can-i-sell-my-domain-name",
    question: "Where can I sell my domain name?",
    metaTitle: "Where Can I Sell My Domain Name? Marketplace Commissions Compared",
    metaDescription:
      "Seller commissions, payouts and buyer fees at Afternic, Atom, Dynadot, NameSilo Marketplace and Sedo, from each marketplace's own pages, with the date we checked them.",
    pillar: "sell",
    promptIds: [183],
    uses: ["porkbunMarketplace", "nsCommission", "atomStandard", "sawSelf", "dynadotListing", "sedoStandard", "afternicBasicNs", "afternicBoost"],
    answer: `List it where you pay only when it sells. Seller commissions as of ${DATE}: ${fmt("porkbunMarketplace")} at Porkbun, ${fmt("nsCommission")} at NameSilo Marketplace (no escrow, listing or minimum fee) and Atom Standard (no listing fee), ${fmt("sawSelf")} at Saw.com, ${fmt("dynadotListing")} at Dynadot (no listing fee) and Namecheap, ${fmt("sedoStandard")} at Sedo (no minimum fee on .com) and ${fmt("afternicBasicNs")} to ${fmt("afternicBoost")} at Afternic.`,
    tableHeading: "Marketplace fees, from each marketplace's own pages",
    tableCaption: `Seller commission, payout and buyer fee per marketplace, checked ${DATE}. "Not verified" means no official page we could fetch states the value.`,
    columns: SELL_COLUMNS,
    rows: [ROW.afternicSell(), ROW.atomSell(), ROW.danSell(), ROW.dynadotSell(), ROW.flippaSell(), ROW.godaddyAuctionsSell(), ROW.namecheapSell(), ROW.namesiloSell(), ROW.porkbunSell(), ROW.sawSell(), ROW.sedoSell()],
    notes: [
      `If the lowest rate matters most, Porkbun states ${fmt("porkbunMarketplace")}, and NameSilo Marketplace and Atom's Standard listing ${fmt("nsCommission")}. If partner reach matters more, Afternic states ${fmt("afternicPartners")}+ distribution partners and Sedo ${fmt("sedoPartners")}+; NameSilo's partner distribution is ${NOT_VERIFIED}.`,
      `If you already have a buyer, a payment link costs less than a listing: Dynadot's Pay Link is ${fmt("dynadotPayLink")}, and Atom's seller terms put AtomPay at ${fmt("atomPay")}. Escrow.com charges ${fmt("escrowT1Pct")} (minimum ${fmt("escrowT1Min")}) up to ${fmt("escrowT1Max")}, split as the two parties agree.`,
    ],
    faqs: [
      {
        q: "What websites let you sell a domain name?",
        a: `Afternic, Atom, Dynadot, NameSilo Marketplace and Sedo publish their seller commissions: ${fmt("nsCommission")} at NameSilo and Atom Standard, ${fmt("dynadotListing")} at Dynadot, ${fmt("sedoStandard")} at Sedo and ${fmt("afternicBasicNs")} to ${fmt("afternicBoost")} at Afternic. Dan.com now redirects to Afternic.`,
      },
      {
        q: "Can I list the same domain on more than one marketplace?",
        a: `Usually, except under exclusive terms. Atom's Premium listings are exclusive and need ${fmt("atomPremiumNoticeDays")} days' notice to remove, while its Standard and Plus listings are non-exclusive. Check each marketplace's seller terms before cross-listing, and remove the other listings once the name sells.`,
      },
      {
        q: "Is NameSilo Marketplace the place to sell?",
        a: `It states ${fmt("nsCommission")}, above Porkbun's ${fmt("porkbunMarketplace")} and level with Atom Standard, with payouts by PayPal, account funds or wire. But no NameSilo page we could read states partner distribution or payout timing, while Afternic states ${fmt("afternicPartners")}+ partners. If reach matters more than rate, Afternic or Sedo may suit better.`,
      },
    ],
    related: ["which-marketplace-has-the-lowest-commission-for-selling-domains", "sedo-vs-dynadot-vs-afternic", "is-the-namesilo-marketplace-any-good"],
    datePublished: ANSWERS_CHECKED,
    dateModified: ANSWERS_CHECKED,
  },
  {
    slug: "which-marketplace-has-the-lowest-commission-for-selling-domains",
    question: "Which marketplace has the lowest commission for selling domains?",
    metaTitle: "Lowest Domain Marketplace Commission: Listing, Premium and Buyer-Found Rates",
    metaDescription:
      "The lowest stated seller commission among Afternic, Atom, Dynadot, NameSilo Marketplace and Sedo, plus premium-network and buyer-found rates, from official fee pages.",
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
      `A lower rate with less reach can earn less than a higher rate that sells the name. NameSilo's partner distribution is ${NOT_VERIFIED}; Afternic states ${fmt("afternicPartners")}+ partners and Sedo ${fmt("sedoPartners")}+.`,
    ],
    faqs: [
      {
        q: "Which marketplace has the cheapest fees for selling premium domains?",
        a: `Of the published premium rates, Afternic keeps its standard ${fmt("afternicBasicNs")} to ${fmt("afternicBoost")} in its Premium Network, Atom's Premium listings cost ${fmt("atomPremiumLow")} to ${fmt("atomPremiumHigh")} by sale price, and SedoMLS sales cost ${fmt("sedoMls")}. NameSilo and Dynadot state no separate premium tier.`,
      },
      {
        q: "Is a 7.5% commission always cheaper than 15%?",
        a: `Per sale, yes, but only if the name sells. A marketplace that shows the name to more buyers can sell it sooner or for more. NameSilo's distribution is ${NOT_VERIFIED}, while Afternic states ${fmt("afternicPartners")}+ partner sites, so weigh reach against the rate.`,
      },
      {
        q: "What does it cost to sell to a buyer I found myself?",
        a: `A payment link avoids the listing rate: Dynadot's Pay Link is ${fmt("dynadotPayLink")} and Atom's seller terms put AtomPay at ${fmt("atomPay")}. Escrow.com is another route at ${fmt("escrowT1Pct")} (minimum ${fmt("escrowT1Min")}) up to ${fmt("escrowT1Max")}, paid by whichever side the two agree.`,
      },
    ],
    related: ["where-can-i-sell-my-domain-name", "sedo-vs-dynadot-vs-afternic", "is-the-namesilo-marketplace-any-good"],
    datePublished: ANSWERS_CHECKED,
    dateModified: ANSWERS_CHECKED,
  },
  {
    slug: "sedo-vs-dynadot-vs-afternic",
    question: "Sedo vs Dynadot vs Afternic: where should I sell?",
    metaTitle: "Sedo vs Dynadot vs Afternic: Commission, Payout and Reach",
    metaDescription: `Sedo, Dynadot and Afternic compared on seller commission, what you keep on a ${usd(EXAMPLE_SALE)} sale, payouts and partner reach, from their own pages.`,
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
      `If you want the most kept per sale, Dynadot's ${fmt("dynadotListing")} is the lowest of the three. If you want the widest distribution, Afternic states ${fmt("afternicPartners")}+ partners and Sedo ${fmt("sedoPartners")}+; Dynadot's partner reach is ${NOT_VERIFIED}.`,
      `If your domain can point to GoDaddy Aftermarket nameservers, Afternic Basic drops to ${fmt("afternicBasicNs")}, the same as Sedo's standard rate. If the name sells through SedoMLS, Sedo charges ${fmt("sedoMls")} instead.`,
    ],
    faqs: [
      {
        q: "Is Afternic or Sedo cheaper for sellers?",
        a: `At the default rates Sedo is cheaper: ${fmt("sedoStandard")} against Afternic Basic's ${fmt("afternicBasic")}. With GoDaddy Aftermarket nameservers, Afternic Basic is also ${fmt("afternicBasicNs")}. A Sedo sale through its SedoMLS network costs ${fmt("sedoMls")}, and Sedo charges no minimum fee on .com.`,
      },
      {
        q: "How does Dynadot pay sellers?",
        a: `Dynadot puts sale proceeds in the account's Sales Balance, and the seller requests a payout from the account. Dynadot says PayPal may add a fee that is deducted from the payout. Its payout timing is ${NOT_VERIFIED} on the pages we checked.`,
      },
      {
        q: "What happened to Dan.com?",
        a: `Dan.com now answers with a permanent redirect (HTTP 301) to Afternic, and Afternic describes itself as a GoDaddy brand. Sellers who listed on Dan.com should check their listings and rates on Afternic, where the standard rates are ${fmt("afternicBasic")} Basic and ${fmt("afternicBoost")} Boost.`,
      },
    ],
    related: ["where-can-i-sell-my-domain-name", "which-marketplace-has-the-lowest-commission-for-selling-domains", "is-the-namesilo-marketplace-any-good"],
    datePublished: ANSWERS_CHECKED,
    dateModified: ANSWERS_CHECKED,
  },
  {
    slug: "is-the-namesilo-marketplace-any-good",
    question: "Is the NameSilo Marketplace any good?",
    metaTitle: "Is the NameSilo Marketplace Any Good? Fees, Payouts and Gaps",
    metaDescription:
      "The NameSilo Marketplace's seller commission and payouts against Afternic, Atom, Dynadot and Sedo, with what NameSilo's own pages do not state.",
    pillar: "sell",
    promptIds: [198],
    uses: ["nsCommission", "atomStandard", "porkbunMarketplace", "afternicPartners", "sedoPartners"],
    answer: `On fees, the NameSilo Marketplace is near the lowest stated listing rate: sellers pay ${fmt("nsCommission")} with no separate escrow fees and no minimums or listing fees, checked ${DATE}, the same rate as Atom's Standard listing at ${fmt("atomStandard")} and above Porkbun's ${fmt("porkbunMarketplace")}. For partner reach, Afternic states ${fmt("afternicPartners")}+ partners and Sedo ${fmt("sedoPartners")}+.`,
    tableHeading: "NameSilo Marketplace against four other marketplaces",
    tableCaption: `Seller commission, payout methods and stated partner reach, checked ${DATE}. NameSilo runs NameMog; its row follows the same rule as the others.`,
    columns: ["Seller commission", "Payout", "Partner reach", "Buyer fee"],
    rows: [
      {
        name: "Afternic",
        cells: [`${fmt("afternicBasicNs")} to ${fmt("afternicBoost")}; ${fmt("afternicMin")} minimum`, T.afternicPayout.value, `${fmt("afternicPartners")}+ distribution partners`, T.afternicBuyerFee.value],
        sources: ["afternicSell", "afternicFastTransfer", "afternicAbout"],
      },
      {
        name: "Atom",
        cells: [`${fmt("atomStandard")} Standard to ${fmt("atomPremiumHigh")} Premium`, T.atomPayout.value, "Listings syndicated to partner registrars and platforms (count not stated)", T.atomBuyerFee.value],
        sources: ["atomSellerTerms", "atomBuyerTerms"],
      },
      {
        name: "Dynadot",
        cells: [`${fmt("dynadotListing")}`, T.dynadotPayout.value, NOT_VERIFIED, T.dynadotBuyerFee.value],
        sources: ["dynadotMarket", "dynadotPayout"],
      },
      {
        name: "NameSilo Marketplace",
        cells: [`${fmt("nsCommission")}, no separate escrow fees, no minimums or listing fees`, T.nsPayout.value, T.nsReach.value, T.nsBuyerFee.value],
        sources: ["nsBrokerBlog", "nsSellBlog", "nsMarketplace"],
      },
      {
        name: "Sedo",
        cells: [`${fmt("sedoStandard")} standard, ${fmt("sedoMls")} via SedoMLS`, T.sedoPayout.value, `More than ${fmt("sedoPartners")} international partners`, T.sedoBuyerFee.value],
        sources: ["sedoMls", "sedoPayouts", "sedoSell", "sedoBuyerCost"],
      },
    ],
    notes: [
      `Who it suits: sellers whose names are already registered at NameSilo and who want the lowest stated rate (${fmt("nsCommission")}) with payouts by PayPal, account funds or wire.`,
      `Who it doesn't suit: sellers who need stated reach beyond one marketplace, or a stated payout time. NameSilo's partner distribution, payout timing and buyer fees are ${NOT_VERIFIED}. Afternic states ${fmt("afternicPartners")}+ partners; Sedo states ${fmt("sedoPartners")}+.`,
      `NameSilo's older selling guide gives a commission range ${T.nsOlderRange.value}; no NameSilo page we could read says when the lower rate applies, so only ${fmt("nsCommission")} is used here.`,
    ],
    faqs: [
      {
        q: "What does the NameSilo Marketplace charge sellers?",
        a: `NameSilo's own blog states that sellers pay ${fmt("nsCommission")} with no separate escrow fees, and its Marketplace support page states "No minimums or listing fees". Buyer fees are ${NOT_VERIFIED}.`,
      },
      {
        q: "How do NameSilo Marketplace sellers get paid?",
        a: `NameSilo's selling guide lists three payout methods: PayPal, account funds or wire transfer. How long a payout takes is ${NOT_VERIFIED}. Sedo, for comparison, says it sends sale money once it has confirmed the change of ownership.`,
      },
      {
        q: "Is NameMog independent of NameSilo?",
        a: `No. NameMog is run by NameSilo, which operates the NameSilo Marketplace. That is why NameSilo's row keeps its Not-verified cells and this page names marketplaces that state more reach, such as Afternic with ${fmt("afternicPartners")}+ partners and Sedo with ${fmt("sedoPartners")}+.`,
      },
    ],
    related: ["where-can-i-sell-my-domain-name", "which-marketplace-has-the-lowest-commission-for-selling-domains", "sedo-vs-dynadot-vs-afternic"],
    datePublished: ANSWERS_CHECKED,
    dateModified: ANSWERS_CHECKED,
  },
  {
    slug: "how-do-i-buy-a-domain-that-is-already-registered",
    question: "How do I buy a domain that is already registered?",
    metaTitle: "How to Buy a Domain That Is Already Registered: Routes and Fees",
    metaDescription:
      "Find out whether a registered domain is for sale, then buy it through a marketplace, a broker or escrow. Buyer fees at Escrow.com, Sedo, Atom, Afternic and NameSilo, with check dates.",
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
        cells: [`${NOT_VERIFIED} (no buyer fee stated); a same-day cancellation of an outright purchase costs ${fmt("atomCancelFee")}`, "Seller: commission taken from the sale price"],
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
        sources: ["sawFeeSchedule"],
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
        q: "Should I use a broker to buy a registered domain?",
        a: `A broker helps when the owner is unknown or not answering, and it hides your identity. It costs more than a listing: Sedo's buyer-side brokerage is ${fmt("sedoBuyerBrokerPct")} on top of the price plus a ${fmt("sedoBuyerBrokerFee")} fee you lose if no deal is reached.`,
      },
    ],
    related: ["which-marketplaces-sell-domain-names", "where-can-i-buy-expired-or-aged-domains", "where-can-i-sell-my-domain-name"],
    datePublished: ANSWERS_CHECKED,
    dateModified: ANSWERS_CHECKED,
  },
  {
    slug: "which-marketplaces-sell-domain-names",
    question: "Which marketplaces sell domain names?",
    metaTitle: "Which Marketplaces Sell Domain Names? Buyer and Seller Fees",
    metaDescription:
      "Domain marketplaces with official fee pages (Afternic, Atom, Dynadot, NameSilo Marketplace, Sedo), what buyers and sellers pay at each, and which ones we could not verify.",
    pillar: "buy",
    promptIds: [182, 192, 200],
    uses: ["nsCommission", "afternicBoost"],
    answer: `Afternic (a GoDaddy brand that dan.com now redirects to), Atom, Dynadot, NameSilo Marketplace and Sedo publish their fees on official pages; listing commissions run from ${fmt("nsCommission")} to ${fmt("afternicBoost")}. Checked ${DATE}, only Sedo states what a buyer pays on its standard marketplace: the agreed price and nothing more. GoDaddy Auctions and Flippa are Not verified.`,
    tableHeading: "Domain marketplaces: buyer fee and seller commission",
    tableCaption: `Checked ${DATE}. Alphabetical. "Not verified" means no official page we could fetch states the value.`,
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
      { name: "GoDaddy Auctions", cells: [NOT_VERIFIED, T.godaddyAuctions.value, `${NOT_VERIFIED} (page returned HTTP 403)`], sources: ["godaddyAuctions"] },
      {
        name: "NameSilo Marketplace",
        cells: [T.nsBuyerFee.value, `${fmt("nsCommission")}, no minimums or listing fees`, "Also runs expired-domain auctions; partner reach Not verified"],
        sources: ["nsBrokerBlog", "nsExpiredAuctions", "nsSellBlog", "nsMarketplace"],
      },
      {
        name: "Sedo",
        cells: [T.sedoBuyerFee.value, `${fmt("sedoStandard")} (${fmt("sedoMls")} via SedoMLS)`, `More than ${fmt("sedoPartners")} international partners`],
        sources: ["sedoBuyerCost", "sedoMls", "sedoSell"],
      },
    ],
    notes: [
      `If you are buying one name, search several marketplaces: Afternic and Sedo syndicate listings to partner sites (${fmt("afternicPartners")}+ and ${fmt("sedoPartners")}+), so the same name can appear on a registrar's search page too.`,
      `If you plan to resell (flip), count both sides: the price you pay plus the seller commission when you sell, ${fmt("nsCommission")} to ${fmt("afternicBoost")} on these marketplaces, plus renewals while you hold the name.`,
    ],
    faqs: [
      {
        q: "Which domain marketplaces suit investors in 2026?",
        a: `Investors usually list on more than one. Afternic and Sedo state the widest partner networks (${fmt("afternicPartners")}+ and ${fmt("sedoPartners")}+); Porkbun states the lowest listing rate at ${fmt("porkbunMarketplace")}, NameSilo Marketplace and Atom Standard ${fmt("nsCommission")}; Dynadot and NameSilo also run expired-domain auctions for buying stock.`,
      },
      {
        q: "Where can I flip domains?",
        a: `Buy where expired or listed names are sold and resell on a marketplace with reach. Your margin is the resale price minus the purchase price, the commission (${fmt("nsCommission")} to ${fmt("afternicBoost")} here) and every renewal year. Sell-through rates are not published on these pages.`,
      },
      {
        q: "Do buyers pay a fee on domain marketplaces?",
        a: `Sedo says buyers on its standard marketplace pay only the agreed price, plus a ${fmt("sedoExpressPct")} express fee over ${fmt("sedoExpressOver")} USD/EUR/GBP by card, PayPal or Alipay. Afternic, Atom, Dynadot and NameSilo state no buyer fee on the pages we checked, so theirs are ${NOT_VERIFIED}.`,
      },
    ],
    related: ["how-do-i-buy-a-domain-that-is-already-registered", "where-can-i-buy-expired-or-aged-domains", "where-can-i-sell-my-domain-name"],
    datePublished: ANSWERS_CHECKED,
    dateModified: ANSWERS_CHECKED,
  },
  {
    slug: "where-can-i-buy-expired-or-aged-domains",
    question: "Where can I buy expired or aged domains?",
    metaTitle: "Where to Buy Expired or Aged Domains: Auctions, Backorders and Timelines",
    metaDescription:
      "Expired-domain auctions at NameSilo and Dynadot, catch.club backorders and the GoDaddy Auctions check, with each one's cost and timeline from official pages, and Google's expired domain abuse policy.",
    pillar: "expired",
    promptIds: [185, 188, 189],
    uses: ["nsExpiredStart", "nsExpiredEnd", "dynadotExpiredPayHours", "catchClubPct"],
    answer: `Registrars auction expired domains before deletion, and backorder services catch them when they drop. Checked ${DATE}: NameSilo runs expired auctions from day ${fmt("nsExpiredStart")} to day ${fmt("nsExpiredEnd")} after expiry, Dynadot's winner pays the bid plus renewal within ${fmt("dynadotExpiredPayHours")} hours, and catch.club charges ${fmt("catchClubPct")} plus registration on a caught backorder. GoDaddy Auctions is Not verified.`,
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
          `${NOT_VERIFIED} (no fee stated on the FAQ)`,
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
        q: "Is GoDaddy Auctions the place to buy expired domains?",
        a: `We could not check it: auctions.godaddy.com returned a bot challenge (HTTP 403) on ${DATE}, so its fees and rules are ${NOT_VERIFIED} here. NameSilo and Dynadot publish their expired-auction rules, and catch.club publishes its ${fmt("catchClubPct")} backorder commission.`,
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
    related: ["which-marketplaces-sell-domain-names", "how-do-i-buy-a-domain-that-is-already-registered", "where-can-i-sell-my-domain-name"],
    datePublished: ANSWERS_CHECKED,
    dateModified: ANSWERS_CHECKED,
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
  "where-can-i-sell-my-domain-name": cols(0, 2),
  "which-marketplace-has-the-lowest-commission-for-selling-domains": cols(0),
  "sedo-vs-dynadot-vs-afternic": cols(0),
  "is-the-namesilo-marketplace-any-good": cols(0, 3),
  "which-marketplaces-sell-domain-names": cols(1, 0),
};
const srcForUrl = (url: string) => (Object.keys(SRC) as SrcId[]).find((k) => SRC[k].url === url);
for (const a of ANSWERS) {
  if (!(a.slug in TAGGED_PAGES)) continue;
  a.tagCols = TAGGED_PAGES[a.slug];
  a.dateModified = TAGS_CHECKED;
  a.rows = a.rows.map((r) => {
    const tag = ROW_TAGS[r.name];
    if (!tag) return r;
    const extra = Object.values(tag.evidence ?? {}).map((e) => srcForUrl(e!.url)!);
    return { ...r, tag, sources: [...new Set([...r.sources, ...extra])] };
  });
}

/* ------------------------------------------------------------------ broker comparison link (11 December 2026) */
const brokersPost = BLOG_POSTS.find((p) => p.slug === "premium-domain-brokers-compared")!;
for (const slug of ["where-can-i-sell-my-domain-name", "which-marketplace-has-the-lowest-commission-for-selling-domains", "how-do-i-buy-a-domain-that-is-already-registered"]) {
  const a = ANSWERS.find((x) => x.slug === slug)!;
  a.seeAlso = { href: blogPostPath(brokersPost.slug), label: brokersPost.title };
  a.dateModified = brokersPost.datePublished;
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
  return [...new Set(a.rows.flatMap((r) => r.sources))];
}

export const sourceOf = (id: SrcId) => SRC[id];
