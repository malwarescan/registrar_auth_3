import { escrowFee } from "../escrow";
import { FACTS, cite, fmtDate, pct, usd } from "../facts";
import { atomPremiumPct, escrowMinBreakEven, escrowNetSellerPays, netPayout, priceToMatch } from "../sell";
import type { BlogPost } from "../types";
import { LOWEST_LISTING_PCT, MARKETPLACES } from "@/lib/tags/marketplace";
import { computeTags, planBadges, tagSummaries, type TagInput } from "@/lib/tags/tags";
import { tagMethodBlocks } from "../tag-method";

const S = FACTS.sell;
const E = FACTS.escrow;
const I = FACTS.icann;
const [t1, t2] = E.tiers;
const ft = S.afternicFastTransferEligibility;

export const whereToSellPost: BlogPost = {
  slug: "where-to-sell-a-domain-commissions-and-payouts",
  title: "Where to sell a domain: marketplace commissions and what you keep at $500, $5,000 and $50,000",
  description:
    "Seller commissions, payout methods and payout timing at the NameSilo Marketplace, Afternic, Sedo, Atom, Dynadot, Porkbun, Saw.com and Namecheap, from their own fee pages, with the amount you keep at three sale prices and the price a higher-commission route has to reach to leave you the same.",
  seoTitle: "Where to Sell a Domain: Commissions and Payouts",
  metaDescription:
    "Porkbun takes 7%, NameSilo and Atom Standard 7.5%, Dynadot 10%, Sedo 15%, Afternic 15% to 30%. What you keep at $500, $5,000 and $50,000, and payouts.",
  archetype: "explainer_guide",
  primaryChannel: "seo_aeo",
  datePublished: "2026-12-03",
  status: "approved",
  // namesilo.com's Marketplace support page is the primary source for the 7.5% base rate every comparison here starts from.
  linkOwner: true,
  approval: { by: "site owner (in chat: \"work autonomously\" / \"publish all of them now\")", date: "2026-12-03" },
  critic: { date: "2026-12-21", passes: 9, result: "clean on pass 7 (pass 1: 18 findings fixed; pass 2: 10; pass 3: 1; pass 4: 1; 9 Dec Porkbun/Saw.com/Namecheap edit, pass 6: 5 findings fixed, pass 7 clean); 11 Dec row-tags edit (TAGS-SPEC): answer-first lead, computed tags and their rules, pass 8 clean (scripts/qa-tags.tsx); 11 Dec NameSilo support page read in Safari: no-minimum and no-listing-fee tags, lead and minimum sentences updated, badge placement per TAGS-SPEC rules 8-12, gated by scripts/qa-tags.tsx; 21 Dec visibility audit W1: Dan.com row and FAQ restated as the recorded 301 to Afternic (fetch-outcome wording removed), minimum sentence restated as exact NameSilo and Sedo .com cells, pass 9 clean (scripts/qa-blog.tsx, LACK_WORDING)" },
  evidence: {
    trigger:
      "\"how to sell a domain name\" had 745 impressions at position 27.5 with 0 clicks on namesilo.com (GSC, 90 days); the marketplace fee pages that decide what a seller keeps are spread over six sites, and NameSilo's own pages give two different commission figures (7.5%, and \"between 3.0-7.5%\").",
    numbers: [
      { label: "Example sale price (small)", value: "$500", source: "Illustrative input from data/blog-facts.json sell.saleSizes", date: "2026-12-03" },
      { label: "Example sale price (mid)", value: "$5,000", source: "Illustrative input from data/blog-facts.json sell.saleSizes", date: "2026-12-03" },
      { label: "Example sale price (large)", value: "$50,000", source: "Illustrative input from data/blog-facts.json sell.saleSizes", date: "2026-12-03" },
      { label: "GSC: how to sell a domain name", value: "745 impressions, position 27.5, 0 clicks", source: "citations/tld_hubs/analysis/buyer-profiles-2026-12-03/profiles.md (P7 weak-answer evidence)", date: "2026-12-03" },
    ],
    rejectedAlternatives: [
      { option: "Rank the marketplaces", why: "The only sell-through statements are the marketplaces' own unaudited claims, so a ranking would rest on marketing copy; the post shows what each route keeps and the break-even price instead." },
      { option: "Use 3% for the NameSilo Marketplace", why: "Only NameSilo's 2020 selling guide gives a range starting at 3.0%, without saying when it applies; the support page and a March 2026 NameSilo post state 7.5%." },
      { option: "Include Spaceship", why: "Spaceship's SellerHub page returned HTTP 403 to a plain request on 3 December 2026 and again on 8 December 2026, so it is left out. Porkbun's marketplace agreement and a Namecheap help article, both read on 8 December 2026, state their commissions and are now included." },
    ],
    artifacts: [
      "data/blog-facts.json (sell)",
      "lib/blog/sell.ts",
      "citations/tld_hubs/analysis/namemog-blog-2026-12-03/manifest.jsonl",
      "citations/tld_hubs/analysis/namemog-compare-2026-12-08/manifest.json (Porkbun, Namecheap and Saw.com captures)",
      "citations/tld_hubs/analysis/namemog-tags-2026-12-11/manifest.jsonl (row-tag statements: NameSilo, Atom, Dynadot, Porkbun; NameSilo's Marketplace support page read in the owner's Safari on 11 December 2026)",
      "lib/tags/marketplace.ts (row-tag inputs and rules)",
    ],
  },
  build: () => {
    const [small, mid, large] = S.saleSizes.value;
    const sizes = [small, mid, large];
    const base = S.namesiloCommissionPct.value;
    // Porkbun's marketplace rate is the lowest published listing commission; break-evens are measured against it.
    const floor = S.porkbunMarketplacePct.value;
    const keep = (rate: number) => sizes.map((p) => usd(netPayout(p, rate)));
    const keepWithMin = (rate: number) => sizes.map((p, i) => (i === 0 ? `up to ${usd(netPayout(p, rate))}` : usd(netPayout(p, rate))));
    const premiumKeep = sizes.map((p) => `${usd(netPayout(p, atomPremiumPct(p)))} (${pct(atomPremiumPct(p))})`);
    const matchRates = [S.afternicBasicNsPct.value, S.sedoMlsPct.value, S.afternicBasicPct.value, S.afternicBoostPct.value];
    const [p1, p2, p3, p4] = S.atomPremiumTiers.value;
    const payLink = S.dynadotPayLinkPct.value;
    const atomPay = S.atomPayPct.value;
    const lowest = Math.min(...matchRates);
    const highest = Math.max(...matchRates);
    const fastTlds = ft.value.split(";")[0];
    const card = E.cardOrPaypalExtraPct.value;
    const M = MARKETPLACES;
    // The "what you keep" rows. `tag` is the route's row-tag input; buyer-found routes (pay links, escrow) have no listing commission to compare.
    const keepRows: Array<{ cells: string[]; tag?: TagInput }> = [
      { cells: ["AtomPay (buyer already found; Atom's seller terms)", pct(atomPay), ...keepWithMin(atomPay)] },
      { cells: ["Dynadot Pay Link (buyer already found)", pct(payLink), ...keepWithMin(payLink)] },
      { cells: ["Escrow.com, seller pays the whole fee, buyer pays by wire or ACH (buyer already found)", `${pct(t1.ratePct)} (min ${usd(t1.minFee)}) / ${pct(t2.ratePct)} (min ${usd(t2.minFee)})`, ...sizes.map((p) => usd(escrowNetSellerPays(p)))] },
      { cells: ["Porkbun marketplace (fixed price)", pct(S.porkbunMarketplacePct.value), ...keepWithMin(S.porkbunMarketplacePct.value)], tag: M.porkbun },
      { cells: ["NameSilo Marketplace", pct(base), ...keep(base)], tag: M.namesilo },
      { cells: ["Atom Standard", pct(S.atomStandardPct.value), ...keep(S.atomStandardPct.value)], tag: M.atomStandard },
      { cells: ["Saw.com self brokerage", `${pct(S.sawMarketplacePct.value)} (min ${usd(S.sawMarketplacePct.minCommission)})`, ...sizes.map((p) => usd(netPayout(p, S.sawMarketplacePct.value, S.sawMarketplacePct.minCommission)))], tag: M.sawSelf },
      { cells: ["Dynadot user listing or auction", pct(S.dynadotListingPct.value), ...keepWithMin(S.dynadotListingPct.value)], tag: M.dynadot },
      { cells: ["Namecheap Market Buy Now", pct(S.namecheapBuyNowPct.value), ...keepWithMin(S.namecheapBuyNowPct.value)], tag: M.namecheap },
      { cells: ["Sedo Buy Now, parked with Sedo (no minimum on .com)", pct(S.sedoParkedBuyNowPct.value), ...keep(S.sedoParkedBuyNowPct.value)], tag: M.sedoParked },
      { cells: ["Sedo marketplace (no minimum on .com)", pct(S.sedoStandardPct.value), ...keep(S.sedoStandardPct.value)], tag: M.sedo },
      { cells: ["Afternic Basic, GoDaddy Aftermarket nameservers", pct(S.afternicBasicNsPct.value), ...keep(S.afternicBasicNsPct.value)], tag: M.afternicBasicNs },
      { cells: ["Atom Plus", pct(S.atomPlusPct.value), ...keep(S.atomPlusPct.value)], tag: M.atomPlus },
      { cells: ["SedoMLS", pct(S.sedoMlsPct.value), ...keep(S.sedoMlsPct.value)], tag: M.sedoMls },
      { cells: ["Afternic Boost, GoDaddy Aftermarket nameservers", pct(S.afternicBoostNsPct.value), ...keep(S.afternicBoostNsPct.value)], tag: M.afternicBoostNs },
      { cells: ["Afternic Basic", pct(S.afternicBasicPct.value), ...keep(S.afternicBasicPct.value)], tag: M.afternicBasic },
      { cells: ["Afternic Boost", pct(S.afternicBoostPct.value), ...keep(S.afternicBoostPct.value)], tag: M.afternicBoost },
      { cells: ["Atom Premium", `${pct(p1.pct)} to ${usd(p1.upTo!)}, ${pct(p2.pct)} to ${usd(p2.upTo!)}, ${pct(p3.pct)} to ${usd(p3.upTo!)}`, ...premiumKeep] },
    ];
    const keepTagged = keepRows.filter((r) => r.tag);
    // Listing rows are compared against the lowest listing rate on the selling pages (Porkbun's today).
    const taggedRows = computeTags(keepTagged.map((r) => r.tag!), LOWEST_LISTING_PCT);
    const keepTags = keepRows.map((r) => (r.tag ? taggedRows[keepTagged.indexOf(r)] : []));
    // Badge cells: no listing fee on the route's name, commission tags on the commission, no minimum fee on the smallest sale
    // (the cell a minimum would change; "up to" marks the cells where a minimum may apply).
    const keepPlan = planBadges(keepTags, { "no-listing-fee": 0, "lowest-commission": 1, "no-escrow-fee": 1, "no-minimum": 2 }, keepRows.map((r) => r.tag?.pct));

    return {
      sources: [
        "nsMarketplace", "nsBrokerBlog", "nsSellBlog", "nsMarketplacesBlog",
        "afternicSell", "afternicAbout", "afternicFastTransfer", "danCom",
        "sedoSell", "sedoCost", "sedoMls", "sedoMlsPremium", "sedoParked", "sedoBrokerTransfer", "sedoBuyerCost", "sedoTransferSteps", "sedoPayouts",
        "atomSell", "atomSellerTerms", "atomCommission", "atomListings",
        "dynadotMarket", "dynadotPayLink", "dynadotPayout",
        "porkbunMarketplaceTerms", "porkbunAuctionTerms", "sedoPriceList", "sawFeeSchedule", "namecheapMarketCommission", "dynadotOpenMarketplace",
        "escrowFees", "escrowWhoPays", "icannBoardTransfer", "gnsoTprReport", "dnbbSellGuide",
      ],
      blocks: [
        {
          type: "p",
          text: `Without a buyer yet, list where the commission is lowest: ${cite("Porkbun", "porkbunMarketplaceTerms")} takes ${pct(floor)} on marketplace sales, the ${cite("NameSilo Marketplace", "nsMarketplace")} ${pct(base)}, no escrow fees, no minimums or listing fees ("No minimums or listing fees" on its support page; "NameSilo Marketplace charges sellers ${pct(base)} with no escrow fees" in ${cite("a NameSilo blog post", "nsBrokerBlog")}), an ${cite("Atom Standard", "atomListings")} listing ${pct(S.atomStandardPct.value)} with no listing fee, Saw.com self brokerage ${pct(S.sawMarketplacePct.value)} (${usd(S.sawMarketplacePct.minCommission)} minimum), ${cite("Dynadot", "dynadotOpenMarketplace")} ${pct(S.dynadotListingPct.value)} with no listing fee, Namecheap ${pct(S.namecheapBuyNowPct.value)}, ${cite("Sedo", "sedoPriceList")} ${pct(S.sedoStandardPct.value)} with no minimum fee on .com, and Afternic ${pct(lowest)} to ${pct(highest)}. Afternic says it lists names with ${S.afternicPartners.partners}+ distribution partners, but a ${usd(mid)} sale there has to reach ${usd(priceToMatch(mid, floor, lowest))} to ${usd(priceToMatch(mid, floor, highest))} to leave as much as the ${pct(floor)} sale, and no marketplace states a price uplift that can be checked against that break-even. Once you have a buyer, a pay link keeps more than a ${pct(base)} listing wherever no minimum applies (${cite("Dynadot's Pay Link", "dynadotPayLink")} is ${pct(payLink)}, AtomPay ${pct(atomPay)} in ${cite("Atom's seller terms", "atomSellerTerms")}), and ${cite("Escrow.com", "escrowFees")} paid by the seller (${pct(t1.ratePct)}, ${usd(t1.minFee)} minimum) keeps more than both above ${usd(escrowMinBreakEven(atomPay))}, if the buyer pays by wire or ACH; card or PayPal adds ${pct(card)}.`,
        },

        {
          type: "p",
          text: `For the wider selling process (choosing between a registrar marketplace, an aftermarket listing and a broker, pricing the name and closing through escrow), ${cite("DN Black Book's guide to selling a domain name", "dnbbSellGuide")} walks through each channel and lists the registrar marketplaces, NameSilo Marketplace among them.`,
        },

        { type: "h2", id: "answer-by-situation", text: "Answer by situation" },
        {
          type: "table",
          caption: "Pick the first row that matches. Every rate is from the marketplace's own page, listed under Sources with the date it was checked.",
          columns: ["Your situation", "What to do", "Why (sourced)", "Check first"],
          rows: [
            [
              "You have already agreed a price with a buyer",
              `Close through a pay link or escrow instead of listing. Cost: Dynadot Pay Link ${pct(payLink)}; AtomPay ${pct(atomPay)} in Atom's seller terms; Escrow.com ${pct(t1.ratePct)} with a ${usd(t1.minFee)} minimum up to ${usd(t1.upTo)}, ${pct(t2.ratePct)} with a ${usd(t2.minFee)} minimum up to ${usd(t2.upTo)}, plus ${pct(card)} if the buyer pays by card or PayPal.`,
              `Dynadot charges a ${pct(payLink)} commission on Pay Link sales (${cite("Dynadot", "dynadotPayLink")}). Atom's ${cite("seller terms", "atomSellerTerms")} put AtomPay at ${pct(atomPay)}, while its ${cite("commission article", "atomCommission")} says "Starting at ${pct(S.atomPayPct.articleFromPct)}". Escrow.com's tiers and the card or PayPal charge are on its ${cite("fee page", "escrowFees")}, and the fee can be paid by the buyer, the seller or split 50/50 (${cite("Escrow.com FAQ", "escrowWhoPays")}).`,
              `Who pays the fee and how the buyer pays. Seller-paid escrow costs less than a ${pct(base)} listing above ${usd(escrowMinBreakEven(base))}, less than the Pay Link above ${usd(escrowMinBreakEven(payLink))} and less than AtomPay above ${usd(escrowMinBreakEven(atomPay))}.`,
            ],
            [
              `The price will be under ${usd(S.atomRetailMinimum.value)}`,
              `Avoid routes with a fixed minimum: Afternic's ${usd(S.afternicMinCommission.value)} minimum is ${pct(S.afternicBasicNsPct.value)} of a ${usd(S.atomRetailMinimum.value)} sale and more below it, and Atom takes no retail sale under ${usd(S.atomRetailMinimum.value)}, pointing such names to its Wholesale Marketplace or Reverse Auctions. Cost at NameSilo: ${pct(base)} with no minimum, so ${usd(netPayout(S.atomRetailMinimum.value, base))} kept on a ${usd(S.atomRetailMinimum.value)} sale; Dynadot ${pct(S.dynadotListingPct.value)}.`,
              `Afternic charges a ${usd(S.afternicMinCommission.value)} minimum commission on every sale (${cite("Afternic", "afternicSell")}), and Atom's minimum retail transaction is ${usd(S.atomRetailMinimum.value)} (${cite("Atom", "atomCommission")}). NameSilo's support page states "No minimums or listing fees" (${cite("NameSilo Marketplace", "nsMarketplace")}, read ${fmtDate(FACTS.sources.nsMarketplace.checked)}).`,
              `The fee shown when you create the listing. Sedo's ${cite("price list", "sedoPriceList")} charges no minimum fee on Category I extensions such as .com and ${S.sedoMinCommission.categoryTwoMin} USD on Category II.`,
            ],
            [
              "No buyer yet; you will set a price and wait",
              `List on a low-commission marketplace. Cost: ${pct(S.porkbunMarketplacePct.value)} at Porkbun (fixed-price listings); ${pct(base)} at the NameSilo Marketplace or as an Atom Standard listing; ${pct(S.sawMarketplacePct.value)} with Saw.com self brokerage (${usd(S.sawMarketplacePct.minCommission)} minimum; minimum payment-plan commission ${pct(S.sawPaymentPlan.pct)} of the price plus the transfer cost, or ${usd(S.sawPaymentPlan.min)} plus that cost, while Saw.com premium brokerage sets a ${usd(S.sawPaymentPlan.premiumMin)} minimum payment-plan commission); ${pct(S.dynadotListingPct.value)} at Dynadot and on Namecheap Market Buy Now.`,
              `NameSilo states a ${pct(base)} seller commission (${cite("NameSilo Marketplace", "nsMarketplace")}), as does ${cite("its blog guide to domain marketplaces", "nsMarketplacesBlog")}, and a NameSilo blog post adds that there is no separate escrow fee (${cite("NameSilo blog", "nsBrokerBlog")}). Atom Standard listings are ${pct(S.atomStandardPct.value)}, need no approval and are not exclusive (${cite("Atom listings", "atomListings")}). Dynadot charges ${pct(S.dynadotListingPct.value)} on user listings and auctions (${cite("Dynadot", "dynadotMarket")}). Porkbun takes ${pct(S.porkbunMarketplacePct.value)} on marketplace sales and ${pct(S.porkbunAuctionPct.value)} on user auctions (${cite("Porkbun marketplace agreement", "porkbunMarketplaceTerms")}, ${cite("auction agreement", "porkbunAuctionTerms")}); Saw.com's self brokerage ${pct(S.sawMarketplacePct.value)} or ${usd(S.sawMarketplacePct.minCommission)}, whichever is higher (${cite("Saw.com fee schedule", "sawFeeSchedule")}); Namecheap ${pct(S.namecheapBuyNowPct.value)} on Market Buy Now sales (${cite("Namecheap", "namecheapMarketCommission")}).`,
              "How buyers will find it. Atom says its inventory is syndicated to registrars and domain platforms, and that Standard listings get limited visibility in its Premium Marketplace.",
            ],
            [
              "You want the name shown in registrars' domain search results",
              `List on Afternic or in SedoMLS. Cost: Afternic ${pct(S.afternicBasicPct.value)} (Basic) or ${pct(S.afternicBoostPct.value)} (Boost), ${pct(S.afternicBasicNsPct.value)} or ${pct(S.afternicBoostNsPct.value)} with GoDaddy Aftermarket nameservers, ${usd(S.afternicMinCommission.value)} minimum; SedoMLS ${pct(S.sedoMlsPct.value)}. Atom Plus (${pct(S.atomPlusPct.value)}) adds visibility on partner network sites.`,
              `Afternic says it has ${S.afternicPartners.value} (${cite("Afternic", "afternicAbout")}); every listing joins its Standard Network, and names that qualify for Fast Transfer also get its Premium Network at the same commission (${cite("Fast Transfer", "afternicFastTransfer")}). Sedo says SedoMLS reaches ${S.sedoPartners.value} and that the ${pct(S.sedoMlsPct.value)} covers each partner's fee (${cite("Sedo", "sedoSell")}, ${cite("SedoMLS FAQ", "sedoMls")}). Atom Plus is described on ${cite("Atom's listings page", "atomListings")}.`,
              `For Afternic's Premium Network (Fast Transfer): ${fastTlds}; a Buy Now price below ${usd(ft.maxPrice)}; ${ft.minDays} days or longer at a supported registrar; not within ${ft.expiryDays} days of expiry or under a ${ft.lockDays}-day lock. For SedoMLS Premium: a Buy Now price and a participating registrar (${cite("Sedo FAQ", "sedoMlsPremium")}).`,
            ],
            [
              "A high-value name you want someone else to sell",
              `Use a broker or a curated listing. Cost: Sedo brokerage ${pct(S.sedoBrokeragePct.low)} for the seller (the buyer's broker side is ${pct(S.sedoBrokeragePct.high)} plus a ${usd(FACTS.buying.sedoBuyerBrokerage.serviceFee)} service fee); Atom Premium ${pct(p3.pct)} from ${usd(p3.from!)} to ${usd(p3.upTo!)} and ${pct(p4.pct)} from ${usd(p4.from!)}.`,
              `Sedo's seller cost FAQ gives ${pct(S.sedoBrokeragePct.low)} for selling through its brokerage service (${cite("Sedo cost FAQ", "sedoCost")}); the ${pct(S.sedoBrokeragePct.high)} in its broker transfer FAQ matches the buyer-side brokerage commission in its buyer cost FAQ, which adds a ${usd(FACTS.buying.sedoBuyerBrokerage.serviceFee)} service fee (${cite("Sedo broker FAQ", "sedoBrokerTransfer")}, ${cite("Sedo buyer cost FAQ", "sedoBuyerCost")}). Atom Premium listings need approval, must use Atom name servers, need ${S.atomStandardRemovalNoticeDays.premiumDays} days' notice to remove, and are exclusive to Atom except on platforms approved under its Partial Exclusivity Policy (${cite("Atom seller terms", "atomSellerTerms")}).`,
              "That Sedo's 15% seller brokerage rate applies to your deal, in writing, before you agree. Selling an Atom Premium name off-platform during the notice period still owes Atom its commission.",
            ],
            [
              "Your name was listed on Dan.com",
              `Ask Afternic in writing which plan and rate apply to a former Dan.com listing. Cost: Afternic's own rates are ${pct(lowest)} to ${pct(highest)}.`,
              `On ${fmtDate(FACTS.sources.danCom.checked)} dan.com answered with an HTTP 301 redirect to afternic.com (${cite("dan.com", "danCom")}).`,
              "Where the listing now appears and under which commission plan.",
            ],
          ],
        },

        { type: "h2", id: "what-you-need-to-decide", text: "What you need to decide" },
        {
          type: "list",
          items: [
            `**The price.** It sets the tier at ${cite("Escrow.com", "escrowFees")} and ${cite("Atom Premium", "atomCommission")}, and below ${usd(S.atomRetailMinimum.value)} it decides whether a minimum commission eats the sale.`,
            `**Whether a buyer is already waiting.** Once you have a buyer, a ${pct(atomPay)} or ${pct(payLink)} pay link (${cite("Atom seller terms", "atomSellerTerms")}, ${cite("Dynadot Pay Link", "dynadotPayLink")}) costs less than a ${pct(base)} listing where no minimum applies, and seller-paid escrow does too above ${usd(escrowMinBreakEven(base))}.`,
            `**Where the domain is registered, and since when.** ${cite("Afternic's Fast Transfer", "afternicFastTransfer")} needs ${ft.minDays} days or more at a supported registrar and no ${ft.lockDays}-day lock; SedoMLS Premium needs a participating registrar.`,
            `**Which nameservers you will use.** Afternic's ${pct(S.afternicBasicNsPct.value)} and ${pct(S.afternicBoostNsPct.value)} rates need GoDaddy Aftermarket nameservers, Atom Premium requires Atom's name servers at all times, Atom's terms require nameservers pointed to Atom during a Standard listing's ${S.atomStandardRemovalNoticeDays.value}-day removal notice, and Sedo's ${pct(S.sedoParkedBuyNowPct.value)} Buy Now rate needs the name parked with Sedo (${cite("Sedo parking FAQ", "sedoParked")}). These conditions conflict, so check which one each listing depends on.`,
            `**How you want to be paid.** ${cite("Sedo", "sedoPayouts")} pays by PayPal up to ${S.sedoPayoutMethods.paypalMax.toLocaleString("en-US")} USD, by wire for any amount, or by ACH to a US bank account for Sedo accounts with a US or Canadian address, up to ${S.sedoPayoutMethods.paypalMax.toLocaleString("en-US")} USD; NameSilo by ${S.namesiloPayoutMethods.value} (${cite("NameSilo's selling guide", "nsSellBlog")}), ${S.namesiloPayoutTiming.value} (${cite("NameSilo Marketplace", "nsMarketplace")}); Porkbun pays cash only by PayPal, every weekday on sales ${S.porkbunPayout.days} days old or older, and account credit can't be withdrawn (${cite("Porkbun agreement", "porkbunMarketplaceTerms")}).`,
          ],
        },

        { type: "h2", id: "walkthrough", text: "Step by step: from asking price to payout" },
        {
          type: "list",
          ordered: true,
          items: [
            `**Work out what you keep at your price (free).** Multiply the price by one minus the commission, then check the minimums: ${cite("Escrow.com's", "escrowFees")} is ${usd(t1.minFee)} up to ${usd(t1.upTo)}, ${cite("Afternic's", "afternicSell")} ${usd(S.afternicMinCommission.value)}; Sedo charges none on .com and ${S.sedoMinCommission.categoryTwoMin} USD on Category II extensions (${cite("Sedo price list", "sedoPriceList")}); NameSilo states "No minimums or listing fees" (${cite("NameSilo Marketplace", "nsMarketplace")}); Atom's minimum retail transaction is ${usd(S.atomRetailMinimum.value)}.`,
            `**If a buyer is waiting, send a pay link or open escrow (${pct(t2.ratePct)} to ${pct(payLink)} plus any minimum).** A pay link at ${pct(atomPay)} or ${pct(payLink)} costs less than ${cite("Escrow.com", "escrowFees")} below ${usd(escrowMinBreakEven(payLink))} where no minimum applies; above ${usd(escrowMinBreakEven(atomPay))} seller-paid escrow costs less than both, as long as the buyer doesn't pay by card or PayPal.`,
            `**Without a buyer, choose between a low commission and distribution (${pct(floor)} to ${pct(highest)} on a sale).** Porkbun's ${pct(floor)} keeps the most per sale and a ${pct(base)} listing (NameSilo, Atom Standard) is next; Afternic and SedoMLS charge ${pct(lowest)} to ${pct(highest)} for listing at partners. NameSilo's own 2020 selling guide, updated ${fmtDate(S.namesiloOlderRange.updated)}, says "${S.namesiloOlderRange.value}" (${cite("NameSilo blog", "nsSellBlog")}); its Marketplace support page states ${pct(base)}, so the tables below use ${pct(base)} for NameSilo.`,
            `**Check the nameserver and exclusivity conditions before listing in two places (free).** Atom Standard listings aren't exclusive; Afternic's reduced rates need GoDaddy Aftermarket nameservers, which conflicts with Atom's nameserver condition during a Standard listing's removal notice (${cite("Atom seller terms", "atomSellerTerms")}). Afternic names outside Fast Transfer stay in its Standard Network, where you complete the transfer by hand.`,
            `**Set the payout method before the sale (free by PayPal at Sedo up to ${S.sedoPayoutMethods.paypalMax.toLocaleString("en-US")} USD).** Sedo says most banks charge a fee to receive a wire and it isn't responsible for bank charges (${cite("Sedo payouts", "sedoPayouts")}). Dynadot pays sale proceeds into a Sales Balance you withdraw from, and PayPal may deduct a fee (${cite("Dynadot payouts", "dynadotPayout")}). Escrow.com pays out by ACH at ${usd(E.disbursementAch.value)} (US only), US wire at ${usd(E.disbursementUsWire.value)} or international wire at ${usd(E.disbursementIntlWire.value)}.`,
            `**Transfer when told to (payout follows the transfer).** Sedo issues funds, less commission, once new ownership is confirmed (${cite("Sedo transfer FAQ", "sedoTransferSteps")}). Afternic releases payment after the transfer, or at once with Fast Transfer, where the transfer is automatic. If Atom can't get the buyer's transfer instructions within ${S.atomBuyerInstructionsBusinessDays.value} business days, it may ask you to move the domain to Atom's ownership to be paid.`,
          ],
        },

        { type: "h2", id: "what-you-keep", text: "What you keep at each sale size" },
        {
          type: "p",
          text: `The table subtracts each published commission and nothing else: no payout-method fee, bank charge or tax. ${cite("Escrow.com's fee page", "escrowFees")} sets a ${usd(t1.minFee)} minimum that applies at ${usd(small)}, and ${cite("Afternic's", "afternicSell")} ${usd(S.afternicMinCommission.value)} minimum doesn't bind at these prices. AtomPay's, Dynadot's, Namecheap's and Porkbun's ${usd(small)} cells are upper bounds; the NameSilo (${cite("NameSilo Marketplace", "nsMarketplace")}) and Sedo .com (${cite("Sedo price list", "sedoPriceList")}) cells are exact, as neither charges a minimum there.`,
        },
        {
          type: "table",
          caption: `Amount the seller keeps after the commission, at ${usd(small)}, ${usd(mid)} and ${usd(large)}. Rates from ${cite("Atom", "atomCommission")}, ${cite("Atom seller terms", "atomSellerTerms")}, ${cite("Dynadot", "dynadotMarket")}, ${cite("Dynadot Pay Link", "dynadotPayLink")}, ${cite("Escrow.com", "escrowFees")}, ${cite("NameSilo", "nsMarketplace")}, ${cite("Sedo", "sedoParked")}, ${cite("SedoMLS", "sedoMls")}, ${cite("Porkbun", "porkbunMarketplaceTerms")}, ${cite("Saw.com", "sawFeeSchedule")}, ${cite("Namecheap", "namecheapMarketCommission")} and ${cite("Afternic", "afternicSell")}.`,
          columns: ["Route", "Commission", usd(small), usd(mid), usd(large)],
          rows: keepRows.map((r) => r.cells),
          tags: { rows: keepTags, plan: keepPlan },
        },
        // One sentence per tag that fires, naming every tagged route (TAGS-SPEC rule 3).
        { type: "p", text: tagSummaries(keepTagged.map((r) => r.tag!), taggedRows).join(" ") },
        {
          type: "p",
          text: `A route that charges more than ${pct(floor)} leaves you the same amount only if it sells the name for more. The marketplaces state their own figures: ${cite("Afternic", "afternicSell")} that Boost "can contribute to a ${pct(S.afternicReachClaims.boostPct)} increase in sales performance" and that Fast Transfer names get the highest average sale price, ${cite("Sedo", "sedoSell")} that SedoMLS brings three-times faster sales. None gives a price uplift you can set against this break-even table.`,
        },
        {
          type: "table",
          caption: `Sale price needed to keep what a ${pct(floor)} sale at Porkbun keeps (up to ${keep(floor).join(", ")}, before any minimum), at the commissions of ${cite("Afternic", "afternicSell")} and ${cite("SedoMLS", "sedoMls")}.`,
          columns: ["Commission", `Matches ${usd(small)} at ${pct(floor)}`, `Matches ${usd(mid)} at ${pct(floor)}`, `Matches ${usd(large)} at ${pct(floor)}`],
          rows: matchRates.map((rate) => [pct(rate), ...sizes.map((p) => usd(priceToMatch(p, floor, rate), true))]),
        },

        ...tagMethodBlocks("marketplace"),

        { type: "h2", id: "what-would-change-this-answer", text: "What would change this answer" },
        {
          type: "list",
          items: [
            `**NameSilo explains its ${pct(S.namesiloOlderRange.low)} figure.** If a NameSilo page says when a commission below ${pct(base)} applies, its rows change; ${cite("NameSilo's 2020 selling guide", "nsSellBlog")} gives the lower figure.`,
            `**Sedo moves an extension between categories.** Its ${cite("price list", "sedoPriceList")}, checked ${fmtDate(FACTS.sources.sedoPriceList.checked)}, puts .com in Category I with no minimum fee; a Category II name pays at least ${S.sedoMinCommission.categoryTwoMin} USD.`,
            "**A commission plan changes.** Afternic's Basic and Boost plans and Atom's listing levels are priced on the dates under Sources; check the plan in your account before you list.",
            `**The transfer locks change.** Fast Transfer excludes names held less than ${ft.minDays} days or under a ${ft.lockDays}-day lock. ICANN's Board adopted transfer-policy recommendations on ${fmtDate(I.boardAdoptedTransferRecs.value)} (${cite("ICANN Board", "icannBoardTransfer")}) that set a ${I.newLockHours.value}-hour (${I.newLockHours.days}-day) restriction after registration and after a transfer and remove the ${I.lockAfterChangeOfRegistrantDays.value}-day lock after a change of registrant (${cite("GNSO final report", "gnsoTprReport")}). No effective date is set yet.`,
            `**Payout costs.** The tables leave out bank wire fees, PayPal fees, currency conversion and ${cite("Escrow.com's", "escrowFees")} ${usd(E.intlWireBuyerFee.value)} fee when a buyer outside the US pays by international wire.`,
          ],
        },

        { type: "h2", id: "questions", text: "Questions about selling a domain" },
        {
          type: "faq",
          items: [
            {
              question: `Is the NameSilo Marketplace commission ${pct(S.namesiloOlderRange.low)} or ${pct(base)}?`,
              answer: `${pct(base)}, paid by the seller, per ${cite("NameSilo's Marketplace support page", "nsMarketplace")} and a March 2026 NameSilo post that adds there is no separate escrow fee. NameSilo's 2020 selling guide says "${S.namesiloOlderRange.value}"; this post uses the ${pct(base)} on the current support page.`,
            },
            {
              question: "Afternic or SedoMLS for registrar distribution?",
              answer: `Afternic charges ${pct(S.afternicBasicPct.value)} on its Basic plan, or ${pct(S.afternicBasicNsPct.value)} with GoDaddy Aftermarket nameservers, and names ${S.afternicPartners.partners}+ partners. SedoMLS charges ${pct(S.sedoMlsPct.value)} and names more than ${S.sedoPartners.partners}. Their sales claims are their own, so compare the commission at your price and whether the name qualifies for Fast Transfer or SedoMLS Premium.`,
            },
            {
              question: "Escrow or a marketplace listing when I already have a buyer?",
              answer: `Escrow or a pay link. On a ${usd(mid)} sale the seller-paid Escrow.com fee is ${usd(escrowFee(mid))}, against ${usd(mid - netPayout(mid, base))} at a ${pct(base)} listing, if the buyer pays by wire or ACH. Below ${usd(escrowMinBreakEven(base))} the ${usd(t1.minFee)} escrow minimum costs more than a ${pct(base)} listing; a ${pct(payLink)} pay link costs less wherever no minimum applies.`,
            },
            {
              question: "Is Dan.com still operating?",
              answer: `Dan.com now redirects to Afternic. On ${fmtDate(FACTS.sources.danCom.checked)} ${cite("dan.com", "danCom")} redirected to afternic.com with an HTTP 301. If your name was listed there, ask Afternic in writing which plan and rate now apply; its own rates are ${pct(lowest)} to ${pct(highest)}.`,
            },
          ],
        },
      ],
    };
  },
};
