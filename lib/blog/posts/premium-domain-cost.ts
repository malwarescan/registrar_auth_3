import { escrowFee } from "../escrow";
import { FACTS, cite, fmtDate, pct, usd } from "../facts";
import { aftermarketCost, aftermarketEquivalent, registryOneTimeCost, registryRecurringCost } from "../premium";
import type { BlogPost } from "../types";

const P = FACTS.premium;
const E = FACTS.escrow;
const V = FACTS.valuation;
const first = E.tiers[0];
const round2 = (n: number) => Math.round(n * 100) / 100;

export const premiumDomainCostPost: BlogPost = {
  slug: "premium-domain-price-renewal-10-year-cost",
  title: "Premium domain cost: price bands, what a premium renews at, and the 10-year cost against a standard name",
  description: `How much a premium domain costs: price bands from ${FACTS.valuation.n.toLocaleString("en-US")} reported aftermarket sales and Radix's registry premium tiers, the ICANN rule that decides whether a premium renews at the premium price, and a computed 10-year cost for the same price under each model.`,
  archetype: "explainer_guide",
  primaryChannel: "seo_aeo",
  datePublished: "2026-12-04",
  status: "approved",
  approval: { by: "site owner (in chat: \"ok continue\" / \"work autonomously\")", date: "2026-12-04" },
  critic: { date: "2026-12-04", passes: 10, result: "clean on pass 10 (passes 1-9: 16, 9, 4, 2, 2, 3, 2, 2 and 1 findings across both posts, all fixed)" },
  evidence: {
    trigger:
      "Searchers ask why some domains are premium, why they cost so much and whether they are worth it; the answers they get stop at 'short names cost more' and never separate a registry's price tier from a seller's asking price, or say what each costs to keep.",
    numbers: [
      { label: "Example price used in the 10-year tables", value: "$5,000", source: "Illustrative input equal to the $5,000/year price point in Radix's H1 2026 premiums report; costs computed from data/blog-facts.json", date: "2026-12-04" },
    ],
    rejectedAlternatives: [
      { option: "Answer 'are premium domains worth it' with a verdict", why: "Worth depends on the buyer's plans, which no official page can source; the post gives the cost rule and the 10-year arithmetic instead." },
      { option: "Quote premium renewal prices per registry", why: "Radix, Identity Digital and Google Registry give premium prices to registrars on rate cards or through EPP, not on a public page; the renewal rule of each stays Not verified." },
      { option: "Use another registrar's renewal prices for the standard-name comparison", why: "The repo holds a dated NameSilo price snapshot; mixing registrars would change two inputs at once." },
    ],
    artifacts: ["data/blog-facts.json", "data/namesilo-prices.json", "citations/tld_hubs/analysis/namemog-blog-2026-12-04/manifest.jsonl"],
  },
  build: () => {
    const price = P.examplePrice.value;
    const years = P.horizonYears.value;
    const renewals = P.horizonYears.renewals;
    const com = P.nsRenew.com;
    const tech = P.nsRenew.tech;
    const fee = escrowFee(price);
    const asOf = fmtDate(FACTS.sources.nsPriceSnapshot.checked);
    const [p1, p2, p3] = P.radixPricePoints.value;
    const R = P.baseRaRenewal;
    const radixListed = P.radixPricePoints.value.reduce((n, pt) => n + pt.registrations, 0);
    return {
      sources: [
        "icannBaseRa", "icannComRa", "radixPolicies", "radixReport", "idPriceCategories", "idEppCharge",
        "googleAppPricing", "googleDevPricing", "icannLookup", "dnjArchive", "dnjLatest", "escrowFees", "escrowWhoPays", "nsPriceSnapshot", "nsPremiumBlog",
      ],
      blocks: [
        {
          type: "p",
          text: `A premium domain costs whatever its seller or registry sets: the middle half of the ${V.n.toLocaleString("en-US")} aftermarket sales in ${cite("DNJournal's 2026 sales reports", "dnjArchive")} went for ${usd(V.all.p25)} to ${usd(V.all.p75)} (median ${usd(V.all.median)}), and ${cite("Radix's H1 2026 report", "radixReport")} counts ${radixListed} of its ${P.radixPricePoints.newPremiumRegistrations.toLocaleString("en-US")} new registry premiums at ${usd(p1.perYear)} to ${usd(p3.perYear)} a year. An aftermarket .com is a one-time purchase followed by standard renewals (${usd(com)} a year at NameSilo); a registry premium renews at the extension's uniform price unless you agreed at registration to a premium renewal every year (section ${R.section} of ${cite("ICANN's base registry agreement", "icannBaseRa")}). Over ${years} years a ${usd(price)} price costs ${usd(aftermarketCost(price, years, com, 1), true)} as an aftermarket .com bought through Escrow.com, or ${usd(registryRecurringCost(price, years))} as a registry premium renewing at ${usd(price)}.`,
        },
        {
          type: "p",
          text: `Which kind of premium you are looking at decides that gap. A registry premium is an unregistered name the registry has put in a higher price tier; an aftermarket premium is a registered name its current holder is selling. The ${cite(".com registry agreement", "icannComRa")} caps the registry's price for every new and renewal .com year, so a .com priced in the thousands is a seller's price, not a registry tier.`,
        },

        { type: "h2", id: "price-bands", text: "Premium domain price bands by who sets the price" },
        {
          type: "table",
          caption: `Premium domain prices from ${cite("DNJournal's 2026 reported sales", "dnjArchive")} (one-time prices, sales periods ${fmtDate(V.periodFrom)} to ${fmtDate(V.periodTo)}) and ${cite("Radix's H1 2026 premiums report", "radixReport")} (yearly prices). NameSilo's standard .com price is from ${cite("its API", "nsPriceSnapshot")} on ${fmtDate(FACTS.sources.nsPriceSnapshot.checked)}.`,
          columns: ["Who sets the price", "Middle half of prices", "Median", "Sales or registrations counted"],
          rows: [
            ["Aftermarket seller, all reported sales (one-time)", `${usd(V.all.p25)} to ${usd(V.all.p75)}`, usd(V.all.median), `${V.n.toLocaleString("en-US")} sales; ${V.all.share10kPlus}% at ${usd(10000)} or more`],
            ...(["com", "org", "net", "io", "co", "ai"] as const).map((ext) => {
              const x = V.byExtension[ext];
              return [`Aftermarket seller, .${ext} (one-time)`, `${usd(x.p25)} to ${usd(x.p75)}`, usd(x.median), `${x.n.toLocaleString("en-US")} sales; ${x.share10kPlus}% at ${usd(10000)} or more`];
            }),
            [`Registry premium, Radix (per year)`, `${usd(p1.perYear)}, ${usd(p2.perYear)} or ${usd(p3.perYear)} a year`, "Not published", `${radixListed} of ${P.radixPricePoints.newPremiumRegistrations.toLocaleString("en-US")} new premium registrations (${p1.registrations}, ${p2.registrations} and ${p3.registrations})`],
            ["Standard .com, no premium (per year)", `${usd(com)} a year`, usd(com), `${usd(round2(years * com), true)} over ${years} years`],
          ],
        },
        {
          type: "p",
          text: `An aftermarket price is paid once and the name then renews at the standard price; a registry premium price can repeat every year. DNJournal lists only higher-value reported sales (its smallest counted sale is ${usd(V.min)}), so the bands describe reported sales, not every premium listing.`,
        },

        { type: "h2", id: "answer-by-situation", text: "Answer by situation" },
        {
          type: "table",
          caption: `Pick the row that matches where the price comes from. Costs use a ${usd(price)} price and NameSilo's standard renewals as of ${asOf}.`,
          columns: ["Your situation", "What to do", "Why (sourced)", "Check first"],
          rows: [
            [
              "The name is unregistered and a registrar quotes a premium price for it",
              `It is a registry premium. Find the renewal price before paying. Cost: the quoted price for year 1, then either the extension's uniform renewal (${usd(registryOneTimeCost(price, years, tech), true)} over ${years} years for a ${usd(price)} .tech at NameSilo's ${usd(tech)} standard renewal) or a higher renewal you agreed to at registration; if that renewal equals the ${usd(price)} premium price, ${years} years is ${usd(registryRecurringCost(price, years))}.`,
              `Section ${R.section}: "${R.quotes.uniform}", except where "${R.quotes.exception}" (${cite("base registry agreement", "icannBaseRa")}).`,
              "The renewal line at checkout and in the registration agreement. A higher renewal that was disclosed and agreed to is allowed; one that wasn't is not.",
            ],
            [
              "The name is registered and listed for sale",
              `It is an aftermarket premium. Buy through the marketplace checkout or escrow. Cost: the asking price once (plus ${usd(fee)} at Escrow.com on ${usd(price)} if you pay the whole fee), then standard renewals: ${usd(aftermarketCost(price, years, com, 1), true)} over ${years} years for a .com.`,
              `${cite("ICANN Lookup", "icannLookup")} shows a registrar and creation date for a registered name. Escrow.com charges ${pct(first.ratePct)} with a ${usd(first.minFee, true)} minimum up to ${usd(first.upTo)}, split as the parties agree (${cite("Escrow.com fees", "escrowFees")}, ${cite("who pays", "escrowWhoPays")}).`,
              `This name's renewal price at your registrar. Section ${R.section} lets a higher renewal stand when the first registrant agreed to it, and the agreement doesn't say what happens to that renewal after a sale.`,
            ],
            [
              "A .com priced in the hundreds or thousands",
              `Treat it as a seller's asking price and negotiate or walk away. Cost: the asking price plus any escrow fee you agree to pay, then ${usd(com)} a year at NameSilo.`,
              `Section ${P.comPriceCap.section} of the ${cite(".com registry agreement", "icannComRa")} caps the registry's price for each annual increment of a new and renewal registration at the Maximum Price of section ${P.comPriceCap.capSection}, set there at US ${usd(P.comPriceCap.baseMaxPrice, true)} and raisable on the terms of section 7.3(d)(ii) and (iii), offered to all accredited registrars; the word "premium" doesn't appear in the agreement.`,
              "That the listing is on a marketplace or with a broker you can verify.",
            ],
            [
              "A premium .tech, .online or .store name (Radix)",
              `Ask the registrar for this name's renewal price in writing before you pay. Cost: Radix's H1 2026 report counts ${p1.registrations + p2.registrations + p3.registrations} of its ${P.radixPricePoints.newPremiumRegistrations} new premium registrations at ${usd(p1.perYear)}, ${usd(p2.perYear)} or ${usd(p3.perYear)} a year, and doesn't publish the prices of the rest; at ${usd(p1.perYear)} a year, ${years} years is ${usd(registryRecurringCost(p1.perYear, years))}.`,
              `${cite("Radix's policies", "radixPolicies")}: "${P.radixPricingTiers.value}". Its ${cite("H1 2026 report", "radixReport")} counts ${p1.registrations} registrations at ${usd(p1.perYear)}/year, ${p2.registrations} at ${usd(p2.perYear)}/year and ${p3.registrations} at ${usd(p3.perYear)}/year.`,
              "Whether the renewal shown is the tier price or the extension's standard renewal; no Radix page we could read states it per tier.",
            ],
            [
              "A premium name in an Identity Digital or Google Registry extension (such as .app or .dev)",
              `Read the renewal price at checkout; no public page we could read from either registry states what a premium name renews at. Cost: the premium price the registry gives registrars (Google Registry by rate card, Identity Digital through EPP), which no public page we could read lists; NameSilo's standard .app renewal was ${usd(P.nsRenew.app)} and .dev ${usd(P.nsRenew.dev)}.`,
              `Google Registry defines premium names as ones that "carry an annual registration fee that is greater than the standard domain registration fee" (${cite(".app", "googleAppPricing")}, ${cite(".dev", "googleDevPricing")}). Identity Digital shows registrars a premium name's price through an EPP domain check (${cite("help center", "idPriceCategories")}), and its EPP spec carries a separate renewal charge per name (${cite("charge extension", "idEppCharge")}).`,
              "The renewal amount next to the registration amount at checkout. Premium renewal pricing for both registries is Not verified.",
            ],
          ],
        },

        { type: "h2", id: "what-you-need-to-decide", text: "What you need to decide" },
        {
          type: "list",
          items: [
            `**Registered or not.** Look the name up in ${cite("ICANN Lookup", "icannLookup")}. No registration record means any premium price is the registry's; a registrar, creation date and expiry date mean someone holds it and the price is theirs.`,
            "**Who quoted the price.** A registrar's premium price for an available name comes from a registry tier, plus any registrar markup (Not verified); a marketplace listing, a parked page with a price or a broker shows the holder's asking price.",
            "**This name's renewal price.** Not the extension's advertised renewal: the amount your registrar will charge for this specific name next year.",
            `**How long you'll keep it.** A one-time price and a recurring price diverge every year; the tables below use ${years} years.`,
            `**Fees on an aftermarket purchase.** Who pays the escrow fee (buyer, seller or 50/50 at ${cite("Escrow.com", "escrowWhoPays")}), and whether the marketplace checkout already covers it.`,
          ],
        },

        { type: "h2", id: "walkthrough", text: "Step by step: from a premium price to a 10-year number" },
        {
          type: "list",
          ordered: true,
          items: [
            `**Look the name up (free, a minute).** ${cite("ICANN Lookup", "icannLookup")} tells you whether the name is registered. Unregistered plus a premium price means a registry premium; registered plus a price means an aftermarket listing.`,
            `**For a registry premium, read the renewal line before paying (free, at checkout).** ${cite(`Section ${R.section} of ICANN's base registry agreement`, "icannBaseRa")} makes uniform renewal pricing the default and allows a higher renewal only with your express agreement after clear and conspicuous disclosure; the stated purpose is "${R.quotes.purpose}".`,
            `**For an aftermarket name, price the purchase (asking price plus fees).** ${cite("Escrow.com's", "escrowFees")} fee on ${usd(price)} is ${usd(fee)} (${pct(first.ratePct)}, ${usd(first.minFee, true)} minimum); a marketplace checkout's buyer-side fee varies by marketplace, and Sedo's is Not verified.`,
            `**Confirm this name's renewal price (free, before paying).** Ask the registrar or seller in writing. Under the ${cite("base registry agreement", "icannBaseRa")} a registry may also raise uniform renewal prices with at least ${P.baseRaRenewalNoticeDays.value} days' notice to registrars, or ${P.baseRaRenewalNoticeDays.shortNoticeDays} days in limited cases (section ${P.baseRaRenewalNoticeDays.section}).`,
            `**Add up ${years} years (a minute).** First-year price, plus fees, plus ${renewals} renewals at the renewal price you confirmed. Use the tables below for a ${usd(price)} name.`,
            `**Renew ahead of a noticed increase if your registrar offers it (periods of 1 to ${P.baseRaRenewAtCurrentPrice.maxYears} years).** ${cite(`Section ${P.baseRaRenewAtCurrentPrice.section}`, "icannBaseRa")} requires registries to offer registrars renewals at the current price, before a noticed increase, for 1 to ${P.baseRaRenewAtCurrentPrice.maxYears} years at the registrar's discretion; whether you get that option is your registrar's choice.`,
          ],
        },

        { type: "h2", id: "ten-year-cost", text: "What 10 years cost under each pricing model" },
        {
          type: "p",
          text: `The same ${usd(price)} price, held ${years} years: the first year plus ${renewals} renewals. Renewals are NameSilo's standard prices from ${cite("its API", "nsPriceSnapshot")} on ${asOf}: ${usd(com)} for .com and ${usd(tech)} for .tech. The aftermarket rows assume the name arrives with its current year paid and you renew it ${renewals} times; the standard column is a .com registered at ${usd(com)} and renewed at ${usd(com)}. A standard name with no premium costs ${usd(round2(years * com), true)} to register for ${years} years at that price, the baseline every premium row is measured against.`,
        },
        {
          type: "table",
          caption: `Cumulative cost of a ${usd(price)} name by year held. Computed from ${cite("Escrow.com's fee page", "escrowFees")}, NameSilo's API prices and the registry pricing pages under Sources.`,
          columns: ["Year", "Standard .com, no premium", "Aftermarket .com, you pay the Escrow.com fee", "Aftermarket .com, fee split 50/50", "Aftermarket .com, price only (no buyer-side fee)", "Registry premium, renews at the uniform .tech price", "Registry premium, renews at the premium price"],
          rows: P.checkpointYears.value.map((y) => [
            String(y),
            usd(round2(y * com), true),
            usd(aftermarketCost(price, y, com, 1), true),
            usd(aftermarketCost(price, y, com, 0.5), true),
            usd(aftermarketCost(price, y, com, 0), true),
            usd(registryOneTimeCost(price, y, tech), true),
            usd(registryRecurringCost(price, y), true),
          ]),
        },
        {
          type: "p",
          text: `In year 1 the aftermarket purchase costs more, by the escrow fee. From year 2 the recurring premium costs more, and by year ${years} it is ${usd(registryRecurringCost(price, years))} against ${usd(aftermarketCost(price, years, com, 1), true)}; ${cite("NameSilo's blog post on registry premium vs aftermarket names", "nsPremiumBlog")} reaches the same conclusion with its own example, an aftermarket name at standard renewals costing half as much over ten years as a registry premium. A registry premium that renews at the uniform .tech price ends at ${usd(registryOneTimeCost(price, years, tech), true)} against ${usd(aftermarketCost(price, years, com, 1), true)}: ${renewals} × ${usd(round2(tech - com), true)} = ${usd(round2(renewals * (tech - com)), true)} more in renewals, less the ${usd(fee)} escrow fee, a gap of ${usd(round2(registryOneTimeCost(price, years, tech) - aftermarketCost(price, years, com, 1)), true)}.`,
        },
        {
          type: "table",
          caption: `Break-even: the one-time aftermarket .com price (you pay the whole Escrow.com fee, then ${usd(com)} renewals) that costs the same over ${years} years as a recurring registry premium at ${cite("Radix's published price points", "radixReport")}.`,
          columns: ["Recurring premium, per year", `${years}-year cost of the recurring premium`, "Aftermarket .com price with the same 10-year cost", "Escrow.com fee at that price"],
          rows: P.radixPricePoints.value.map((pt) => {
            const eq = aftermarketEquivalent(pt.perYear, years, com);
            return [usd(pt.perYear), usd(registryRecurringCost(pt.perYear, years)), usd(eq, true), usd(escrowFee(eq), true)];
          }),
        },

        { type: "h2", id: "what-would-change-this-answer", text: "What would change this answer" },
        {
          type: "list",
          items: [
            `**A country-code extension.** Section ${R.section} is in the ${cite("base agreement", "icannBaseRa")} for generic extensions; .io, .co and other country codes renew under their registry's own terms, which are Not verified here.`,
            `**A registry changes a tier.** ${cite("Radix", "radixPolicies")} says a Pricing Tier's price "may be updated from time to time at Radix's discretion subject to the terms established in the registry-registrar agreement", which isn't on any Radix page we could read.`,
            `**Renewal price increases.** Under the ${cite("base registry agreement", "icannBaseRa")}, a registry can raise uniform renewal prices after at least ${P.baseRaRenewalNoticeDays.value} days' notice to registrars, or ${P.baseRaRenewalNoticeDays.shortNoticeDays} days in the limited cases section ${P.baseRaRenewalNoticeDays.section} sets out; NameSilo's prices above are from ${asOf}.`,
            "**Registrar markup on premium names.** The tables use the registry's premium price as the price you pay; what a registrar adds on top of a registry premium is Not verified.",
            `**Paying by card or PayPal.** ${cite("Escrow.com", "escrowFees")} adds ${pct(E.cardOrPaypalExtraPct.value)} for card or PayPal in its $0 to ${usd(E.cardOrPaypalMaxAmount.value)} tier (${usd(round2((price * E.cardOrPaypalExtraPct.value) / 100), true)} on ${usd(price)}); the tables assume a wire or another method without that fee, and a US buyer: Escrow.com adds ${usd(E.intlWireBuyerFee.value, true)} when a buyer outside the US pays by international wire, whoever pays the escrow fee.`,
            `**Who pays the escrow fee.** ${cite("Escrow.com", "escrowWhoPays")} lets the buyer pay 100%, the seller pay 100%, or a 50/50 split, which moves the aftermarket rows by up to ${usd(fee)} on ${usd(price)}.`,
          ],
        },

        { type: "h2", id: "questions", text: "Questions about premium domain prices" },
        {
          type: "faq",
          items: [
            {
              question: "How much does a premium domain cost?",
              answer: `Sellers set a one-time price: the middle half of ${V.n.toLocaleString("en-US")} aftermarket sales DNJournal reported in 2026 went for ${usd(V.all.p25)} to ${usd(V.all.p75)}, with a .com median of ${usd(V.byExtension.com.median)}; DNJournal lists only the higher-value reported sales. Registries set tiers: Radix counts ${radixListed} of its H1 2026 premiums at ${usd(p1.perYear)}, ${usd(p2.perYear)} or ${usd(p3.perYear)} a year. Identity Digital's and Google Registry's prices are Not verified.`,
            },
            {
              question: "Is a premium domain a one-time fee?",
              answer: `An aftermarket premium .com is: you pay the seller's price once, plus any escrow fee, then the standard renewal (${usd(com)} a year at NameSilo). A registry premium may not be: under section ${R.section} it renews at the extension's uniform price unless you expressly agreed to a higher premium renewal at registration, after clear and conspicuous disclosure.`,
            },
            {
              question: "Why do premium domains renew at a higher price?",
              answer: `Because the registry put the name in a price tier and you accepted that tier's renewal price when you registered it. Section ${R.section} of ICANN's base registry agreement allows a higher renewal only with your express agreement at registration. Radix says each tier may carry its own renewal price; Identity Digital's and Google Registry's premium renewal rules are Not verified.`,
            },
            {
              question: "What does a premium domain cost over 10 years?",
              answer: `For a ${usd(price)} price: ${usd(registryRecurringCost(price, years))} if it renews at ${usd(price)} a year, ${usd(registryOneTimeCost(price, years, tech), true)} as a registry premium renewing at NameSilo's ${usd(tech)} standard .tech price, and ${usd(aftermarketCost(price, years, com, 1), true)} as an aftermarket .com with the ${usd(fee)} Escrow.com fee and ${usd(com)} renewals. A standard .com costs ${usd(round2(years * com), true)} over ${years} years at ${usd(com)}. Registrar markups and price increases would change these.`,
            },
            {
              question: "Does .com have registry premium names like .tech or .app?",
              answer: `No registry tier above the cap. Section ${P.comPriceCap.section} of the ${cite(".com agreement", "icannComRa")} caps the registry's price for each new and renewal year at the Maximum Price (US ${usd(P.comPriceCap.baseMaxPrice, true)}, raisable on the agreement's terms), and the agreement never mentions premium names. A .com priced in the thousands is being sold by its holder.`,
            },
          ],
        },
      ],
    };
  },
};
