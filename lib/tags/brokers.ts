/**
 * Verified inputs for the broker row tags on the premium-domain-brokers post (TAGS-SPEC, 11 December 2026).
 *
 * Every statement tag carries the broker page's exact words and the date it was read with a plain GET:
 * citations/tld_hubs/analysis/namemog-brokers-2026-12-11/manifest.jsonl (raw HTML + sha256) and quote-check.json.
 * Each quote is also a part of its source's `quote` in data/blog-facts.json (scripts/qa-tags.tsx checks both).
 * Saw.com's pages refused the plain GET on 11 December 2026, so its rows use the fee schedule read on 8 December 2026
 * (namemog-compare-2026-12-08/manifest.json); GoDaddy's broker pages, DomainAgents' acquisition page and Westmore's
 * pages supported no value, so their rows carry no tag and blank cells.
 */
import { FACTS, type SourceId } from "@/lib/blog/facts";
import type { TagEvidence, TagInput, TagSlug } from "./tags";

const B = FACTS.brokers;
const P = FACTS.premiumBrokers;

/** A statement from one of the post's sources: the quote must be part of that source's recorded quote. */
export function ev(id: SourceId, quote: string): TagEvidence {
  const s = FACTS.sources[id] as { url: string; checked: string; quote?: string };
  return { url: s.url, quote, checked: s.checked };
}

