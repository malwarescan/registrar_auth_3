import { buyerCost, cheaperThanSawBelow, minimumCeiling, sawBelowMediaOptionsMinimum, sellerCost } from "../brokers";
import { FACTS, cite, fmtDate, pct, usd } from "../facts";
import type { BlogPost } from "../types";
import { EVIDENCE } from "@/lib/tags/marketplace";
import { computeTags, lowestPct, planBadges, tagSummaries, type TagInput } from "@/lib/tags/tags";
import { tagMethodBlocks } from "../tag-method";

const K = FACTS.brokers;
const E = FACTS.escrow;
const I = FACTS.icann;
const [t1, t2] = E.tiers;

export const domainBrokerFeesPost: BlogPost = {
  slug: "domain-broker-fees-buyer-and-seller",
  title: "Domain broker fees: what a buyer or a seller pays at $2,500, $10,000 and $50,000",
  description:
    "Buyer-side and seller-side brokerage fees at Saw.com, Sedo, Atom, Dynadot, MediaOptions and Brannans, from each broker's own fee page: the upfront fee, the commission, the minimum, the total at three deal sizes and the prices where the order changes.",
  seoTitle: "Domain Broker Fees for Buyers and Sellers",
  metaDescription:
    "A buyer-side broker adds $1,019.99 to $2,500 to a $10,000 purchase at six brokers; seller-side brokers take 10% to 15%. Totals at three deal sizes.",
  archetype: "explainer_guide",
  primaryChannel: "seo_aeo",
  datePublished: "2026-12-09",
  status: "approved",
  approval: { by: "site owner (in chat: \"approve everything\")", date: "2026-12-09" },
  critic: { date: "2026-12-11", passes: 3, result: "clean on pass 2 (pass 1: 14 findings fixed; pass 2: 6 low wording fixes applied, owner-link request declined per the link quota); 11 Dec row-tags edit (TAGS-SPEC) on the seller table, pass 3 clean (scripts/qa-tags.tsx); 11 Dec answer-first lead, confidential-acquisition FAQ and link to the broker comparison, pass 4 clean" },
  // saw.com's fee schedule is the primary source for Saw.com's buyer and seller brokerage terms.
  linkOwner: true,
  evidence: {
    trigger:
      "Buyers ask what a domain broker charges and sellers ask what brokerage costs; each broker publishes its own terms on its own site, with different upfront fees and minimums, so no single page shows the total at a given price or where one broker stops costing less than another.",
    numbers: [
      { label: "Example agreed price (small)", value: "$2,500", source: "Illustrative input from data/blog-facts.json brokers.examplePrices", date: "2026-12-08" },
      { label: "Example agreed price (mid)", value: "$10,000", source: "Illustrative input from data/blog-facts.json brokers.examplePrices", date: "2026-12-08" },
      { label: "Example agreed price (large)", value: "$50,000", source: "Illustrative input from data/blog-facts.json brokers.examplePrices", date: "2026-12-08" },
    ],
    rejectedAlternatives: [
      { option: "Rank the brokers", why: "No buyer-side broker publishes an acquisition success rate or the discount it negotiates, so the fee is the only comparable number; the post shows the fee at each price and where the order changes." },
      { option: "Fill GoDaddy's and DomainAgents' fees from a third-party page", why: "Both official pages returned HTTP 403 to a plain request on 8 December 2026; the tables carry only fees an official page we could read states." },
      { option: "Include Grit Brokerage and Lumis in the fee tables", why: "Neither publishes an amount; Lumis says only that it charges after the domain is secured." },
    ],
    artifacts: [
      "data/blog-facts.json (brokers)",
      "lib/blog/brokers.ts",
      "citations/tld_hubs/analysis/namemog-compare-2026-12-08/manifest.json",
      "citations/tld_hubs/analysis/namemog-compare-2026-12-08/quote-check.json",
      "lib/tags/marketplace.ts (row-tag inputs and rules)",
    ],
  },
  build: () => {
    const [small, mid, large] = K.examplePrices.value;
    const sizes = [small, mid, large];
    const at = (f: (p: number) => number) => sizes.map((p) => usd(f(p)));
    const sawMinCeiling = minimumCeiling(K.sawBuyer.minCommission, K.sawBuyer.pct);
    const moMinCeiling = minimumCeiling(K.mediaOptionsBuyer.minCommission, K.mediaOptionsBuyer.pct);
    const sedoBelow = cheaperThanSawBelow(K.sedoBuyer.serviceFee, K.sedoBuyer.pct);
    const brannansBelow = cheaperThanSawBelow(K.brannansBuyer.deposit, K.brannansBuyer.pct);
    const sawFloor = K.sawBuyer.minCommission + K.sawBuyer.consultFee;

    const buyerRows: Array<{ name: string; upfront: string; commission: string; f: (p: number) => number }> = [
      { name: `Dynadot (${cite("help page", "dynadotBuyBroker")})`, upfront: `${usd(K.dynadotBuyer.fee)}, non-refundable`, commission: `${pct(K.dynadotBuyer.pct)}, ${usd(K.dynadotBuyer.minCommission)} minimum`, f: buyerCost.dynadot },
      { name: `Atom (${cite("broker page", "atomBroker")})`, upfront: `${usd(K.atomBuyer.startFee)} to start`, commission: pct(K.atomBuyer.pct), f: buyerCost.atom },
      { name: `Saw.com (${cite("fee schedule", "sawFeeSchedule")})`, upfront: `${usd(K.sawBuyer.consultFee)} consultative fee`, commission: `${pct(K.sawBuyer.pct)}, ${usd(K.sawBuyer.minCommission)} minimum`, f: buyerCost.saw },
      { name: `Brannans (${cite("buy page", "brannansBuy")})`, upfront: `${usd(K.brannansBuyer.deposit)} deposit`, commission: pct(K.brannansBuyer.pct), f: buyerCost.brannans },
      { name: `Sedo (${cite("broker page", "sedoBrokerPage")})`, upfront: `${usd(K.sedoBuyer.serviceFee)}, non-refundable`, commission: pct(K.sedoBuyer.pct), f: buyerCost.sedo },
      { name: `MediaOptions (${cite("acquisitions page", "mediaOptionsBuy")})`, upfront: "None", commission: `typically ${pct(K.mediaOptionsBuyer.pct)}, ${usd(K.mediaOptionsBuyer.minCommission)} minimum`, f: buyerCost.mediaOptions },
    ];

    const range = (p: number) => {
      const v = buyerRows.map((r) => r.f(p));
      return `${usd(Math.min(...v))} to ${usd(Math.max(...v))}`;
    };
    /** "Dynadot $269.99, Atom $314, ..." cheapest first at price p. */
    const costsAt = (p: number) =>
      [...buyerRows]
        .sort((a, b) => a.f(p) - b.f(p))
        .map((r) => `${r.name.split(" (")[0]} ${usd(r.f(p))}`)
        .join(", ");

    // Seller-side rows; `tag` is the row-tag input (commission compared within this table, statements from each broker's page).
    const sellerRows: Array<{ cells: string[]; tag: TagInput }> = [
      { cells: ["Dynadot inbound (leads on a Dynadot listing)", `${pct(K.dynadotSeller.pct)}, ${usd(K.dynadotSeller.minCommission)} minimum`, "", ...at(sellerCost.dynadot)], tag: { who: "Dynadot inbound brokerage", pct: K.dynadotSeller.pct, checked: FACTS.sources.dynadotSellBroker.checked } },
      { cells: ["Saw.com premium brokerage", `${pct(K.sawSeller.pct)}, ${usd(K.sawSeller.minCommission)} minimum`, "", ...at(sellerCost.saw)], tag: { who: "Saw.com premium brokerage", pct: K.sawSeller.pct, checked: FACTS.sources.sawFeeSchedule.checked } },
      {
        cells: ["Sedo brokerage", `${pct(K.sedoSeller.pct)}; no minimum on .com`, `Yes, ${K.sedoSeller.exclusiveMonths} months or more`, ...at(sellerCost.sedo)],
        tag: { who: "Sedo brokerage", pct: K.sedoSeller.pct, checked: FACTS.sources.sedoBrokerTerms.checked, evidence: { "no-minimum": EVIDENCE.sedoNoMinimum }, scope: { "no-minimum": ".com and other Category I extensions" } },
      },
      { cells: ["Atom Plus listing (includes brokerage)", pct(FACTS.sell.atomPlusPct.value), "No", ...at(sellerCost.atomPlus)], tag: { who: "Atom Plus", pct: FACTS.sell.atomPlusPct.value, checked: FACTS.sources.atomPlusBrokerage.checked, evidence: { "no-listing-fee": EVIDENCE.atomPlusNoListing } } },
      { cells: ["MediaOptions", `${pct(K.mediaOptionsSeller.pct)}, ${usd(K.mediaOptionsSeller.minCommission)} minimum`, "Yes", ...at(sellerCost.mediaOptions)], tag: { who: "MediaOptions", pct: K.mediaOptionsSeller.pct, checked: FACTS.sources.mediaOptionsSell.checked } },
    ];
    const sellerTags = computeTags(sellerRows.map((r) => r.tag));
    // Badge cells: no listing fee on the broker's name; commission tags on the commission cell, where each minimum is stated.
    const sellerPlan = planBadges(sellerTags, { "no-listing-fee": 0, "lowest-commission": 1, "no-escrow-fee": 1, "no-minimum": 1 }, sellerRows.map((r) => r.tag.pct));

    return {
      sources: [
        "sawFeeSchedule", "sedoBrokerPage", "sedoPriceList", "sedoBrokerTerms", "atomBroker", "atomPlusBrokerage",
        "dynadotBuyBroker", "dynadotSellBroker", "mediaOptionsBuy", "mediaOptionsSell", "brannansBuy",
        "escrowFees", "escrowWhoPays", "icannLookup", "icannTransferPolicy", "icannBoardTransfer",
        "afternicLeaseToOwn", "escrowHolding", "atomPaymentPlan", "sawBuyDomain",
      ],
      blocks: [
        {
          type: "p",
          text: `A buyer-side domain broker adds ${pct(K.dynadotBuyer.pct)} to ${pct(K.sedoBuyer.pct)} of the agreed price plus an upfront fee of up to ${usd(K.sedoBuyer.serviceFee)} at six brokers, so a ${usd(mid)} purchase costs ${usd(buyerCost.dynadot(mid))} more at ${cite("Dynadot", "dynadotBuyBroker")}, ${usd(buyerCost.atom(mid))} at ${cite("Atom", "atomBroker")}, ${usd(buyerCost.saw(mid))} at ${cite("Saw.com", "sawFeeSchedule")}, ${usd(buyerCost.brannans(mid))} at ${cite("Brannans", "brannansBuy")}, ${usd(buyerCost.sedo(mid))} at ${cite("Sedo", "sedoBrokerPage")} and ${usd(buyerCost.mediaOptions(mid))} at ${cite("MediaOptions", "mediaOptionsBuy")}. A seller-side broker takes ${pct(K.dynadotSeller.pct)} to ${pct(K.sawSeller.pct)} of the sale (${usd(sellerCost.dynadot(mid))} to ${usd(sellerCost.saw(mid))} on ${usd(mid)}), and minimums change the order on small deals: Sedo costs less than Saw.com below ${usd(sedoBelow)}. For sixteen brokers side by side, with confidentiality, retainers, exclusivity and escrow, see [Premium domain brokers compared](/blog/premium-domain-brokers-compared).`,
        },

        { type: "h2", id: "answer-by-situation", text: "Answer by situation" },
        {
          type: "table",
          caption: "Pick the first row that matches. Every fee is from the broker's own page, listed under Sources with the date it was checked.",
          columns: ["Your situation", "What to do", "Why (sourced)", "Check first"],
          rows: [
            [
              "The name is listed for sale with a price",
              `Buy at the listing; a broker adds a commission on top. Cost: the price, plus escrow on a private sale (${pct(t1.ratePct)} with a ${usd(t1.minFee)} minimum up to ${usd(t1.upTo)}).`,
              `Escrow.com's tiers are on its ${cite("fee page", "escrowFees")}, and the buyer, the seller or both can pay the fee (${cite("Escrow.com FAQ", "escrowWhoPays")}).`,
              "Whether the listing's marketplace already includes escrow in its checkout.",
            ],
            [
              `The name is not listed and your budget is under ${usd(sawMinCeiling)}`,
              `Use a broker whose minimum doesn't bind at your price. Cost on ${usd(small)}: ${costsAt(small)}.`,
              `Saw.com charges ${pct(K.sawBuyer.pct)} plus a ${usd(K.sawBuyer.consultFee)} consultative fee, or ${usd(K.sawBuyer.minCommission)} plus that fee if higher (${cite("Saw.com fee schedule", "sawFeeSchedule")}); MediaOptions' minimum is typically ${usd(K.mediaOptionsBuyer.minCommission)} (${cite("MediaOptions", "mediaOptionsBuy")}); Dynadot's is ${usd(K.dynadotBuyer.minCommission)} (${cite("Dynadot", "dynadotBuyBroker")}).`,
              `What you lose if no deal closes: Dynadot's ${usd(K.dynadotBuyer.fee)} and Sedo's ${usd(K.sedoBuyer.serviceFee)} are non-refundable.`,
            ],
            [
              `The name is not listed and your budget is ${usd(mid)} to ${usd(large)}`,
              `Compare the percentage; of the minimums, only MediaOptions' typical one still applies, up to ${usd(moMinCeiling)}. Cost on ${usd(large)}: ${costsAt(large)}.`,
              `Dynadot and Atom charge ${pct(K.atomBuyer.pct)}, MediaOptions ${pct(K.mediaOptionsBuyer.pct)} above ${usd(moMinCeiling)} (${cite("MediaOptions", "mediaOptionsBuy")}), Saw.com and Brannans ${pct(K.brannansBuyer.pct)} (${cite("Brannans", "brannansBuy")}), Sedo ${pct(K.sedoBuyer.pct)} (${cite("Sedo price list", "sedoPriceList")}).`,
              "No buyer-side broker publishes an acquisition success rate or the discount it negotiates, so the fee is the only number to compare; MediaOptions says its fee is typical and may be tailored to the deal.",
            ],
            [
              "The sale price must stay private",
              `Avoid publication terms or pay to waive them. Cost at Sedo: ${pct(K.sedoPublicityWaiver.pct)} of the price extra (${usd((mid * K.sedoPublicityWaiver.pct) / 100)} on ${usd(mid)}).`,
              `Sedo's ${cite("price list", "sedoPriceList")} charges the waiver to keep a brokered sale and its price unpublished; Sedo, Atom, Dynadot, Brannans and MediaOptions all say the buyer can stay anonymous during the deal (${cite("Sedo", "sedoBrokerPage")}, ${cite("Atom", "atomBroker")}, ${cite("Dynadot", "dynadotBuyBroker")}, ${cite("Brannans", "brannansBuy")}, ${cite("MediaOptions", "mediaOptionsBuy")}), and Sedo's ${cite("terms", "sedoBrokerTerms")} say it publishes only the sale price and the domain name.`,
              "Whether the broker publishes the sale afterwards; only Sedo's pages say.",
            ],
            [
              "You are selling and want a broker to find the buyer",
              `Compare the commission and the exclusivity term. Cost on ${usd(mid)}: Saw.com, Sedo, Atom Plus and MediaOptions ${usd(sellerCost.saw(mid))} (${pct(K.sawSeller.pct)}); Dynadot's ${pct(K.dynadotSeller.pct)} service (${usd(sellerCost.dynadot(mid))}) only handles leads on a name listed on its marketplace, and its outbound brokerage is ${pct(K.dynadotSeller.outboundPct)} for names typically worth ${usd(K.dynadotSeller.outboundTypicalValue)} or more.`,
              `Sedo's seller brokerage needs an exclusive agreement for at least ${K.sedoSeller.exclusiveMonths} months (${cite("Sedo terms", "sedoBrokerTerms")}); MediaOptions requires an exclusive agreement with a ${usd(K.mediaOptionsSeller.minCommission)} minimum (${cite("MediaOptions", "mediaOptionsSell")}); Dynadot's inbound brokerage is ${pct(K.dynadotSeller.pct)} with a ${usd(K.dynadotSeller.minCommission)} minimum (${cite("Dynadot", "dynadotSellBroker")}).`,
              `Whether your name qualifies: Sedo asks for at least ${K.sedoSellerQualification.visitors.toLocaleString("en-US")} unique visitors a month or ${usd(K.sedoSellerQualification.parkingPerMonth)} a month in parking revenue. Atom Plus is not exclusive.`,
            ],
          ],
        },

        { type: "h2", id: "what-you-need-to-decide", text: "What you need to decide" },
        {
          type: "list",
          items: [
            `**Your ceiling price.** Minimums set the fee on small deals: Saw.com's ${usd(K.sawBuyer.minCommission)} applies below ${usd(sawMinCeiling)} (${cite("fee schedule", "sawFeeSchedule")}), MediaOptions' typical ${usd(K.mediaOptionsBuyer.minCommission)} below ${usd(moMinCeiling)} (${cite("MediaOptions", "mediaOptionsBuy")}).`,
            `**Whether the name is listed.** A listed name has a price and a checkout; a broker is for names with no listing or an owner who hasn't answered.`,
            `**What you can afford to lose.** The upfront fee is paid whether or not a deal closes at Dynadot (${usd(K.dynadotBuyer.fee)}) and Sedo (${usd(K.sedoBuyer.serviceFee)}, ${cite("Sedo", "sedoBrokerPage")}); MediaOptions charges nothing upfront.`,
            `**Who holds the name now.** ${cite("ICANN Lookup", "icannLookup")} shows the registrar and status, which tells you whether the name is held, expiring or locked before you pay anyone.`,
          ],
        },

        { type: "h2", id: "walkthrough", text: "Step by step: from finding the owner to owning the domain" },
        {
          type: "list",
          ordered: true,
          items: [
            `**Check the name's registration (free, a few minutes).** Look it up in ${cite("ICANN Lookup", "icannLookup")}; an expiring name may be cheaper to backorder than to broker.`,
            `**Price each broker at your ceiling (free).** Use the tables below; at ${usd(small)} the totals run from ${range(small)}, at ${usd(large)} from ${range(large)}.`,
            `**Pay the upfront fee to the broker you pick (${usd(K.dynadotBuyer.fee)} to ${usd(K.sedoBuyer.serviceFee)}, or none at MediaOptions).** Sedo charges its ${usd(K.sedoBuyer.serviceFee)} only once it accepts the request (${cite("Sedo", "sedoBrokerPage")}).`,
            `**Let the broker negotiate (${K.atomBuyer.weeksMin} to ${K.atomBuyer.weeksMax} weeks for most deals at Atom).** ${cite("Atom", "atomBroker")} gives ${K.atomBuyer.weeksMin} to ${K.atomBuyer.weeksMax} weeks, ${cite("MediaOptions", "mediaOptionsBuy")} ${K.mediaOptionsBuyer.weeksMin} to ${K.mediaOptionsBuyer.weeksMax}, ${cite("Brannans", "brannansBuy")} ${K.brannansBuyer.weeksMin} to ${K.brannansBuyer.weeksMax}.`,
            `**Close through escrow (${pct(t2.ratePct)} to ${pct(t1.ratePct)} of the price up to ${usd(t2.upTo)}).** ${cite("Escrow.com", "escrowFees")} charges ${pct(t1.ratePct)} (${usd(t1.minFee)} minimum) up to ${usd(t1.upTo)} and ${pct(t2.ratePct)} (${usd(t2.minFee)} minimum) up to ${usd(t2.upTo)}; who pays is agreed in the deal.`,
            `**Expect a transfer restriction afterwards (${I.mayDenyAfterTransferDays.value} days).** Under the ${cite("ICANN Transfer Policy", "icannTransferPolicy")} a registrar may deny a new transfer within ${I.mayDenyAfterTransferDays.value} days of the last one, so plan where the name will live before it moves.`,
          ],
        },

        { type: "h2", id: "buyer-cost", text: "What a buyer pays on top of the price" },
        {
          type: "table",
          caption: `Upfront fee plus commission at each agreed price, ordered by the ${usd(mid)} column. Closing costs differ: Sedo includes its Domain Transfer Service free, Atom handles escrow, Brannans adds Escrow.com fees, and Saw.com's schedule excludes bank, processing and other transaction fees.`,
          columns: ["Broker", "Upfront", "Commission", usd(small), usd(mid), usd(large)],
          rows: [
            ...buyerRows.map((r) => [r.name, r.upfront, r.commission, ...at(r.f)]),
            ["GoDaddy Domain Broker Service", "", "", "", "", ""],
            ["DomainAgents", "", "", "", "", ""],
          ],
        },
        {
          type: "p",
          text: `The order is not fixed. ${cite("Saw.com's", "sawFeeSchedule")} ${usd(K.sawBuyer.minCommission)} minimum means it charges ${usd(sawFloor)} on any price up to ${usd(sawMinCeiling)}, and ${cite("MediaOptions'", "mediaOptionsBuy")} typical ${usd(K.mediaOptionsBuyer.minCommission)} minimum applies up to ${usd(moMinCeiling)}, so a ${pct(K.mediaOptionsBuyer.pct)} broker can cost more than a ${pct(K.sawBuyer.pct)} one.`,
        },
        {
          type: "table",
          caption: `Prices where the cheaper broker changes, computed from the terms in the table above (${cite("Dynadot", "dynadotBuyBroker")}, ${cite("Atom", "atomBroker")}, ${cite("Saw.com", "sawFeeSchedule")}, ${cite("Sedo", "sedoBrokerPage")}, ${cite("Brannans", "brannansBuy")}, ${cite("MediaOptions", "mediaOptionsBuy")}).`,
          columns: ["Pair", "Below this price", "Above it"],
          rows: [
            ["Dynadot or Atom, against Saw.com", "No crossover: Dynadot and Atom cost less at every price", "No crossover"],
            [`Sedo or Saw.com`, `Sedo costs less below ${usd(sedoBelow)}`, "Saw.com costs less"],
            [`Brannans or Saw.com`, `Brannans costs less below ${usd(brannansBelow)}`, "Saw.com costs less"],
            [`Saw.com or MediaOptions (typical fee)`, `Saw.com costs less below ${usd(sawBelowMediaOptionsMinimum())}`, "MediaOptions costs less"],
          ],
        },

        { type: "h2", id: "seller-cost", text: "What a seller pays out of the sale" },
        {
          type: "table",
          caption: `Seller-side commission at each sale price. Rates from ${cite("Dynadot", "dynadotSellBroker")}, ${cite("Saw.com", "sawFeeSchedule")}, ${cite("Sedo", "sedoBrokerTerms")}, ${cite("Atom", "atomPlusBrokerage")} and ${cite("MediaOptions", "mediaOptionsSell")}.`,
          columns: ["Broker", "Commission", "Exclusive?", usd(small), usd(mid), usd(large)],
          rows: sellerRows.map((r) => r.cells),
          tags: { rows: sellerTags, plan: sellerPlan },
        },
        // One sentence per tag that fires (TAGS-SPEC rule 3).
        { type: "p", text: tagSummaries(sellerRows.map((r) => r.tag), sellerTags).join(" ") },
        {
          type: "p",
          text: `Dynadot's ${pct(K.dynadotSeller.outboundPct)} outbound brokerage is for names typically worth ${usd(K.dynadotSeller.outboundTypicalValue)} or more (${cite("Dynadot", "dynadotSellBroker")}). MediaOptions says it sells, on average, ${K.mediaOptionsSeller.sellThroughClaimPct}% of the names it takes, by its own figure (${cite("MediaOptions", "mediaOptionsSell")}). Sedo's minimum fee for its Category II extensions is ${K.sedoMinimumFee.categoryTwoMin} USD (${cite("Sedo price list", "sedoPriceList")}).`,
        },
        {
          type: "p",
          text: `If your buyer wants to pay in instalments, ${cite("Afternic's Lease to Own", "afternicLeaseToOwn")} runs up to 60 months, ${cite("Escrow.com's domain holding", "escrowHolding")} ${E.holdingTerm.value} and ${cite("Atom's payment plans", "atomPaymentPlan")} up to ${FACTS.buying.atomPlanLength.extendedMonths} months or more. ${cite("Saw.com's fee schedule", "sawFeeSchedule")} sets a minimum payment-plan commission of ${pct(FACTS.sell.sawPaymentPlan.pct)} of the price plus the transfer cost, or ${usd(FACTS.sell.sawPaymentPlan.min)} plus that cost, on self brokerage, and ${usd(FACTS.sell.sawPaymentPlan.premiumMin)} on premium brokerage.`,
        },

        ...tagMethodBlocks("broker", { pct: lowestPct(sellerRows.map((r) => r.tag)), label: "Dynadot's seller brokerage page", id: "dynadotSellBroker" }),

        { type: "h2", id: "what-would-change-this-answer", text: "What would change this answer" },
        {
          type: "list",
          items: [
            `**A broker credits its upfront fee.** If Brannans' ${usd(K.brannansBuyer.deposit)} deposit or Atom's ${usd(K.atomBuyer.startFee)} counts toward the commission, their totals drop by that amount.`,
            `**Saw.com changes its minimum.** The ${usd(K.sawBuyer.minCommission)} minimum on its ${cite("fee schedule", "sawFeeSchedule")} decides the Sedo and Brannans crossover prices above.`,
            `**The transfer rules change.** ICANN's Board adopted transfer-policy recommendations on ${fmtDate(I.boardAdoptedTransferRecs.value)} (${cite("ICANN Board", "icannBoardTransfer")}); no effective date is set yet.`,
          ],
        },

        { type: "h2", id: "questions", text: "Questions about domain broker fees" },
        {
          type: "faq",
          items: [
            {
              question: "What does a domain broker charge a buyer?",
              answer: `Between ${pct(K.dynadotBuyer.pct)} and ${pct(K.sedoBuyer.pct)} of the agreed price at six brokers, plus an upfront fee of up to ${usd(K.sedoBuyer.serviceFee)}; minimums raise the share on small deals. On ${usd(mid)} that totals ${usd(buyerCost.dynadot(mid))} at Dynadot and ${usd(buyerCost.sedo(mid))} at Sedo (${cite("Sedo", "sedoBrokerPage")}).`,
            },
            {
              question: `Is a ${pct(K.mediaOptionsBuyer.pct)} broker cheaper than a ${pct(K.sawBuyer.pct)} broker?`,
              answer: `Usually. Dynadot and Atom (${pct(K.atomBuyer.pct)}) cost less than Saw.com (${pct(K.sawBuyer.pct)}) at every price; Saw.com's ${pct(K.sawBuyer.pct)} covers a dedicated broker who manages the acquisition end to end (${cite("Saw.com", "sawBuyDomain")}). MediaOptions is the exception: its typical ${pct(K.mediaOptionsBuyer.pct)} carries a ${usd(K.mediaOptionsBuyer.minCommission)} minimum (${cite("MediaOptions", "mediaOptionsBuy")}), so below ${usd(sawBelowMediaOptionsMinimum())} Saw.com's ${pct(K.sawBuyer.pct)} plus ${usd(K.sawBuyer.consultFee)} costs less.`,
            },
            {
              question: "Does the buyer or the seller pay the broker?",
              answer: `Each side pays its own broker. A buyer-side broker's fee is added to the price, as at ${cite("Sedo", "sedoBrokerPage")} (${pct(K.sedoBuyer.pct)} plus ${usd(K.sedoBuyer.serviceFee)}); a seller-side commission comes out of the sale, ${pct(K.sedoSeller.pct)} at Sedo with an exclusive agreement of at least ${K.sedoSeller.exclusiveMonths} months.`,
            },
            {
              question: "Can a broker buy a domain without revealing who I am?",
              answer: `Yes. Sedo, Atom, Dynadot, Brannans and MediaOptions all say the buyer stays anonymous during the deal (${cite("Sedo", "sedoBrokerPage")}, ${cite("MediaOptions", "mediaOptionsBuy")}), and Saw.com says its brokers contact the owner as Saw.com representing a client (${cite("Saw.com", "sawBuyDomain")}). Sedo publishes the sale price afterwards unless ${pct(K.sedoPublicityWaiver.pct)} more is paid; [Premium domain brokers compared](/blog/premium-domain-brokers-compared) lists every broker that states confidential outreach.`,
            },
            {
              question: "Do I get the upfront fee back if the owner won't sell?",
              answer: `Not at Dynadot or Sedo: both say the fee (${usd(K.dynadotBuyer.fee)} and ${usd(K.sedoBuyer.serviceFee)}) is non-refundable (${cite("Dynadot", "dynadotBuyBroker")}, ${cite("Sedo", "sedoBrokerPage")}). Atom says you pay nothing more if it doesn't land the name. MediaOptions charges no upfront fee.`,
            },
          ],
        },
      ],
    };
  },
};
