import { FACTS, cite, fmtDate, pct, usd } from "../facts";
import { maxNames, breakEvenPct, flippingRenewals, flippingRoutes, namesCoveredPerSale, routePctAt, portfolioRenewals, salesNeeded, yearsUntilUnderwater } from "../flipping";
import { netPayout } from "../sell";
import type { BlogPost } from "../types";

const F = FACTS.flipping;
const S = FACTS.sell;
const SELL_POST = "/blog/where-to-sell-a-domain-commissions-and-payouts";
const PREMIUM_POST = "/blog/premium-domain-price-renewal-10-year-cost";
const round2 = (n: number) => Math.round(n * 100) / 100;

export const domainFlippingPost: BlogPost = {
  slug: "domain-flipping-sell-through-break-even",
  title: "Domain flipping: the sell-through rate your renewals and commission require, at $500, $2,000 and $10,000 sale prices",
  description:
    "The break-even formula for a domain resale portfolio: yearly renewal per name divided by what one sale nets after commission, computed for .com at NameSilo's renewal and at the registry-plus-ICANN cost, across 7.5% to 25% marketplace commissions, with the effect of the extension and of what each name cost to buy.",
  seoTitle: "Domain Flipping Break-Even: Sell-Through Rates",
  metaDescription:
    "At a $19.99 .com renewal, a portfolio breaks even selling 5.33% of names a year at $500, 1.18% at $2,000 and 0.22% at $10,000, after the commission.",
  archetype: "explainer_guide",
  primaryChannel: "seo_aeo",
  datePublished: "2026-12-04",
  status: "approved",
  approval: { by: "site owner (in chat: \"approve all deploy everything\")", date: "2026-12-04" },
  critic: { date: "2026-12-04", passes: 3, result: "clean on pass 3 (pass 1: 1 finding, Sedo 20% tier; pass 2: 4 findings, NameSilo Marketplace read date, same-price and first-year assumptions, validity limits of the purchase-price formula, a renewal cap rule; all fixed)" },
  evidence: {
    trigger:
      "namesilo.com's GSC shows 54 long queries on making money from domains and domain flipping (3,017 impressions, 4 clicks) and the head term \"domain flipping\" at 3,727 impressions, position 11.3; the answers searchers get list tips with no arithmetic on what renewals and commissions require a portfolio to sell.",
    numbers: [
      { label: "Example sale price (low)", value: "$500", source: "Illustrative input from data/blog-facts.json flipping.salePrices", date: "2026-12-04" },
      { label: "Example sale price (mid)", value: "$2,000", source: "Illustrative input from data/blog-facts.json flipping.salePrices", date: "2026-12-04" },
      { label: "Example sale price (high)", value: "$10,000", source: "Illustrative input from data/blog-facts.json flipping.salePrices", date: "2026-12-04" },
      { label: "Example portfolio size", value: "100", source: "Illustrative input from data/blog-facts.json flipping.portfolioNames", date: "2026-12-04" },
      { label: "Example purchase prices per name", value: "$100 and $500", source: "Illustrative inputs from data/blog-facts.json flipping.acquisitionPrices", date: "2026-12-04" },
    ],
    rejectedAlternatives: [
      { option: "Quote an industry average sell-through rate", why: "The figures in circulation are unaudited marketing or survey numbers; the post gives the break-even rate and asks the reader to compare it with their own sales record." },
      { option: "Use NameSilo's expired-auction bid rate as a demand figure", why: "The repo's listAuctions snapshot is from 4 November 2026 and could not be refreshed on 4 December 2026 (no API key in this run); it also measures bids on dropped names, not sales of held names." },
      { option: "Use NameSilo Discount Program renewal tiers", why: "The tier page returned HTTP 403 to a plain request and no browser was available on 4 December 2026, so the tier prices could not be re-read; the post uses the API list renewal and the registry-plus-ICANN cost instead." },
      { option: "Estimate what a name is worth", why: "Valuation is opinion; the reader supplies the sale price and the post does the arithmetic." },
    ],
    artifacts: ["data/blog-facts.json (flipping, sell)", "data/namesilo-prices.json", "lib/blog/flipping.ts", "citations/tld_hubs/analysis/prompt-deep-dive-2026-12-04/next-wave.md (topic 1)"],
  },
  build: () => {
    const com = F.nsRenew.com;
    const floor = F.comCostFloor.value;
    const [low, mid, high] = F.salePrices.value;
    const names = F.portfolioNames.value;
    const yearsSpread = F.acquisitionYears.value;
    const [buyLow, buyHigh] = F.acquisitionPrices.value;
    const price = F.examplePrice.value;
    const route = F.exampleRoutePct.value;
    const ns = S.namesiloCommissionPct.value;
    const sedo = S.sedoStandardPct.value;
    const aft = S.afternicBasicPct.value;
    const aftNs = S.afternicBasicNsPct.value;
    const asOf = fmtDate(FACTS.sources.nsPriceSnapshot.checked);
    const bill = portfolioRenewals(names, com);
    const cell = (renewal: number, p: number, rate: number) => `${breakEvenPct(renewal, p, rate)}% (1 sale covers ${namesCoveredPerSale(renewal, p, rate)} names)`;
    const lossOnResale = round2(buyHigh - netPayout(low, aft));

    return {
      sources: ["verisignComFees", "icannBillingFaq", "nsPriceSnapshot", "nsMarketplace", "atomCommission", "dynadotMarket", "sedoMls", "sedoCost", "afternicSell", "nsFlippingBlog", "sawFeeSchedule", "porkbunMarketplaceTerms", "dnjArchive"],
      blocks: [
        {
          type: "p",
          text: `A domain resale portfolio covers its renewals when the share of names that sell each year reaches the yearly renewal per name divided by what one sale nets after commission. At NameSilo's ${usd(com)} .com renewal (${cite("API price list", "nsPriceSnapshot")}) that is ${breakEvenPct(com, low, aft)}% a year for names that sell at ${usd(low)} through ${cite("Afternic's", "afternicSell")} ${pct(aft)} basic commission, ${breakEvenPct(com, mid, sedo)}% at ${usd(mid)} through a ${pct(sedo)} commission, and ${breakEvenPct(com, high, ns)}% at ${usd(high)} through a ${pct(ns)} commission. A ${names}-name .com portfolio at ${usd(com)} costs ${usd(bill)} a year to renew, so it needs ${salesNeeded(names, com, low, aft)} sales a year at the ${usd(low)} example, ${salesNeeded(names, com, mid, sedo)} at ${usd(mid)} and ${salesNeeded(names, com, high, ns)} at ${usd(high)}, before counting what the names cost to buy.`,
        },

        { type: "h2", id: "answer-by-situation", text: "Answer by situation" },
        {
          type: "table",
          caption: `Pick the row closest to your portfolio. Renewals are NameSilo's standard prices from its API on ${asOf}; sale prices are examples, not valuations.`,
          columns: ["Your situation", "What to do", "Why (sourced)", "Check first"],
          rows: [
            [
              `Hand-registered .com names you expect to sell around ${usd(low)}`,
              `Sell at least ${breakEvenPct(com, low, aft)}% of the names each year through a ${pct(aft)} route, or ${breakEvenPct(com, low, ns)}% through a ${pct(ns)} route. Cost: ${usd(com)} a name a year; one ${usd(low)} sale nets ${usd(netPayout(low, aft))} or ${usd(netPayout(low, ns), true)}.`,
              `Afternic basic is ${pct(aft)} (${cite("Afternic", "afternicSell")}); the NameSilo Marketplace was ${pct(ns)} when last read on ${fmtDate(FACTS.sources.nsMarketplace.checked)} (${cite("NameSilo support", "nsMarketplace")}); ${usd(com)} renewal from ${cite("NameSilo's API", "nsPriceSnapshot")}.`,
              "How many of your names sold in the last 12 months, divided by how many you held.",
            ],
            [
              `.com names you expect to sell around ${usd(mid)}`,
              `Sell at least ${breakEvenPct(com, mid, sedo)}% a year through a ${pct(sedo)} route (1 sale covers ${namesCoveredPerSale(com, mid, sedo)} names' renewals). Cost: ${usd(com)} a name a year against ${usd(netPayout(mid, sedo))} net a sale.`,
              `Sedo's standard commission is ${pct(sedo)} (${cite("Sedo FAQ", "sedoMls")}); Afternic basic is ${pct(aftNs)} with GoDaddy Aftermarket nameservers (${cite("Afternic", "afternicSell")}).`,
              `Whether your listing type uses ${pct(sedo)}: Sedo charges ${pct(S.sedoMlsPct.value)} on sales through SedoMLS Platinum and Premium (${cite("Sedo FAQ", "sedoMls")}), which at ${usd(mid)} nets ${usd(netPayout(mid, S.sedoMlsPct.value))} and raises the break-even to ${breakEvenPct(com, mid, S.sedoMlsPct.value)}%.`,
            ],
            [
              `.com names you expect to sell around ${usd(high)}`,
              `Sell at least ${breakEvenPct(com, high, ns)}% a year through a ${pct(ns)} route, or ${breakEvenPct(com, high, aft)}% through ${pct(aft)}. Cost: ${usd(com)} a name a year; renewals are a small share of the sale, so the sale rate itself decides the result.`,
              `Atom's standard listing is ${pct(S.atomStandardPct.value)} (${cite("Atom", "atomCommission")}); the NameSilo Marketplace was ${pct(ns)} when last read on ${fmtDate(FACTS.sources.nsMarketplace.checked)} (${cite("NameSilo support", "nsMarketplace")}).`,
              "Whether names at that price have sold for you before: the formula only says what is required.",
            ],
            [
              `Names bought for ${usd(buyLow)} or ${usd(buyHigh)} each (expired auction or aftermarket)`,
              `Add the purchase price spread over the years you plan to hold. Cost: at ${usd(buyLow)} over ${yearsSpread} years, ${usd(round2(buyLow / yearsSpread))} a name a year on top of renewal, which takes the ${usd(mid)} break-even from ${breakEvenPct(com, price, route)}% to ${breakEvenPct(com, price, route, buyLow, yearsSpread)}%.`,
              `Same ${pct(route)} commission (${cite("Sedo FAQ", "sedoMls")}) and ${usd(com)} renewal (${cite("NameSilo's API", "nsPriceSnapshot")}).`,
              "The total you paid per name, auction premium and any fees included.",
            ],
            [
              `A non-.com extension, such as .io`,
              `Recompute with that extension's renewal. Cost: NameSilo's .io renewal is ${usd(F.nsRenew.io)}, ${round2(F.nsRenew.io / com)} times the .com renewal, so the ${usd(mid)} break-even at ${pct(route)} is ${breakEvenPct(F.nsRenew.io, price, route)}% instead of ${breakEvenPct(com, price, route)}%.`,
              `${cite("NameSilo's API", "nsPriceSnapshot")} on ${asOf}.`,
              `The renewal price, not the first-year price; [the premium-domain post](${PREMIUM_POST}) covers names that renew above the standard price.`,
            ],
          ],
        },

        { type: "h2", id: "what-you-need-to-decide", text: "What you need to decide" },
        {
          type: "list",
          items: [
            `**Renewal per name per year.** Your registrar's renewal price for each extension you hold. For .com the published cost to a registrar is ${usd(floor)} a year: Verisign's ${usd(F.comRegistryFee.value)} fee (${cite("fee schedule", "verisignComFees")}) plus ICANN's ${usd(F.icannTransactionFee.value, true)} per year (${cite("billing FAQ", "icannBillingFaq")}). ${cite("NameSilo's blog guide to flipping domains", "nsFlippingBlog")} warns against paying retail renewal rates on a ${names}-domain portfolio.`,
            `**Commission on a sale.** ${pct(ns)} (${cite("NameSilo Marketplace", "nsMarketplace")}) to ${pct(aft)} (${cite("Afternic basic", "afternicSell")}) on the routes used here. Across marketplaces, seller commissions run ${pct(S.porkbunMarketplacePct.value)} at ${cite("Porkbun", "porkbunMarketplaceTerms")}, ${pct(ns)} at NameSilo Marketplace and Atom Standard, ${pct(S.sawMarketplacePct.value)} at Saw.com self brokerage (${usd(S.sawMarketplacePct.minCommission)} minimum), ${pct(S.dynadotListingPct.value)} at Dynadot, ${pct(S.sedoStandardPct.value)} at Sedo and ${pct(S.afternicBasicNsPct.value)} to ${pct(S.afternicBoostPct.value)} at Afternic; [where to sell a domain](${SELL_POST}) has each marketplace's rates, minimums and payout methods.`,
            "**The price you expect a name to sell at.** Your own number. This post values no name.",
            "**What each name cost to buy.** Zero beyond the first year for a hand-registered name; the auction or aftermarket price for a bought one.",
            "**Your own sell-through.** Names sold in the last 12 months divided by names held, from your own records. No third-party average is used here.",
          ],
        },

        { type: "h2", id: "walkthrough", text: "Step by step: from a portfolio to its break-even sell-through" },
        {
          type: "list",
          ordered: true,
          items: [
            `**List each name's renewal price (free, from your registrar's renewal page).** At NameSilo on ${asOf} (${cite("NameSilo's API", "nsPriceSnapshot")}): .com ${usd(com)}, .net ${usd(F.nsRenew.net)}, .org ${usd(F.nsRenew.org)}, .io ${usd(F.nsRenew.io)}.`,
            `**Pick the sales route and its commission (${pct(ns)} to ${pct(aft)} here).** Net per sale = price × (1 − commission). A ${usd(mid)} sale nets ${usd(netPayout(mid, ns))} at ${pct(ns)} and ${usd(netPayout(mid, aft))} at ${pct(aft)} (${cite("Afternic basic", "afternicSell")}).`,
            "**Set the sale price you would accept (your input).** Use the price you list at or have accepted before, not a hoped-for price.",
            `**Divide renewal by net (one division).** Break-even sell-through = renewal ÷ net per sale. ${usd(com)} (${cite("NameSilo's API", "nsPriceSnapshot")}) ÷ ${usd(netPayout(mid, route))} = ${breakEvenPct(com, mid, route)}% a year at ${cite("Sedo's", "sedoMls")} ${pct(route)}.`,
            `**Add bought names' purchase price (price ÷ years held).** Break-even = (renewal + purchase price ÷ years) ÷ net. A ${usd(buyLow)} name held ${yearsSpread} years adds ${usd(round2(buyLow / yearsSpread))} a year. This holds only while the net per sale is above the purchase price and the break-even times the years held stays at or under 100%; past either limit no sell-through rate breaks even.`,
            `**Compare with your own record (last 12 months).** If your sell-through is below the break-even, the renewals cost more than the sales net. The cap that follows: names renewed ≤ (sales a year × net per sale) ÷ renewal; with ${salesNeeded(names, com, mid, sedo)} sales a year at ${usd(mid)} through ${pct(sedo)}, that is ${maxNames(salesNeeded(names, com, mid, sedo), com, mid, sedo)} names at ${usd(com)}, provided those sales come from the names you keep. Below the break-even, the levers are a lower-commission route, a lower renewal, or fewer names renewed.`,
          ],
        },

        { type: "h2", id: "break-even", text: "Break-even sell-through by sale price and commission" },
        {
          type: "p",
          text: `Each cell is the share of names that must sell each year for the sales to cover one year of ${usd(com)} .com renewals at NameSilo (${cite("API", "nsPriceSnapshot")}, ${asOf}), and how many names' renewals one sale pays. It assumes every name in the group sells at the same price and that the first year costs the same as a renewal (NameSilo's .com registration is also ${usd(FACTS.namesilo.comRegister.value)}). Payout-method fees and taxes are not included; for mixed prices, compute each price group separately.`,
        },
        {
          type: "table",
          caption: `Break-even yearly sell-through at a ${usd(com)} .com renewal. Commissions from ${cite("Atom", "atomCommission")}, ${cite("Dynadot", "dynadotMarket")}, ${cite("Sedo", "sedoMls")}, ${cite("Afternic", "afternicSell")}, the ${cite("NameSilo Marketplace support page", "nsMarketplace")} and ${cite("Saw.com's fee schedule", "sawFeeSchedule")} (checked ${fmtDate(FACTS.sources.sawFeeSchedule.checked)}).`,
          columns: ["Route (commission)", `Sale at ${usd(low)}`, `Sale at ${usd(mid)}`, `Sale at ${usd(high)}`],
          rows: flippingRoutes().map((r) => [`${r.label} (${pct(r.pct)})`, cell(com, low, routePctAt(r, low)), cell(com, mid, routePctAt(r, mid)), cell(com, high, routePctAt(r, high))]),
        },
        {
          type: "p",
          text: `At the ${usd(floor)} .com cost floor the same cells fall to ${breakEvenPct(floor, low, aft)}% at ${usd(low)} through ${pct(aft)} and ${breakEvenPct(floor, mid, route)}% at ${usd(mid)} through ${pct(route)}. A retail renewal below it would mean a registrar charging less than the published ${cite("registry", "verisignComFees")} and ${cite("ICANN", "icannBillingFaq")} fees, so it serves as the lower bound for this arithmetic. The ${usd(round2(com - floor))} gap per name a year between it and NameSilo's list renewal is what volume or at-cost pricing could save, at most.`,
        },
        {
          type: "table",
          caption: `The renewal decides the rate: break-even at a ${usd(mid)} sale through a ${pct(route)} commission (${cite("Sedo FAQ", "sedoMls")}), by renewal price (NameSilo prices from ${cite("its API", "nsPriceSnapshot")} on ${asOf}; .com wholesale cost from ${cite("Verisign's fee schedule", "verisignComFees")} and ${cite("ICANN's billing FAQ", "icannBillingFaq")}).`,
          columns: ["Renewal input", "Renewal per year", "Break-even sell-through", "Names 1 sale covers"],
          rows: flippingRenewals().map((x) => [x.label, usd(x.renewal, true), `${breakEvenPct(x.renewal, price, route)}%`, String(namesCoveredPerSale(x.renewal, price, route))]),
        },
        {
          type: "table",
          caption: `What buying the names does: break-even at a ${usd(mid)} sale through ${pct(route)} (${cite("Sedo FAQ", "sedoMls")}), ${usd(com)} renewal, purchase price spread over ${yearsSpread} years.`,
          columns: ["Paid per name", "Yearly cost per name", "Break-even sell-through", "Names 1 sale covers"],
          rows: [
            ["Hand-registered (nothing beyond the first year)", usd(com), `${breakEvenPct(com, price, route)}%`, String(namesCoveredPerSale(com, price, route))],
            ...[buyLow, buyHigh].map((a) => [usd(a), usd(round2(com + a / yearsSpread), true), `${breakEvenPct(com, price, route, a, yearsSpread)}%`, String(namesCoveredPerSale(com, price, route, a, yearsSpread))]),
          ],
        },

        { type: "h2", id: "against-reported-sales", text: "Holding cost against what names sold for in 2026" },
        {
          type: "p",
          text: `Using real sale prices instead of illustrative ones: the median reported .com sale in 2026 was ${usd(FACTS.valuation.byExtension.com.median)} and the lower quartile ${usd(FACTS.valuation.byExtension.com.p25)} (${cite("DNJournal's 2026 reports", "dnjArchive")}, ${FACTS.valuation.byExtension.com.n.toLocaleString("en-US")} sales). After Sedo's ${pct(S.sedoStandardPct.value)} commission (${cite("Sedo FAQ", "sedoMls")}), a ${usd(com)} renewal needs ${breakEvenPct(com, FACTS.valuation.byExtension.com.median, S.sedoStandardPct.value)}% of names to sell each year at the median and ${breakEvenPct(com, FACTS.valuation.byExtension.com.p25, S.sedoStandardPct.value)}% at the lower quartile. Reported sales are mostly ${usd(FACTS.valuation.venueTableFloors.sedoAtomFrom)} or more, so a portfolio whose names would sell for less needs a higher rate.`,
        },
        {
          type: "table",
          caption: `Sales a year needed to pay a portfolio's ${usd(com)} .com renewals (NameSilo, ${cite("API", "nsPriceSnapshot")}, ${asOf}) at the reported 2026 .com median and lower quartile, after a ${pct(S.sedoStandardPct.value)} commission.`,
          columns: ["Names held", "Renewals a year", `Sales at ${usd(FACTS.valuation.byExtension.com.median)} (median)`, `Sales at ${usd(FACTS.valuation.byExtension.com.p25)} (lower quartile)`],
          rows: F.holdingPortfolios.value.map((k) => [String(k), usd(portfolioRenewals(k, com), true), String(salesNeeded(k, com, FACTS.valuation.byExtension.com.median, S.sedoStandardPct.value)), String(salesNeeded(k, com, FACTS.valuation.byExtension.com.p25, S.sedoStandardPct.value))]),
        },

        { type: "h2", id: "what-would-change-this-answer", text: "What would change this answer" },
        {
          type: "list",
          items: [
            `**A different renewal price.** The break-even scales with the renewal: NameSilo's .io renewal (${usd(F.nsRenew.io)}) gives ${round2(F.nsRenew.io / com)} times the .com rate at the same price and commission. Registry price rises move it too; ${cite("Verisign's", "verisignComFees")} ${usd(F.comRegistryFee.value)} took effect on ${fmtDate(F.comRegistryFee.effective)}.`,
            `**Minimum commissions.** Afternic charges at least ${usd(S.afternicMinCommission.value)} a sale (${cite("Afternic", "afternicSell")}), which matters only below ${usd(round2(S.afternicMinCommission.value / (aft / 100)))} at ${pct(aft)}. Sedo's minimum commission depends on the extension (${cite("Sedo cost FAQ", "sedoCost")}). Saw.com self brokerage charges ${pct(S.sawMarketplacePct.value)} or ${usd(S.sawMarketplacePct.minCommission)}, whichever is higher (${cite("Saw.com fee schedule", "sawFeeSchedule")}), so below ${usd(round2(S.sawMarketplacePct.minCommission / (S.sawMarketplacePct.value / 100)), true)} the ${usd(S.sawMarketplacePct.minCommission)} applies; the ${usd(low)} column above uses it.`,
            `**Payout and escrow fees.** Net here is price minus commission only; payout-method and escrow fees, covered in [where to sell a domain](${SELL_POST}), lower the net and raise the break-even.`,
            `**Selling below the purchase price.** A name bought for ${usd(buyHigh)} and sold at ${usd(low)} through ${pct(aft)} (${cite("Afternic basic", "afternicSell")}) nets ${usd(netPayout(low, aft))}, ${usd(lossOnResale)} less than it cost before any renewal; no sell-through rate covers that.`,
            "**Lapsed names.** A name you stop renewing drops out of both the renewal bill and the names that can sell, so the rate is computed on names you keep.",
          ],
        },

        { type: "h2", id: "questions", text: "Questions about domain flipping arithmetic" },
        {
          type: "faq",
          items: [
            {
              question: "Is domain flipping profitable?",
              answer: `It depends on inputs this post can't supply: your sale prices and how often names sell. What it can say is the requirement: at a ${usd(com)} .com renewal, names selling at ${usd(mid)} through ${pct(route)} must sell at ${breakEvenPct(com, mid, route)}% a year just to cover renewals; anything above that is margin before purchase costs.`,
            },
            {
              question: "Is a sell-through rate the same as a profit margin?",
              answer: `No. Sell-through is names sold ÷ names held in a year. The break-even rate is the sell-through at which net sales equal the year's renewals and spread purchase costs. A portfolio above it has a surplus at those inputs; one below it pays more in renewals than its sales net.`,
            },
            {
              question: "Does a cheaper renewal matter more than a lower commission?",
              answer: `Compare both on your numbers. At ${usd(mid)}, moving from ${pct(aft)} to ${pct(ns)} commission lowers the break-even from ${breakEvenPct(com, mid, aft)}% to ${breakEvenPct(com, mid, ns)}%; moving from a ${usd(com)} renewal to the ${usd(floor)} ${cite("cost floor", "verisignComFees")} at ${pct(route)} lowers it from ${breakEvenPct(com, mid, route)}% to ${breakEvenPct(floor, mid, route)}%. The renewal applies to every name; the commission only to sold ones.`,
            },
            {
              question: "How long can an unsold name be renewed before it costs more than it would net?",
              answer: `Divide the net sale by the renewal. A hand-registered .com that later sells at ${usd(low)} through ${pct(aft)} nets ${usd(netPayout(low, aft))}, which is ${yearsUntilUnderwater(com, low, aft)} years of ${usd(com)} renewals; bought for ${usd(buyLow)}, it is ${yearsUntilUnderwater(com, low, aft, buyLow)} years. This assumes it sells at that price at all.`,
            },
          ],
        },
      ],
    };
  },
};