/** The broker statements every tag on the post is computed from. */
export const BROKER_EVIDENCE = {
  // Confidential acquisition: the page says the owner is approached without the buyer's identity.
  atomAnon: ev("pbAtomBroker", "You can stay anonymous through the whole deal"),
  brannansAnon: ev("pbBrannansBuy", "Your identity stays confidential from start to finish."),
  discreetAnon: ev("pbDiscreetBuy", "The owner deals with us, and your identity is not disclosed without your authorisation."),
  dynadotAnon: ev("pbDynadotBuy", "Your identity will remain anonymous unless you specify otherwise."),
  gritAnon: ev("pbGritBuy", "Our firm offers a stealth acquisition service where we reach out to a domain owner on your behalf"),
  // Saw.com: its /buy-domain FAQ as rendered by its site source (commit 67e3e18, 12 December 2026; saw.com refuses plain GETs).
  sawAnon: ev("sawBuyDomain", "Brokers typically contact the owner as SAW.com representing a client"),
  moAnon: ev("pbMoBuy", "Your identity will remain anonymous and private throughout the negotiation process and the transaction's closing."),
  ninjaAnon: ev("pbNameNinja", "Our carefully-honed stealth acquisition services"),
  sedoAnon: ev("pbSedoBroker", "You remain anonymous throughout negotiations."),
  snaggedAnon: ev("pbSnagged", "Your identity remains confidential during negotiations."),
  vpnAnon: ev("pbVpnStealth", "A stealth domain broker buys a domain on your behalf without telling the owner who the buyer is."),
  // No retainer or upfront fee.
  discreetNoRetainer: ev("pbDiscreetFees", "There is no retainer and no fee to enquire, discuss a name or start the work."),
  discreetSellNoFee: ev("pbDiscreetSell", "There is no fee to send an enquiry, none to discuss a name, and none unless a sale completes."),
  lumisNoRetainer: ev("pbLumisAbout", "There's only a fee after your domain is secured. With no retainer, we depend on the success of the deal."),
  moNoUpfront: ev("pbMoBuy", "Zero risk, no upfront costs, and only pay for success!"),
  moSellNoUpfront: ev("pbMoSell", "That means you pay nothing unless we are successful."),
  sedoSellNoUpfront: ev("pbSedoBroker", "No upfront fees"),
  vpnNoUpfront: ev("pbVpnBroker", "No upfront cost."),
  // No minimum fee (Sedo: Category I extensions such as .com).
  sedoNoMinimum: ev("pbSedoPrice", "Top Level Domains (TLD) - Category I No minimum fee"),
  // No listing fee (Atom Plus listings include its brokerage service).
  atomPlusNoListing: ev("pbAtomListings", "No listing fees & a flat 15% commission when one of your Plus domains sell"),
  // Published fees: the commission as a number on the broker's own page.
  atomFee: ev("pbAtomBroker", "If we land the domain, we charge 10% on top."),
  atomPlusFee: ev("pbAtomListings", "No listing fees & a flat 15% commission when one of your Plus domains sell"),
  brannansFee: ev("pbBrannansBuy", "$69.99 per domain + 15% commission."),
  discreetFee: ev("pbDiscreetFees", "Ours is 12.5% of the sale price, due only when a sale completes."),
  dynadotFee: ev("pbDynadotBuy", "Dynadot's commission fee is 10% of a successful sale (with a $50 minimum regardless of the final sale price)."),
  dynadotSellFee: ev("pbDynadotSell", "Our commission rate for inbound seller brokerage is 10%, with a minimum fee of $50, regardless of the final sale price."),
  moFee: ev("pbMoBuy", "Our fee for a successful sale is typically 10% of the final acquisition price, with a minimum of $2,500."),
  moSellFee: ev("pbMoSell", "Our commission is 15% of the final sale price, with a $1,000 minimum."),
  sawBuyerFee: ev("sawFeeSchedule", "Buyer Brokerage Services 15% of the sale price +$19.99 consultative fee or $500"),
  sawSellerFee: ev("sawFeeSchedule", "Premium Brokerage Services 15% of the sale price or $250"),
  sedoFee: ev("pbSedoBroker", "$99: One-time, non-refundable fee upon acceptance of your request"),
  sedoSellFee: ev("pbSedoTerms", "you will be presented with Exclusive Brokerage Agreement for a minimum period of six (6) months"),
  vpnFee: ev("pbVpnBroker", "Commission of 15%–35% of the transaction price (minimum $5,000), varying with deal size — premium transactions are typically 15% — due at closing through Escrow.com."),
  // Buyer-side and seller-side: the page says it acquires domains for buyers or sells them for owners.
  domainAgentsBoth: ev("pbDomainAgents", "Our brokers simplify the process by helping buyers and sellers stay focused on the negotiation."),
  gritSell: ev("pbGritSell", "We have full time researchers that identify all potential buyers for a domain."),
  hilcoBoth: ev("pbHilco", "HDA invests in and advises on the sale and acquisition of category and exact-match .com domain names."),
  lumisBuy: ev("pbLumisFaq", "Lumis is a domain buyer broker."),
  ninjaBuy: ev("pbNameNinja", "Our primary service is domain name acquisition (as domain buyer brokers)"),
  brannansSell: ev("pbBrannansSell", "negotiate the sale on your behalf"),
  atomSell: ev("pbAtomListings", "Access to our brokerage service, with sales assistance from our expert team"),
  discreetSell: ev("pbDiscreetSell", "12.5% commission on the sale price, agreed before we begin."),
  snaggedBoth: ev("pbSnagged", "helps entrepreneurs, startups and businesses buy and sell premium domain names."),
  vpnSell: ev("pbVpnBroker", "Sell your premium domain with expert broker representation."),
} as const;

const E = BROKER_EVIDENCE;
type Ev = Partial<Record<Exclude<TagSlug, "lowest-commission">, TagEvidence>>;

/** One broker: its buyer-side and seller-side commission (for summaries) and the statements behind each side. */
type Broker = {
  who: string;
  buyerPct?: number;
  buyerPctText?: string;
  buyerChecked?: string;
  sellerPct?: number;
  sellerPctText?: string;
  sellerChecked?: string;
  buyer?: Ev;
  seller?: Ev;
  sides?: Ev;
};

const checked = (id: SourceId) => FACTS.sources[id].checked;

