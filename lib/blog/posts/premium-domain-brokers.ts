import { minimumCeiling, sellerCost } from "../brokers";
import { FACTS, cite, fmtDate, pct, usd, type SourceId } from "../facts";
import { premiumBuyerCost as cost, premiumSellerCost, vpnMinimumCeiling, vpnRange } from "../premium-brokers";
import type { BlogBlock, BlogPost } from "../types";
import { BROKER_EVIDENCE as BE, BUYER_KEYS, SELLER_KEYS, buyerInput, sellerInput, sideInputs, type BrokerKey } from "@/lib/tags/brokers";
import { LOWEST_LISTING_PCT, MARKETPLACES as MP } from "@/lib/tags/marketplace";
import { TAG_PLACEMENT_NOTE, computeTags, lowestPct, planBadges, tagDef, tagSummaries, type TagInput, type TagSlug } from "@/lib/tags/tags";

const K = FACTS.brokers;
const P = FACTS.premiumBrokers;
const S = FACTS.sell;
const I = FACTS.icann;
const [t1, t2, t3] = FACTS.escrow.tiers;

/** Summary sentences under a table, at most three to a paragraph (paragraphs stay within four sentences). */
const summaryBlocks = (sentences: string[]): BlogBlock[] => {
  const out: BlogBlock[] = [];
  for (let i = 0; i < sentences.length; i += 3) out.push({ type: "p", text: sentences.slice(i, i + 3).join(" ") });
  return out;
};