/** Every broker on the post, alphabetical (the order of every broker table). */
export const BROKERS = {
  atom: {
    who: "Atom",
    buyerPct: B.atomBuyer.pct,
    buyerChecked: checked("pbAtomBroker"),
    sellerPct: FACTS.sell.atomPlusPct.value,
    sellerPctText: `Plus listings ${FACTS.sell.atomPlusPct.value}%`,
    sellerChecked: checked("pbAtomListings"),
    buyer: { "confidential-acquisition": E.atomAnon, "published-fees": E.atomFee },
    seller: { "no-listing-fee": E.atomPlusNoListing, "published-fees": E.atomPlusFee },
    sides: { "buyer-side": E.atomFee, "seller-side": E.atomSell },
  },
  brannans: {
    who: "Brannans",
    buyerPct: B.brannansBuyer.pct,
    buyerChecked: checked("pbBrannansBuy"),
    buyer: { "confidential-acquisition": E.brannansAnon, "published-fees": E.brannansFee },
    sides: { "buyer-side": E.brannansFee, "seller-side": E.brannansSell },
  },
  discreet: {
    who: "DiscreetBroker",
    buyerPct: P.discreet.pct,
    buyerChecked: checked("pbDiscreetFees"),
    sellerPct: P.discreet.pct,
    sellerChecked: checked("pbDiscreetSell"),
    buyer: { "no-retainer": E.discreetNoRetainer, "confidential-acquisition": E.discreetAnon, "published-fees": E.discreetFee },
    seller: { "no-retainer": E.discreetSellNoFee, "published-fees": E.discreetSell },
    sides: { "buyer-side": E.discreetAnon, "seller-side": E.discreetSell },
  },
  dynadot: {
    who: "Dynadot",
    buyerPct: B.dynadotBuyer.pct,
    buyerChecked: checked("pbDynadotBuy"),
    sellerPct: B.dynadotSeller.pct,
    sellerPctText: `${B.dynadotSeller.pct}% inbound, ${B.dynadotSeller.outboundPct}% outbound`,
    sellerChecked: checked("pbDynadotSell"),
    buyer: { "confidential-acquisition": E.dynadotAnon, "published-fees": E.dynadotFee },
    seller: { "published-fees": E.dynadotSellFee },
    sides: { "buyer-side": E.dynadotFee, "seller-side": E.dynadotSellFee },
  },
  domainAgents: { who: "DomainAgents", sides: { "buyer-side": E.domainAgentsBoth, "seller-side": E.domainAgentsBoth } },
  godaddy: { who: "GoDaddy Domain Broker Service" },
  grit: {
    who: "Grit Brokerage",
    buyer: { "confidential-acquisition": E.gritAnon },
    sides: { "buyer-side": E.gritAnon, "seller-side": E.gritSell },
  },
  hilco: { who: "Hilco Digital Assets", sides: { "buyer-side": E.hilcoBoth, "seller-side": E.hilcoBoth } },
  lumis: { who: "Lumis", buyer: { "no-retainer": E.lumisNoRetainer }, sides: { "buyer-side": E.lumisBuy } },
  mediaOptions: {
    who: "MediaOptions",
    buyerPct: B.mediaOptionsBuyer.pct,
    buyerPctText: `typically ${B.mediaOptionsBuyer.pct}%`,
    buyerChecked: checked("pbMoBuy"),
    sellerPct: B.mediaOptionsSeller.pct,
    sellerChecked: checked("pbMoSell"),
    buyer: { "no-retainer": E.moNoUpfront, "confidential-acquisition": E.moAnon, "published-fees": E.moFee },
    seller: { "no-retainer": E.moSellNoUpfront, "published-fees": E.moSellFee },
    sides: { "buyer-side": E.moFee, "seller-side": E.moSellFee },
  },
  nameNinja: { who: "Name Ninja", buyer: { "confidential-acquisition": E.ninjaAnon }, sides: { "buyer-side": E.ninjaBuy } },
  saw: {
    who: "Saw.com",
    buyerPct: B.sawBuyer.pct,
    buyerPctText: `${B.sawBuyer.pct}% plus $${B.sawBuyer.consultFee}`,
    buyerChecked: checked("sawFeeSchedule"),
    sellerPct: B.sawSeller.pct,
    sellerChecked: checked("sawFeeSchedule"),
    buyer: { "confidential-acquisition": E.sawAnon, "published-fees": E.sawBuyerFee },
    seller: { "published-fees": E.sawSellerFee },
    sides: { "buyer-side": E.sawBuyerFee, "seller-side": E.sawSellerFee },
  },
  sedo: {
    who: "Sedo",
    buyerPct: B.sedoBuyer.pct,
    buyerChecked: checked("pbSedoBroker"),
    sellerPct: B.sedoSeller.pct,
    sellerChecked: checked("pbSedoBroker"),
    buyer: { "no-minimum": E.sedoNoMinimum, "confidential-acquisition": E.sedoAnon, "published-fees": E.sedoFee },
    seller: { "no-minimum": E.sedoNoMinimum, "no-retainer": E.sedoSellNoUpfront, "published-fees": E.sedoSellFee },
    sides: { "buyer-side": E.sedoFee, "seller-side": E.sedoSellFee },
  },
  snagged: { who: "Snagged", buyer: { "confidential-acquisition": E.snaggedAnon }, sides: { "buyer-side": E.snaggedBoth, "seller-side": E.snaggedBoth } },
  vpn: {
    who: "VPN.com",
    buyerPct: P.vpn.pctLow,
    buyerPctText: `${P.vpn.pctLow}% to ${P.vpn.pctHigh}%`,
    buyerChecked: checked("pbVpnBroker"),
    sellerPct: P.vpn.pctLow,
    sellerPctText: `${P.vpn.pctLow}% to ${P.vpn.pctHigh}%`,
    sellerChecked: checked("pbVpnBroker"),
    buyer: { "no-retainer": E.vpnNoUpfront, "confidential-acquisition": E.vpnAnon, "published-fees": E.vpnFee },
    seller: { "no-retainer": E.vpnNoUpfront, "published-fees": E.vpnFee },
    sides: { "buyer-side": E.vpnAnon, "seller-side": E.vpnSell },
  },
  westmore: { who: "Westmore" },
} satisfies Record<string, Broker>;