export const premiumDomainBrokersPost: BlogPost = {
  slug: "premium-domain-brokers-compared",
  title: "Domain name brokers compared: premium domain broker fees, minimums, confidentiality and escrow",
  description:
    "What domain brokerage services cost at sixteen domain name brokers, including Saw.com, GoDaddy, MediaOptions, Grit Brokerage, Brannans, Hilco Digital Assets, Sedo, Atom, Dynadot, DomainAgents, VPN.com, Westmore and DiscreetBroker: commission, minimum, retainer, timeline, exclusivity and escrow, from each broker's own page with the date it was read.",
  seoTitle: "Domain Name Brokers Compared: Fees and Minimums",
  metaDescription:
    "Buyer-side domain brokers charge 10% to 35%, seller-side 10% to 15%. Sixteen brokers compared on commission, minimum, retainer, exclusivity and escrow.",
  archetype: "explainer_guide",
  primaryChannel: "seo_aeo",
  datePublished: "2026-12-11",
  status: "approved",
  approval: { by: "site owner (build, merge, deploy and IndexNow approved for this post in the task brief)", date: "2026-12-11" },
  critic: { date: "2026-12-21", passes: 4, result: "clean after pass 3 fixes (independent skeptical-reader agent: pass 1, 14 findings, 9 fixed, 5 declined by site rule: owner-link quota, sitewide no-escrow rule and disclosure, minimum wording verified, badge placement by spec; pass 2, 3 findings fixed: VPN.com term source labelled, DomainAgents exclusion stated, marketplace rates linked); 21 Dec visibility audit W1: table caption states which brokers the table lists (lack wording removed), pass 4 clean" },
  // Saw.com's fee schedule is named in plain text here: the owner-link quota (25-35% of approved posts) is full,
  // and the broker-fees post already links it.
  linkOwner: false,
  evidence: {
    trigger:
      "Buyers asking which premium domain broker to use, and sellers asking which broker to hire, get lists of names without terms: each broker publishes its commission, minimum, upfront fee, exclusivity and escrow on its own site, and several publish none, so no single page puts the terms side by side with the date each was read.",
    numbers: [],
    rejectedAlternatives: [
      { option: "Rank the brokers", why: "No broker publishes a success rate or the discount it negotiates; the post compares stated terms and tags rows by published rules instead." },
      { option: "Fill GoDaddy's, DomainAgents' and Westmore's terms from roundups or other brokers' pages", why: "Their own pages returned HTTP 403 or no text to a plain request on 11 December 2026; their cells stay blank rather than filled from third parties." },
      { option: "Re-read Saw.com's fee schedule through a browser workaround", why: "saw.com returned HTTP 403 to the plain request on 11 December 2026; the fee schedule as read by plain GET on 8 December 2026 is used and its other cells stay blank." },
    ],
    artifacts: [
      "data/blog-facts.json (premiumBrokers, brokers, sources pb*)",
      "lib/tags/brokers.ts (row-tag inputs and verbatim statements)",
      "citations/tld_hubs/analysis/namemog-brokers-2026-12-11/manifest.jsonl",
      "citations/tld_hubs/analysis/namemog-brokers-2026-12-11/quote-check.json",
      "citations/tld_hubs/analysis/namemog-compare-2026-12-08/manifest.json (saw.com/fee-schedule)",
    ],
  },
  build: () => {
    const [small, mid, large] = K.examplePrices.value;
    const sizes = [small, mid, large];
    const read = fmtDate(FACTS.sources.pbVpnBroker.checked);
    const sawRead = fmtDate(FACTS.sources.sawFeeSchedule.checked);
    const sawMinCeiling = minimumCeiling(K.sawBuyer.minCommission, K.sawBuyer.pct);
    const name = (n: string, label: string, id: SourceId) => `${n} (${cite(label, id)})`;

    /* ------------------------------------------------ buyer-side table */
    const buyerCells: Record<BrokerKey, string[]> = {
      atom: [name("Atom", "broker page", "pbAtomBroker"), "Yes: you can stay anonymous through the whole deal", `${pct(K.atomBuyer.pct)} on top of the price`, "", `${usd(K.atomBuyer.startFee)} one-time fee to start`, `${K.atomBuyer.weeksMin} to ${K.atomBuyer.weeksMax} weeks for most deals`],
      brannans: [name("Brannans", "buy page", "pbBrannansBuy"), "Yes: identity confidential from start to finish", `${pct(K.brannansBuyer.pct)} commission`, "", `${usd(K.brannansBuyer.deposit)} deposit per domain`, `${K.brannansBuyer.weeksMin} to ${K.brannansBuyer.weeksMax} weeks, first contact to closing`],
      discreet: [name("DiscreetBroker", "fee page", "pbDiscreetFees"), `Yes: the owner deals with the broker, under NDA (${cite("buyer page", "pbDiscreetBuy")})`, `${pct(P.discreet.pct)} of the price paid`, "", "None: no retainer and no fee to enquire", ""],
      dynadot: [name("Dynadot", "help page", "pbDynadotBuy"), "Yes: anonymous unless you say otherwise", `${pct(K.dynadotBuyer.pct)} of the price`, usd(K.dynadotBuyer.minCommission), `${usd(K.dynadotBuyer.fee)}, non-refundable`, ""],
      domainAgents: ["DomainAgents", "", "", "", "", ""],
      godaddy: ["GoDaddy Domain Broker Service", "", "", "", "", ""],
      grit: [name("Grit Brokerage", "acquisitions page", "pbGritBuy"), "Yes: stealth acquisition service", "", "", "", ""],
      hilco: ["Hilco Digital Assets", "", "", "", "", ""],
      lumis: [name("Lumis", "about page", "pbLumisAbout"), "", "", "", "None: a fee only after the domain is secured, no retainer", `${P.lumis.weeksMin} to ${P.lumis.weeksMax} weeks for some deals (${cite("FAQ", "pbLumisFaq")})`],
      mediaOptions: [name("MediaOptions", "acquisitions page", "pbMoBuy"), "Yes: anonymous through negotiation and closing", `Typically ${pct(K.mediaOptionsBuyer.pct)} of the final price`, usd(K.mediaOptionsBuyer.minCommission), "None: no upfront costs", `${K.mediaOptionsBuyer.weeksMin} to ${K.mediaOptionsBuyer.weeksMax} weeks possible`],
      nameNinja: [name("Name Ninja", "home page", "pbNameNinja"), "Yes: stealth acquisition services", "", "", "", ""],
      saw: [name("Saw.com", "fee schedule", "sawFeeSchedule"), `Yes: brokers contact the owner as Saw.com representing a client (${cite("buy page", "sawBuyDomain")})`, `${pct(K.sawBuyer.pct)} of the price plus a ${usd(K.sawBuyer.consultFee)} consultative fee`, `${usd(K.sawBuyer.minCommission)} plus the ${usd(K.sawBuyer.consultFee)} fee`, "", `About ${K.sawTimeline.weeksMin} to ${K.sawTimeline.weeksMax} weeks for most acquisitions`],
      sedo: [name("Sedo", "broker page", "pbSedoBroker"), "Yes: anonymous throughout negotiations", `${pct(K.sedoBuyer.pct)} of the price`, `None on .com and other Category I extensions (${cite("price list", "pbSedoPrice")})`, `${usd(K.sedoBuyer.serviceFee)}, non-refundable, once Sedo accepts the request`, ""],
      snagged: [name("Snagged", "home page", "pbSnagged"), "Yes: identity confidential during negotiations", "", "", "", ""],
      vpn: [name("VPN.com", "broker page", "pbVpnBroker"), `Yes: the owner is not told who the buyer is (${cite("acquisition page", "pbVpnStealth")})`, `${pct(P.vpn.pctLow)} to ${pct(P.vpn.pctHigh)}, typically ${pct(P.vpn.typicalPct)} on premium deals`, usd(P.vpn.minFee), "None: no upfront cost", `${P.vpn.daysMin} to ${P.vpn.daysMax} days from intake`],
      westmore: ["Westmore", "", "", "", "", ""],
    };
    const buyerInputs = BUYER_KEYS.map(buyerInput);
    const buyerTags = computeTags(buyerInputs);
    const buyerPlan = planBadges(buyerTags, { "published-fees": 0, "confidential-acquisition": 1, "lowest-commission": 2, "no-minimum": 3, "no-retainer": 4 }, buyerInputs.map((r) => r.pct));

    /* ------------------------------------------------ seller-side table */
    const sellerCells: Partial<Record<BrokerKey, string[]>> = {
      atom: [`Atom Plus listing, which includes its brokerage service (${cite("help page", "pbAtomListings")})`, `${pct(S.atomPlusPct.value)} flat`, "", "Not exclusive: Plus includes Standard's no-exclusivity term", "None"],
      brannans: [name("Brannans", "sell page", "pbBrannansSell"), "", "", "", "None to submit a name for review"],
      discreet: [name("DiscreetBroker", "sell page", "pbDiscreetSell"), pct(P.discreet.pct), "", "Set in the engagement terms", "None: no fee unless a sale completes"],
      dynadot: [name("Dynadot", "help page", "pbDynadotSell"), `${pct(K.dynadotSeller.pct)} inbound (leads on a Dynadot listing); ${pct(K.dynadotSeller.outboundPct)} outbound for names typically worth ${usd(K.dynadotSeller.outboundTypicalValue)} or more`, `${usd(K.dynadotSeller.minCommission)} on inbound`, "", ""],
      mediaOptions: [name("MediaOptions", "broker page", "pbMoSell"), pct(K.mediaOptionsSeller.pct), usd(K.mediaOptionsSeller.minCommission), "Yes: an exclusive agreement is required", "None: you pay only if the name sells"],
      saw: [`Saw.com premium brokerage (${cite("fee schedule", "sawFeeSchedule")})`, pct(K.sawSeller.pct), usd(K.sawSeller.minCommission), "", ""],
      sedo: [`Sedo (${cite("broker page", "pbSedoBroker")}, ${cite("terms", "pbSedoTerms")})`, pct(K.sedoSeller.pct), "None on .com and other Category I extensions", `Yes: exclusive for at least ${K.sedoSeller.exclusiveMonths} months`, "None: no upfront fees"],
      snagged: [name("Snagged", "home page", "pbSnagged"), "", "", "Yes: an exclusivity period agreed per name", ""],
      vpn: [name("VPN.com", "broker page", "pbVpnBroker"), `${pct(P.vpn.pctLow)} to ${pct(P.vpn.pctHigh)}, typically ${pct(P.vpn.typicalPct)} on premium deals`, usd(P.vpn.minFee), `Yes: sole broker for at least ${P.vpn.termMonths} months, ${P.vpn.noticeDays} days' notice to end, ${P.vpn.tailDays}-day tail`, "None: no upfront cost"],
    };
    const sellerInputs = SELLER_KEYS.map(sellerInput);
    const sellerTags = computeTags(sellerInputs);
    const sellerPlan = planBadges(sellerTags, { "published-fees": 0, "lowest-commission": 1, "no-minimum": 2, "no-listing-fee": 4, "no-retainer": 4 }, sellerInputs.map((r) => r.pct));

    /* ------------------------------------------------ marketplaces vs brokers */
    const listing = "Marketplace listing";
    const outreach = "Seller brokerage";
    const sedoBrokerage: TagInput = { who: "Sedo brokerage", pct: K.sedoSeller.pct, checked: FACTS.sources.pbSedoPrice.checked, evidence: { "no-minimum": BE.sedoNoMinimum }, scope: { "no-minimum": ".com and other Category I extensions" } };
    const mkt: Array<{ cells: string[]; tag: TagInput }> = [
      { cells: [`Afternic Basic with GoDaddy Aftermarket nameservers (${cite("sell page", "afternicSell")})`, listing, pct(S.afternicBasicNsPct.value), usd(S.afternicMinCommission.value)], tag: MP.afternicBasicNs },
      { cells: [`Atom Standard listing (${cite("help page", "pbAtomListings")})`, listing, pct(S.atomStandardPct.value), ""], tag: MP.atomStandard },
      { cells: [`DiscreetBroker (${cite("sell page", "pbDiscreetSell")})`, outreach, pct(P.discreet.pct), ""], tag: { who: "DiscreetBroker", pct: P.discreet.pct, checked: FACTS.sources.pbDiscreetSell.checked } },
      { cells: [`Dynadot listing (${cite("open marketplace", "dynadotOpenMarketplace")})`, listing, pct(S.dynadotListingPct.value), ""], tag: MP.dynadot },
      { cells: [`MediaOptions (${cite("broker page", "pbMoSell")})`, outreach, pct(K.mediaOptionsSeller.pct), usd(K.mediaOptionsSeller.minCommission)], tag: { who: "MediaOptions", pct: K.mediaOptionsSeller.pct, checked: FACTS.sources.pbMoSell.checked } },
      { cells: [`Namecheap Market, Buy Now sales (${cite("commission page", "namecheapMarketCommission")})`, listing, pct(S.namecheapBuyNowPct.value), ""], tag: MP.namecheap },
      { cells: [`NameSilo Marketplace (${cite("support page", "nsMarketplace")})`, listing, pct(S.namesiloCommissionPct.value), "None"], tag: MP.namesilo },
      { cells: [`Porkbun marketplace (${cite("agreement", "porkbunMarketplaceTerms")})`, listing, pct(S.porkbunMarketplacePct.value), ""], tag: MP.porkbun },
      { cells: [`Saw.com premium brokerage (${cite("fee schedule", "sawFeeSchedule")})`, outreach, pct(K.sawSeller.pct), usd(K.sawSeller.minCommission)], tag: { who: "Saw.com premium brokerage", pct: K.sawSeller.pct, checked: FACTS.sources.sawFeeSchedule.checked } },
      { cells: ["Saw.com self brokerage (fee schedule)", listing, pct(S.sawMarketplacePct.value), usd(S.sawMarketplacePct.minCommission)], tag: MP.sawSelf },
      { cells: [`Sedo brokerage (${cite("price list", "pbSedoPrice")})`, outreach, pct(K.sedoSeller.pct), "None on .com and other Category I extensions"], tag: sedoBrokerage },
      { cells: ["Sedo marketplace, offers and auctions (price list)", listing, pct(S.sedoStandardPct.value), "None on .com and other Category I extensions"], tag: MP.sedo },
      { cells: [`VPN.com (${cite("broker page", "pbVpnBroker")})`, outreach, `${pct(P.vpn.pctLow)} to ${pct(P.vpn.pctHigh)}`, usd(P.vpn.minFee)], tag: { who: "VPN.com", pct: P.vpn.pctLow, pctText: `${P.vpn.pctLow}% to ${P.vpn.pctHigh}%`, checked: FACTS.sources.pbVpnBroker.checked } },
    ];
    const mktTags = computeTags(mkt.map((r) => r.tag), LOWEST_LISTING_PCT);
    const mktPlan = planBadges(mktTags, { "no-listing-fee": 0, "lowest-commission": 2, "no-escrow-fee": 2, "no-minimum": 3 }, mkt.map((r) => r.tag.pct));

    /* ------------------------------------------------ sides and escrow */
    const sideCells: Record<BrokerKey, string[]> = {
      atom: [name("Atom", "broker page", "pbAtomBroker"), "Buyers (broker service); sellers through Plus listings", "Atom handles escrow, payment and transfer"],
      brannans: [name("Brannans", "buy page", "pbBrannansBuy"), "Buyers and sellers", "Escrow.com"],
      discreet: [name("DiscreetBroker", "buyer page", "pbDiscreetBuy"), "Buyers and sellers", "Escrow.com, which charges its own fee"],
      dynadot: [name("Dynadot", "sell broker page", "pbDynadotSell"), "Buyers and sellers", ""],
      domainAgents: [name("DomainAgents", "home page", "pbDomainAgents"), "Buyers and sellers", ""],
      godaddy: ["GoDaddy Domain Broker Service", "", ""],
      grit: [name("Grit Brokerage", "acquisitions page", "pbGritBuy"), "Buyers and sellers", "A third-party escrow company"],
      hilco: [name("Hilco Digital Assets", "domain names page", "pbHilco"), "Sale and acquisition of category and exact-match .com names", ""],
      lumis: [name("Lumis", "FAQ", "pbLumisFaq"), "Buyers (a domain buyer broker)", ""],
      mediaOptions: [name("MediaOptions", "acquisitions page", "pbMoBuy"), "Buyers and sellers", `Escrow.com when buying; PayPal for most sales under ${usd(P.moPaypalUnder.amount)} (${cite("broker page", "pbMoSell")})`],
      nameNinja: [name("Name Ninja", "home page", "pbNameNinja"), "Buyers", ""],
      saw: [name("Saw.com", "fee schedule", "sawFeeSchedule"), "Buyers and sellers (buyer, premium and self brokerage)", `Payment through Saw.com, or Escrow.com or Escrow.domains (${cite("FAQ", "sawFaq")})`],
      sedo: [name("Sedo", "price list", "pbSedoPrice"), "Buyers and sellers", "Sedo's transfer service, included at no charge"],
      snagged: [name("Snagged", "home page", "pbSnagged"), "Buyers and sellers", "Escrow; funds go to the seller after the buyer confirms ownership"],
      vpn: [name("VPN.com", "acquisition page", "pbVpnStealth"), "Buyers and sellers", "Escrow.com only"],
      westmore: ["Westmore", "", ""],
    };
    const sides = BUYER_KEYS.map(sideInputs);
    const sideBuyerTags = computeTags(sides.map((s) => s.buyer), -1);
    const sideSellerTags = computeTags(sides.map((s) => s.seller), -1);
    const sideTags: TagSlug[][] = sides.map((_, i) => [...sideBuyerTags[i], ...sideSellerTags[i]]);
    const sidePlan = planBadges(sideTags, { "buyer-side": 1, "seller-side": 1 });
    const sideSummaries = [...tagSummaries(sides.map((s) => s.buyer), sideBuyerTags), ...tagSummaries(sides.map((s) => s.seller), sideSellerTags)];

    /* ------------------------------------------------ costs */
    const buyerCostRows: Array<{ name: string; terms: string; f: (p: number) => number | string }> = [
      { name: name("Atom", "broker page", "pbAtomBroker"), terms: `${usd(K.atomBuyer.startFee)} + ${pct(K.atomBuyer.pct)}`, f: cost.atom },
      { name: name("Brannans", "buy page", "pbBrannansBuy"), terms: `${usd(K.brannansBuyer.deposit)} + ${pct(K.brannansBuyer.pct)}`, f: cost.brannans },
      { name: name("DiscreetBroker", "fee page", "pbDiscreetFees"), terms: pct(P.discreet.pct), f: cost.discreet },
      { name: name("Dynadot", "help page", "pbDynadotBuy"), terms: `${usd(K.dynadotBuyer.fee)} + ${pct(K.dynadotBuyer.pct)}, ${usd(K.dynadotBuyer.minCommission)} minimum`, f: cost.dynadot },
      { name: name("MediaOptions", "acquisitions page", "pbMoBuy"), terms: `typically ${pct(K.mediaOptionsBuyer.pct)}, ${usd(K.mediaOptionsBuyer.minCommission)} minimum`, f: cost.mediaOptions },
      { name: name("Saw.com", "fee schedule", "sawFeeSchedule"), terms: `${pct(K.sawBuyer.pct)} + ${usd(K.sawBuyer.consultFee)}, ${usd(K.sawBuyer.minCommission)} minimum`, f: cost.saw },
      { name: name("Sedo", "broker page", "pbSedoBroker"), terms: `${usd(K.sedoBuyer.serviceFee)} + ${pct(K.sedoBuyer.pct)}`, f: cost.sedo },
      { name: name("VPN.com", "broker page", "pbVpnBroker"), terms: `${pct(P.vpn.pctLow)} to ${pct(P.vpn.pctHigh)}, ${usd(P.vpn.minFee)} minimum`, f: (p) => vpnRange(p, usd) },
    ];
    const fixed = buyerCostRows.filter((r) => !r.name.startsWith("VPN"));
    const costsAt = (p: number) =>
      [...fixed]
        .sort((a, b) => (a.f(p) as number) - (b.f(p) as number))
        .map((r) => `${r.name.split(" (")[0]} ${usd(r.f(p) as number)}`)
        .join(", ");
    const lowestBuyer = lowestPct(buyerInputs);
    const lowestSeller = lowestPct(sellerInputs);

    const label = (slug: TagSlug) => `**${tagDef(slug).label}**`;
    // How many buyer rows state confidential outreach, as a word for prose ("Ten of the brokers ...").
    const confidential = buyerTags.filter((t) => t.includes("confidential-acquisition")).length;
    const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen"];
    const confWord = NUM[confidential];
    const Conf = confWord[0].toUpperCase() + confWord.slice(1);

    return {
      sources: [
        "sawFeeSchedule", "sawBuyDomain", "sawFaq", "pbAtomBroker", "pbAtomListings", "pbBrannansBuy", "pbBrannansSell", "pbDiscreetFees", "pbDiscreetBuy", "pbDiscreetSell",
        "pbDynadotBuy", "pbDynadotSell", "pbDomainAgents", "pbGritBuy", "pbGritSell", "pbHilco", "pbLumisFaq", "pbLumisAbout", "pbMoBuy", "pbMoSell",
        "pbNameNinja", "pbSedoBroker", "pbSedoPrice", "pbSedoTerms", "pbSnagged", "pbVpnBroker", "pbVpnStealth",
        "afternicSell", "dynadotOpenMarketplace", "namecheapMarketCommission", "nsMarketplace", "nsBrokerBlog", "porkbunMarketplaceTerms",
        "escrowFees", "escrowWhoPays", "icannLookup", "icannTransferPolicy", "icannBoardTransfer",
      ],
      blocks: [
        {
          type: "p",
          text: `A premium domain broker is an agent who buys or sells a domain name for you and is paid a commission when the deal closes: buyer-side brokers charge ${pct(lowestBuyer)} to ${pct(P.vpn.pctHigh)} of the agreed price at the brokers that publish a rate, with minimums from none (Sedo, on .com) to ${usd(P.vpn.minFee)} (VPN.com) and upfront fees from none to ${usd(K.sedoBuyer.serviceFee)}. A seller-side broker takes ${pct(lowestSeller)} to ${pct(K.sawSeller.pct)} for most premium names (VPN.com ${pct(P.vpn.pctLow)} to ${pct(P.vpn.pctHigh)}), against ${pct(LOWEST_LISTING_PCT)} to ${pct(S.sedoStandardPct.value)} for a marketplace listing where buyers find the name themselves. Terms were read on each broker's own page on ${read} (Saw.com's fee schedule on ${sawRead}).`,
        },

        { type: "h2", id: "brokers-at-a-glance", text: "Domain name brokers at a glance: buyer fee, minimum and how you pay" },
        {
          type: "table",
          caption: `Buyer-side terms at each broker whose own page states a rate, read on ${read} (Saw.com's fee schedule on ${sawRead}). Alphabetical; full buyer and seller terms are in the tables below.`,
          columns: ["Broker", "Buyer fee", "Minimum", "How you pay"],
          rows: [
            [name("Atom", "broker page", "pbAtomBroker"), `${pct(K.atomBuyer.pct)} on top of the price`, "", `${usd(K.atomBuyer.startFee)} to start, commission if the domain is landed`],
            [name("Brannans", "buy page", "pbBrannansBuy"), pct(K.brannansBuyer.pct), "", `${usd(K.brannansBuyer.deposit)} deposit per domain, plus the commission`],
            [name("DiscreetBroker", "fee page", "pbDiscreetFees"), pct(P.discreet.pct), "", "Commission only when a deal completes"],
            [name("Dynadot", "help page", "pbDynadotBuy"), pct(K.dynadotBuyer.pct), usd(K.dynadotBuyer.minCommission), `${usd(K.dynadotBuyer.fee)} non-refundable fee, commission on a sale`],
            [name("MediaOptions", "acquisitions page", "pbMoBuy"), `Typically ${pct(K.mediaOptionsBuyer.pct)}`, usd(K.mediaOptionsBuyer.minCommission), "No upfront cost; you pay on success"],
            [name("Saw.com", "fee schedule", "sawFeeSchedule"), pct(K.sawBuyer.pct), usd(K.sawBuyer.minCommission), `${usd(K.sawBuyer.consultFee)} consultative fee, plus the commission`],
            [name("Sedo", "broker page", "pbSedoBroker"), pct(K.sedoBuyer.pct), "None on .com", `${usd(K.sedoBuyer.serviceFee)} non-refundable once accepted, commission on success`],
            [name("VPN.com", "broker page", "pbVpnBroker"), `${pct(P.vpn.pctLow)} to ${pct(P.vpn.pctHigh)}, typically ${pct(P.vpn.typicalPct)}`, usd(P.vpn.minFee), "No upfront cost; due at closing through Escrow.com"],
          ],
        },

        { type: "h2", id: "answer-by-situation", text: "Answer by situation" },
        {
          type: "table",
          caption: `Pick the first row that matches. Costs are computed from each broker's own terms at an illustrative price; the pages and the dates they were read are under Sources.`,
          columns: ["Your situation", "What to do", "Why (sourced)", "Check first"],
          rows: [
            [
              `The name is not listed and your ceiling is around ${usd(small)}`,
              `Use a buyer-side broker whose minimum sits below your price. Cost on ${usd(small)}: ${costsAt(small)}.`,
              `Dynadot's minimum is ${usd(K.dynadotBuyer.minCommission)} (${cite("Dynadot", "pbDynadotBuy")}); Sedo sets none on .com (${cite("Sedo price list", "pbSedoPrice")}); Saw.com charges ${usd(K.sawBuyer.minCommission)} plus ${usd(K.sawBuyer.consultFee)} up to ${usd(sawMinCeiling)} (${cite("Saw.com fee schedule", "sawFeeSchedule")}); MediaOptions' typical minimum is ${usd(K.mediaOptionsBuyer.minCommission)} (${cite("MediaOptions", "pbMoBuy")}) and VPN.com's ${usd(P.vpn.minFee)} (${cite("VPN.com", "pbVpnBroker")}).`,
              `What you lose if no deal closes: Dynadot's ${usd(K.dynadotBuyer.fee)} and Sedo's ${usd(K.sedoBuyer.serviceFee)} are non-refundable.`,
            ],
            [
              `A premium name worth ${usd(large)} or more, and the owner must not learn who is buying`,
              `Use a broker whose page states confidential outreach and no retainer. Cost on ${usd(large)}: MediaOptions ${usd(cost.mediaOptions(large))}, DiscreetBroker ${usd(cost.discreet(large))}, VPN.com ${vpnRange(large, usd)}.`,
              `MediaOptions keeps the buyer anonymous through closing with no upfront costs (${cite("MediaOptions", "pbMoBuy")}); DiscreetBroker works under NDA with no retainer (${cite("DiscreetBroker", "pbDiscreetBuy")}); VPN.com approaches the owner without naming the buyer and charges nothing until closing (${cite("VPN.com", "pbVpnStealth")}).`,
              `The engagement terms: VPN.com's brokerage agreement runs at least ${P.vpn.termMonths} months with ${P.vpn.noticeDays} days' notice to end it (${cite("VPN.com", "pbVpnStealth")}); Sedo publishes a brokered sale and its price unless ${pct(K.sedoPublicityWaiver.pct)} more is paid (${cite("Sedo price list", "pbSedoPrice")}).`,
            ],
            [
              "You own a premium name and want a broker to find the buyer",
              `Hire a seller-side broker. Cost on ${usd(large)}: DiscreetBroker ${usd(premiumSellerCost.discreet(large))}, Saw.com, MediaOptions, Sedo and Atom Plus ${usd(sellerCost.saw(large))}, VPN.com from ${usd(premiumSellerCost.vpnLow(large))}; Dynadot's ${pct(K.dynadotSeller.outboundPct)} outbound service is for names typically worth ${usd(K.dynadotSeller.outboundTypicalValue)} or more.`,
              `Commissions from ${cite("DiscreetBroker", "pbDiscreetSell")}, ${cite("Saw.com's fee schedule", "sawFeeSchedule")}, ${cite("MediaOptions", "pbMoSell")}, ${cite("Sedo", "pbSedoBroker")}, ${cite("VPN.com", "pbVpnBroker")} and ${cite("Dynadot", "pbDynadotSell")}.`,
              `Exclusivity: Sedo for at least ${K.sedoSeller.exclusiveMonths} months (${cite("Sedo terms", "pbSedoTerms")}), MediaOptions always, VPN.com at least ${P.vpn.termMonths} months with a ${P.vpn.tailDays}-day tail.`,
            ],
            [
              "Buyers already find the name, or it is worth less than a broker's minimum",
              `List it on a marketplace and let buyers come to you. Cost: ${pct(S.porkbunMarketplacePct.value)} at Porkbun, ${pct(S.namesiloCommissionPct.value)} at NameSilo Marketplace and Atom Standard, ${pct(S.sawMarketplacePct.value)} (${usd(S.sawMarketplacePct.minCommission)} minimum) at Saw.com self brokerage, ${pct(S.dynadotListingPct.value)} at Dynadot and Namecheap, ${pct(S.sedoStandardPct.value)} at Sedo and Afternic (Basic, GoDaddy nameservers).`,
              `Rates from ${cite("Porkbun's marketplace agreement", "porkbunMarketplaceTerms")}, ${cite("NameSilo's support page", "nsMarketplace")}, ${cite("Atom's listings page", "pbAtomListings")}, ${cite("Saw.com's fee schedule", "sawFeeSchedule")}, ${cite("Dynadot", "dynadotOpenMarketplace")}, ${cite("Namecheap", "namecheapMarketCommission")}, ${cite("Sedo", "pbSedoPrice")} and ${cite("Afternic", "afternicSell")}.`,
              "Whether the marketplace includes escrow and transfer in its checkout, so no second fee is added.",
            ],
          ],
        },

        { type: "h2", id: "what-you-need-to-decide", text: "What you need to decide" },
        {
          type: "list",
          items: [
            `**Which side you are on.** A buyer-side fee is added to the price, a seller-side commission comes out of it: Sedo charges a buyer ${pct(K.sedoBuyer.pct)} plus ${usd(K.sedoBuyer.serviceFee)} and a seller ${pct(K.sedoSeller.pct)} (${cite("Sedo", "pbSedoBroker")}).`,
            `**Your ceiling price.** Minimums decide small deals: ${usd(K.dynadotBuyer.minCommission)} at Dynadot, ${usd(K.sawBuyer.minCommission)} plus ${usd(K.sawBuyer.consultFee)} at Saw.com, ${usd(K.mediaOptionsBuyer.minCommission)} at MediaOptions and ${usd(P.vpn.minFee)} at ${cite("VPN.com", "pbVpnBroker")}.`,
            `**Whether the owner may learn who you are.** ${Conf} of the brokers below state confidential outreach on their own pages; Sedo also publishes a brokered sale's price unless the ${pct(K.sedoPublicityWaiver.pct)} waiver is paid (${cite("Sedo", "pbSedoPrice")}).`,
            `**How long you can commit.** Sedo's seller agreement is exclusive for at least ${K.sedoSeller.exclusiveMonths} months (${cite("Sedo terms", "pbSedoTerms")}) and VPN.com's runs at least ${P.vpn.termMonths} months; buyer deals take ${K.atomBuyer.weeksMin} to ${K.atomBuyer.weeksMax} weeks at Atom and MediaOptions and ${P.vpn.daysMin} to ${P.vpn.daysMax} days at VPN.com.`,
          ],
        },

        { type: "h2", id: "buyer-side-brokers", text: "Buyer-side (acquisition) brokers: confidentiality, fees, minimums, retainers and timelines" },
        {
          type: "table",
          caption: `What each broker's own page states about buying a domain for you, read on ${read} (Saw.com's fee schedule on ${sawRead}).`,
          columns: ["Broker", "Confidential outreach", "Buyer fee", "Minimum", "Retainer or upfront fee", "Typical timeline"],
          rows: BUYER_KEYS.map((k) => buyerCells[k]),
          tags: { rows: buyerTags, plan: buyerPlan },
        },
        ...summaryBlocks(tagSummaries(buyerInputs, buyerTags)),

        { type: "h2", id: "seller-side-brokers", text: "Seller-side brokers: commission, minimum, exclusivity and listing fee" },
        {
          type: "table",
          caption: `Terms for selling a domain through each broker that states at least one seller-side term, read on ${read} (Saw.com's fee schedule on ${sawRead}). Grit Brokerage and Hilco Digital Assets also describe a seller service, and DomainAgents states 0% commission for sellers on its self-directed offer platform, a platform fee rather than a brokerage term (${cite("DomainAgents", "pbDomainAgents")}).`,
          columns: ["Broker", "Commission", "Minimum", "Exclusivity", "Listing or upfront fee"],
          rows: SELLER_KEYS.map((k) => sellerCells[k]!),
          tags: { rows: sellerTags, plan: sellerPlan },
        },
        ...summaryBlocks(tagSummaries(sellerInputs, sellerTags)),

        { type: "h2", id: "brokers-vs-marketplaces", text: "Brokers vs marketplaces: when to use which" },
        {
          type: "p",
          text: `A marketplace listing waits for buyers to find the name and costs ${pct(LOWEST_LISTING_PCT)} to ${pct(S.sedoStandardPct.value)} of the sale; a seller-side broker contacts likely buyers and costs ${pct(lowestSeller)} to ${pct(K.sawSeller.pct)} for most premium names, ${pct(P.vpn.pctLow)} to ${pct(P.vpn.pctHigh)} at ${cite("VPN.com", "pbVpnBroker")}. If buyers already come to the name, list it; if the likely buyer is a company that has never seen it, a broker's outreach is what the higher rate pays for, and Dynadot keeps its ${pct(K.dynadotSeller.outboundPct)} outbound service for names typically worth ${usd(K.dynadotSeller.outboundTypicalValue)} or more (${cite("Dynadot", "pbDynadotSell")}).`,
        },
        {
          type: "table",
          caption: `Seller commission by route. Listing rates from ${cite("Afternic", "afternicSell")}, ${cite("Atom", "pbAtomListings")}, ${cite("Dynadot", "dynadotOpenMarketplace")}, ${cite("Namecheap", "namecheapMarketCommission")}, ${cite("NameSilo", "nsMarketplace")}, ${cite("Porkbun", "porkbunMarketplaceTerms")}, ${cite("Saw.com", "sawFeeSchedule")} and ${cite("Sedo", "pbSedoPrice")}; broker rates from each broker's page.`,
          columns: ["Route", "Route type", "Seller commission", "Minimum"],
          rows: mkt.map((r) => r.cells),
          tags: { rows: mktTags, plan: mktPlan },
        },
        ...summaryBlocks(tagSummaries(mkt.map((r) => r.tag), mktTags)),

        { type: "h2", id: "escrow-by-broker", text: "Escrow and closing at each broker" },
        {
          type: "table",
          caption: `Who each broker serves and how its deals close, as its own page states, read on ${read} (Saw.com on ${sawRead}). A blank cell means the page names no escrow route.`,
          columns: ["Broker", "Sides it serves", "Escrow and closing"],
          rows: BUYER_KEYS.map((k) => sideCells[k]),
          tags: { rows: sideTags, plan: sidePlan },
        },
        ...summaryBlocks(sideSummaries),
        {
          type: "p",
          text: `${cite("Escrow.com", "escrowFees")}, the service Brannans, DiscreetBroker, MediaOptions and VPN.com name, charges ${pct(t1.ratePct)} (${usd(t1.minFee)} minimum) up to ${usd(t1.upTo)}, ${pct(t2.ratePct)} (${usd(t2.minFee)} minimum) up to ${usd(t2.upTo)} and ${pct(t3.ratePct)} (${usd(t3.minFee)} minimum) up to ${usd(t3.upTo)}. The buyer, the seller or both pay it, as the two agree (${cite("Escrow.com FAQ", "escrowWhoPays")}); a broker's commission is separate.`,
        },

        { type: "h2", id: "walkthrough", text: "How buying a premium or taken domain through a broker works" },
        {
          type: "list",
          ordered: true,
          items: [
            `**Check the registration (free, a few minutes).** ${cite("ICANN Lookup", "icannLookup")} shows the registrar, status and expiry date; an expiring name may not need a broker at all.`,
            `**Set a ceiling and pick a broker whose minimum fits it (free).** A minimum is the whole commission on small deals: Dynadot's ${usd(K.dynadotBuyer.minCommission)} up to ${usd(minimumCeiling(K.dynadotBuyer.minCommission, K.dynadotBuyer.pct))}, Saw.com's ${usd(K.sawBuyer.minCommission)} (plus ${usd(K.sawBuyer.consultFee)}) up to ${usd(sawMinCeiling)}, ${cite("MediaOptions'", "pbMoBuy")} typical ${usd(K.mediaOptionsBuyer.minCommission)} up to ${usd(minimumCeiling(K.mediaOptionsBuyer.minCommission, K.mediaOptionsBuyer.pct))} and VPN.com's ${usd(P.vpn.minFee)} up to ${usd(vpnMinimumCeiling())} at any rate in its range.`,
            `**Sign the engagement and pay any upfront fee (none to ${usd(K.sedoBuyer.serviceFee)}).** Atom asks ${usd(K.atomBuyer.startFee)}, Brannans ${usd(K.brannansBuyer.deposit)} and Sedo ${usd(K.sedoBuyer.serviceFee)} once it accepts the request (${cite("Sedo", "pbSedoBroker")}); MediaOptions, VPN.com, DiscreetBroker and Lumis charge nothing before a deal.`,
            `**Let the broker approach the owner (${K.sawTimeline.weeksMin} to ${K.sawTimeline.weeksMax} weeks for most Saw.com acquisitions, ${K.atomBuyer.weeksMin} to ${K.atomBuyer.weeksMax} weeks at Atom and MediaOptions, ${P.vpn.daysMin} to ${P.vpn.daysMax} days at VPN.com).** ${cite("Brannans", "pbBrannansBuy")} gives ${K.brannansBuyer.weeksMin} to ${K.brannansBuyer.weeksMax} weeks from first contact to closing; the ${confWord} brokers that state confidential outreach keep your identity from the owner, to a point each page defines.`,
            `**Agree the price and the paperwork (commission ${pct(lowestBuyer)} to ${pct(P.vpn.pctHigh)} on top).** The commission is due on a completed deal; DiscreetBroker agrees its ${pct(P.discreet.pct)} in writing before work starts (${cite("DiscreetBroker", "pbDiscreetFees")}).`,
            `**Close through escrow (${pct(t1.ratePct)} to ${pct(t3.ratePct)} of the price at Escrow.com up to ${usd(t3.upTo)}).** Funds are released after the domain reaches your account; Sedo includes its own transfer service at no charge (${cite("Sedo price list", "pbSedoPrice")}).`,
            `**Expect a transfer restriction afterwards (${I.mayDenyAfterTransferDays.value} days).** Under the ${cite("ICANN Transfer Policy", "icannTransferPolicy")} a registrar may deny a new transfer within ${I.mayDenyAfterTransferDays.value} days of the last one.`,
          ],
        },

        { type: "h2", id: "buyer-cost", text: `What a buyer-side broker adds at ${usd(small)}, ${usd(mid)} and ${usd(large)}` },
        {
          type: "table",
          caption: `Upfront fee plus commission on top of the agreed price, from each broker's own terms. VPN.com's rate is ${pct(P.vpn.pctLow)} to ${pct(P.vpn.pctHigh)}, so its ${usd(P.vpn.minFee)} minimum is the whole fee at the two smaller prices and a range at ${usd(large)}. The table lists the brokers whose pages state a rate.`,
          columns: ["Broker", "Terms", ...sizes.map((p) => usd(p))],
          rows: buyerCostRows.map((r) => [r.name, r.terms, ...sizes.map((p) => (typeof r.f(p) === "number" ? usd(r.f(p) as number) : (r.f(p) as string)))]),
        },
        {
          type: "p",
          text: `On ${usd(mid)} the order runs ${costsAt(mid)}, with VPN.com at its ${usd(P.vpn.minFee)} minimum (${cite("VPN.com", "pbVpnBroker")}). On ${usd(large)}: ${costsAt(large)}, and VPN.com ${vpnRange(large, usd)}.`,
        },

        { type: "h2", id: "how-tags-are-assigned", text: "How tags are assigned" },
        {
          type: "p",
          text: `Each tag in the tables is the output of a rule over the sourced values, and the same rule runs on every row; when a source changes, the tag moves. A row gets a tag only from a value its own page states, so a blank row carries none. ${TAG_PLACEMENT_NOTE}`,
        },
        {
          type: "list",
          items: [
            `${label("lowest-commission")}: the broker's commission equals the lowest in its table, buyer commissions and seller commissions compared separately; the marketplace table compares against the lowest listing commission on the selling pages. Data: the fee pages in each row, the lowest being ${pct(lowestBuyer)} for buyers at ${cite("Atom", "pbAtomBroker")}, ${cite("Dynadot", "pbDynadotBuy")} and ${cite("MediaOptions", "pbMoBuy")} (typically), ${pct(lowestSeller)} for sellers at ${cite("Dynadot", "pbDynadotSell")} (inbound), and ${pct(LOWEST_LISTING_PCT)} for listings at ${cite("Porkbun", "porkbunMarketplaceTerms")}.`,
            `${label("no-minimum")}: the page states no minimum commission or fee. Data: ${cite("Sedo's price list", "pbSedoPrice")}, "${BE.sedoNoMinimum.quote}"; NameSilo's support page, "No minimums or listing fees".`,
            `${label("no-listing-fee")}: the page states there is no fee to list. Data: ${cite("Atom's listings page", "pbAtomListings")}, "${BE.atomPlusNoListing.quote}"; ${cite("Dynadot's open marketplace page", "dynadotOpenMarketplace")}; NameSilo's support page.`,
            `${label("no-escrow-fee")}: the page states no escrow or transaction fee on marketplace sales. Data: a NameSilo blog post, "NameSilo Marketplace charges sellers ${pct(S.namesiloCommissionPct.value)} with no escrow fees", and ${cite("NameSilo's support page", "nsMarketplace")}.`,
            `${label("no-retainer")}: the broker's page states no retainer or upfront fee, payment only on a completed deal. Data: ${cite("DiscreetBroker", "pbDiscreetFees")}, "${BE.discreetNoRetainer.quote}"; ${cite("Lumis", "pbLumisAbout")}; ${cite("MediaOptions", "pbMoBuy")}, "${BE.moNoUpfront.quote}"; ${cite("Sedo", "pbSedoBroker")} (seller brokerage); ${cite("VPN.com", "pbVpnBroker")}, "${BE.vpnNoUpfront.quote}"`,
            `${label("confidential-acquisition")}: the broker's page states that it approaches the owner without revealing the buyer. Data: the page linked in each buyer row, for example ${cite("VPN.com", "pbVpnStealth")}, "${BE.vpnAnon.quote}"`,
            `${label("published-fees")}: the broker's page states its commission as a number. Data: the fee page linked in each row, for example ${cite("DiscreetBroker", "pbDiscreetFees")}, "${BE.discreetFee.quote}"; a broker that quotes on request is not tagged.`,
            `${label("buyer-side")} and ${label("seller-side")}: the broker's page states that it acquires domains for buyers, or sells them for owners. Data: the page linked in each row of the escrow table, for example ${cite("Lumis", "pbLumisFaq")}, "${BE.lumisBuy.quote}"`,
          ],
        },

        { type: "h2", id: "what-would-change-this-answer", text: "What would change this answer" },
        {
          type: "list",
          items: [
            `**Saw.com changes its fee schedule.** Its fees come from the fee schedule read on ${sawRead}.`,
            `**VPN.com quotes your deal.** Its ${pct(P.vpn.pctLow)} to ${pct(P.vpn.pctHigh)} depends on deal size, and the ${usd(P.vpn.minFee)} minimum sets the fee on small deals (${cite("VPN.com", "pbVpnBroker")}).`,
            `**The transfer rules change.** ICANN's Board adopted transfer-policy recommendations on ${fmtDate(I.boardAdoptedTransferRecs.value)} (${cite("ICANN Board", "icannBoardTransfer")}); no effective date is set yet.`,
          ],
        },

        { type: "h2", id: "questions", text: "Questions about premium domain brokers" },
        {
          type: "faq",
          items: [
            {
              question: "What does a premium domain broker charge a buyer?",
              answer: `Between ${pct(lowestBuyer)} and ${pct(P.vpn.pctHigh)} of the agreed price at the brokers that publish a rate, plus an upfront fee of up to ${usd(K.sedoBuyer.serviceFee)}. On ${usd(large)} that is ${usd(cost.atom(large))} at Atom, ${usd(cost.mediaOptions(large))} at MediaOptions, ${usd(cost.saw(large))} at Saw.com and ${usd(cost.sedo(large))} at ${cite("Sedo", "pbSedoBroker")}.`,
            },
            {
              question: "What do domain brokerage services include?",
              answer: `Finding and contacting the owner, negotiating the price, and arranging escrow and the transfer. A buyer-side broker approaches the owner for you, often without naming you; a seller-side broker markets a name to likely buyers, often under an exclusive agreement such as Sedo's ${K.sedoSeller.exclusiveMonths} months. ${cite("Atom", "pbAtomBroker")} says it handles negotiation, escrow, payment and transfer in one place.`,
            },
            {
              question: "Can a broker buy a domain without revealing who I am?",
              answer: `Yes. ${Conf} brokers here state it on their own pages, among them ${cite("MediaOptions", "pbMoBuy")}, Sedo, Atom, Dynadot and DiscreetBroker, which works under NDA. VPN.com says the owner is not told who the buyer is, though a purchase agreement can disclose it near the end.`,
            },
            {
              question: "Should I sell a premium domain through a broker or a marketplace?",
              answer: `A marketplace costs less, ${pct(LOWEST_LISTING_PCT)} at Porkbun and ${pct(S.namesiloCommissionPct.value)} at NameSilo Marketplace and Atom Standard, but waits for buyers. A broker costs ${pct(lowestSeller)} to ${pct(K.sawSeller.pct)} and contacts buyers itself, often under an exclusive agreement such as ${cite("Sedo's", "pbSedoTerms")} ${K.sedoSeller.exclusiveMonths} months.`,
            },
            {
              question: "Which escrow service do domain brokers use?",
              answer: `Brannans, DiscreetBroker, MediaOptions and VPN.com name Escrow.com, which charges ${pct(t1.ratePct)} up to ${usd(t1.upTo)} and ${pct(t2.ratePct)} up to ${usd(t2.upTo)} (${cite("Escrow.com", "escrowFees")}). Atom handles escrow itself and Sedo includes its transfer service at no charge.`,
            },
          ],
        },
      ],
    };
  },
};