export type BrokerKey = keyof typeof BROKERS;

/** Rows of the buyer-side table (all 16 brokers) and the seller-side table (brokers with a seller-side fact). */
export const BUYER_KEYS: BrokerKey[] = ["atom", "brannans", "discreet", "dynadot", "domainAgents", "godaddy", "grit", "hilco", "lumis", "mediaOptions", "nameNinja", "saw", "sedo", "snagged", "vpn", "westmore"];
export const SELLER_KEYS: BrokerKey[] = ["atom", "brannans", "discreet", "dynadot", "mediaOptions", "saw", "sedo", "snagged", "vpn"];

const scopeSedo = (b: Broker): TagInput["scope"] => (b.who === "Sedo" ? { "no-minimum": ".com and other Category I extensions" } : undefined);

/** Tag input for a broker's buyer-side row: its buyer commission and buyer statements. */
export function buyerInput(k: BrokerKey): TagInput {
  const b: Broker = BROKERS[k];
  return { who: b.who, pct: b.buyerPct, pctText: b.buyerPctText, checked: b.buyerChecked, evidence: b.buyer, scope: scopeSedo(b) };
}

/** Tag input for a broker's seller-side row. */
export function sellerInput(k: BrokerKey): TagInput {
  const b: Broker = BROKERS[k];
  return { who: b.who, pct: b.sellerPct, pctText: b.sellerPctText, checked: b.sellerChecked, evidence: b.seller, scope: scopeSedo(b) };
}

/**
 * Inputs for the sides table: one list for the buyer-side tag (summaries print the buyer commission) and one for the
 * seller-side tag (they print the seller commission). No lowest-commission here: the table compares sides, not rates.
 */
export function sideInputs(k: BrokerKey): { buyer: TagInput; seller: TagInput } {
  const b: Broker = BROKERS[k];
  const pick = (slug: "buyer-side" | "seller-side") => (b.sides?.[slug] ? { [slug]: b.sides[slug] } : undefined);
  return {
    buyer: { who: b.who, pctText: b.buyerPctText ?? (b.buyerPct === undefined ? undefined : `${b.buyerPct}%`), checked: b.buyerChecked, evidence: pick("buyer-side") },
    seller: { who: b.who, pctText: b.sellerPctText ?? (b.sellerPct === undefined ? undefined : `${b.sellerPct}%`), checked: b.sellerChecked, evidence: pick("seller-side") },
  };
}
