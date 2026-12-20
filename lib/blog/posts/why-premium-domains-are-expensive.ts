import { FACTS, cite, fmtDate, pct, usd } from "../facts";
import { premiumFeatures, premiumWhyDataset, timesCom } from "../premium-why";
import type { BlogPost } from "../types";

const V = FACTS.valuation;
const P = FACTS.premium;
const SLUG = "why-premium-domains-are-so-expensive";
const n = (x: number) => x.toLocaleString("en-US");
const range = (s: { p25: number; p75: number }) => `${usd(s.p25)} to ${usd(s.p75)}`;

export const whyPremiumDomainsPost: BlogPost = {
  slug: SLUG,
  title: "Why are premium domains so expensive: registry price tiers against resale prices, with 2026 sale medians",
  description:
    "Two different things are called premium: a registry price tier on an unregistered name, and an owner's resale price on a registered one. Radix's tier price points, the ICANN renewal rule and the medians of 5,358 reported 2026 sales by length, word type and extension show what drives each price.",
  seoTitle: "Why Premium Domains Are So Expensive",
  metaDescription:
    "One-word .com names had a $110,000 median in 5,358 reported 2026 sales, 22.5 times the median .com. How registry price tiers and resale prices drive cost.",
  archetype: "explainer_guide",
  primaryChannel: "seo_aeo",
  datePublished: "2026-12-16",
  status: "approved",
  approval: { by: "site owner (in chat, 16 December 2026: \"merge automatically!\")", date: "2026-12-16" },
  linkOwner: false,
  critic: { date: "2026-12-16", passes: 1, result: "clean on pass 1 (2026-12-16): every number traced by scripts/qa-blog.tsx gate 5" },
  evidence: {
    trigger:
      "On saw.com the question cluster 'why are premium domains so expensive / why are some domains premium' had 62 queries and 739 impressions in 28 days (GSC export, 2026-12-16), and the answers ranking for it explain premiums in general terms without separating registry tiers from resale prices or giving sale medians.",
    numbers: [
      { label: "GSC: premium 'why' cluster on saw.com, 28 days", value: "739 impressions, 62 queries", source: "~/Downloads/https___saw.com_-Performance-on-Search-2026-12-16/Queries.csv", date: "2026-12-16" },
    ],
    rejectedAlternatives: [
      { option: "A per-extension table of registry premium tier prices", why: "No registry page we could read on 16 December 2026 publishes a tier price list (radix.website/premium-domains and /premiums list names, not prices); Radix's H1 2026 report gives the only published price points, so the table quotes those and each registry's renewal rule." },
      { option: "Registrar availability checks for premium prices", why: "No public, unauthenticated price API was available to query; registrar search pages were not scraped." },
    ],
    artifacts: [
      "citations/saw-questions-2026-12-16/ (REPORT.md, captures/premium/)",
      "citations/tld_hubs/analysis/datasets-2026-12-05/domain-value-reported-sales/ (the sales dataset)",
      "lib/blog/premium-why.ts",
    ],
  },
  dataset: {
    temporalCoverage: `${V.periodFrom}/${V.periodTo}`,
    variableMeasured: ["Reported sale price (USD) by name feature: 25th percentile, median, 75th percentile", "Median as a multiple of the all-.com median"],
    build: premiumWhyDataset,
  },
  build: () => {
    const com = V.byExtension.com;
    const T = V.comByType;
    const L = V.comByLength;
    const one = T["dictionary-1"];
    const two = T["dictionary-2"];
    const brand = T.brandable;
    const ai1 = V.aiByType["dictionary-1"];
    const [p1, p2, p3] = P.radixPricePoints.value;
    const radixN = P.radixPricePoints.newPremiumRegistrations;
    const listed = p1.registrations + p2.registrations + p3.registrations;
    const R = P.baseRaRenewal;
    const fee = V.sedoAppraisalFee;
    const rr = P.radixRenewalRates.value;
    const dnj = (label: string) => cite(label, "dnjArchive");
    const features = premiumFeatures();
    const dl = `Download this table: [JSON](/data/${SLUG}.json) · [CSV](/data/${SLUG}.csv) (CC BY 4.0).`;
    return {
      sources: ["dnjArchive", "dnjLatest", "dnjLatest16", "radixReport", "radixPolicies", "radixPremiums", "googleAppPricing", "idPriceCategories", "idEppCharge", "icannBaseRa", "icannComRa", "icannLookup", "sedoAppraisal", "nsPriceSnapshot"],
      blocks: [
        {
          type: "p",
          text: `Premium domains cost more for two separate reasons: a registry can put a short or dictionary name in a higher price tier (${cite("Radix", "radixReport")} sold ${p1.registrations} at ${usd(p1.perYear)} a year in ${P.radixPricePoints.period}), and an owner resells a registered name at what similar names fetch. In ${n(V.n)} reported 2026 sales, one-word .com names had a median of ${usd(one.median)}, ${timesCom(one.median)} times the median .com (${dnj("DNJournal")}).`,
        },

        { type: "h2", id: "answer-by-situation", text: "Answer by situation" },
        {
          type: "table",
          caption: `Pick the first row that matches. Sale figures are from ${n(V.n)} DNJournal-reported sales (${fmtDate(V.periodFrom)} to ${fmtDate(V.periodTo)}); registry rules and prices are from the registries' and ICANN's own documents, listed under Sources with the date checked.`,
          columns: ["Your situation", "What to do", "Why (sourced)", "Check first"],
          rows: [
            [
              "An unregistered name shows a premium price at checkout",
              `It is a registry premium. Find the renewal price before paying. Cost: whatever the tier sets, every year if the tier renews at it; Radix's published price points were ${usd(p1.perYear)}, ${usd(p2.perYear)} and ${usd(p3.perYear)} a year.`,
              `Section ${R.section} of the ${cite("base registry agreement", "icannBaseRa")}: "${R.quotes.uniform}", unless the registrant agreed to higher renewal pricing at registration. Radix: "${P.radixPricingTiers.value}" (${cite("policies", "radixPolicies")}).`,
              "The renewal line at checkout and in the registration agreement.",
            ],
            [
              "A registered .com is listed for thousands",
              `It is a resale (aftermarket) price set by the owner. Compare it with the name's group below and counter at or below the upper quartile. Cost: the price once, then the standard renewal (${usd(P.nsRenew.com)} a year at NameSilo).`,
              `The ${cite(".com registry agreement", "icannComRa")} caps the registry's price for every .com at the Maximum Price (US ${usd(P.comPriceCap.baseMaxPrice, true)} as set in section ${P.comPriceCap.capSection}), so a .com priced in the thousands is the owner's ask; ${cite("ICANN Lookup", "icannLookup")} shows who holds it.`,
              "That the name is registered (a registrar and creation date in the lookup).",
            ],
            [
              "A one-word or 3-character .com",
              `Expect the highest prices and the widest spread. Cost: a paid appraisal (${usd(fee.value)} at Sedo) is worth it before naming a price.`,
              `One-word .com: median ${usd(one.median)}, middle half ${range(one)} (${n(one.n)} sales); 3-character .com: median ${usd(L["3"].median)}, middle half ${range(L["3"])} (${dnj("DNJournal 2026 reports")}).`,
              "Whether a company already uses the word, which raises what a buyer will pay.",
            ],
            [
              "A two-word or invented (brandable) .com",
              `Treat a price far above ${usd(two.p75)} as negotiable. Cost: the median two-word .com sold for ${usd(two.median)} and the median brandable for ${usd(brand.median)}.`,
              `Two- or three-word .com middle half ${range(two)} (${n(two.n)} sales); brandable ${range(brand)} (${n(brand.n)}) (${dnj("DNJournal 2026 reports")}).`,
              "That comparable names in the reports look like yours (length, words, extension).",
            ],
            [
              "A one-word .ai",
              `Expect a premium close to a one-word .com's. Cost: median ${usd(ai1.median)} across ${ai1.n} reported sales.`,
              `One-word .ai middle half ${range(ai1)} (${dnj("DNJournal 2026 reports")}).`,
              "The .ai renewal price at your registrar.",
            ],
          ],
        },

        { type: "h2", id: "what-you-need-to-decide", text: "What you need to decide" },
        {
          type: "list",
          items: [
            `**Registry premium or resale.** An unregistered name with a high price is a registry tier; a registered one is an owner's ask (${cite("ICANN Lookup", "icannLookup")} tells them apart).`,
            `**What it renews at.** A resale name renews at the standard price; a registry premium may renew at its tier price if that was disclosed and agreed (${cite("base registry agreement", "icannBaseRa")}, section ${R.section}).`,
            `**Which features the name has.** Length, a single dictionary word and the extension move the median most (table below).`,
            `**How long you will keep it.** A tier price repeated every year overtakes a one-time resale price; the 10-year arithmetic is in [premium domain cost over 10 years](/blog/premium-domain-price-renewal-10-year-cost).`,
          ],
        },

        { type: "h2", id: "walkthrough", text: "Step by step: work out why a name is priced as it is" },
        {
          type: "list",
          ordered: true,
          items: [
            `**Check whether the name is registered (free, a minute).** Search it in ${cite("ICANN Lookup", "icannLookup")}: a registrar and creation date mean an owner is reselling it; a lookup that returns nothing, plus a premium price at a registrar, means a registry tier.`,
            `**For a registry tier, read the renewal price (free, at checkout).** Google Registry defines premium names as ones that "carry an annual registration fee that is greater than the standard domain registration fee" (${cite(".app pricing", "googleAppPricing")}); Identity Digital shows registrars each premium name's price through an EPP check (${cite("help center", "idPriceCategories")}).`,
            `**For a resale name, find its group (free).** Match the extension, length and word type to a row in the table below, then read the median and quartiles in the [domain-value post](/blog/what-a-domain-is-worth-2026-reported-sales) (${dnj("DNJournal 2026 reports")}).`,
            `**Compare the ask with the group's upper quartile (free).** Above it, the owner is pricing in a buyer's need for that exact name; ask what comparable sales support the price.`,
            `**Pay for an appraisal only for a wide group (${usd(fee.value)} at Sedo).** One-word and 3-character .com names have middle halves of ${range(one)} and ${range(L["3"])}, too wide to price from a median (${cite("Sedo appraisal", "sedoAppraisal")}).`,
          ],
        },

        { type: "h2", id: "what-makes-a-name-premium", text: "What makes a name premium: 2026 sale medians by feature" },
        {
          type: "table",
          caption: `Reported sales by name feature, ${fmtDate(V.periodFrom)} to ${fmtDate(V.periodTo)} (${dnj("DNJournal")}), sorted by median. "Times .com median" divides each median by the ${usd(com.median)} median of all ${n(com.n)} reported .com sales.`,
          columns: ["Name feature", "Sales", "Median", "Middle half", "Times .com median"],
          rows: features.map((f) => [f.label, n(f.n), usd(f.median), range(f), `${timesCom(f.median)}x`]),
        },
        {
          type: "p",
          text: `A single dictionary word is what carries the largest resale premium: the one-word .com median was ${Math.round((one.median / brand.median) * 10) / 10} times the brandable .com median, while two-word and brandable .com names sold for about the same (${usd(two.median)} and ${usd(brand.median)}). Length matters at the short end only: ${usd(L["3"].median)} at 3 characters, ${usd(L["4"].median)} at 4 and ${usd(L["15+"].median)} at 15 or more (${dnj("DNJournal 2026 reports")}). ${dl}`,
        },

        { type: "h2", id: "registry-vs-resale", text: "Registry premium against standard prices, by registry" },
        {
          type: "table",
          caption: `Standard prices are NameSilo's list prices from ${cite("its API", "nsPriceSnapshot")} (${fmtDate(FACTS.sources.nsPriceSnapshot.checked)}); premium prices and rules are from each registry's own documents.`,
          columns: ["Registry (examples)", "Standard first year / renewal", "Registry premium price", "What a premium renews at"],
          rows: [
            [".com (Verisign)", `${usd(P.nsRenew.com)} / ${usd(P.nsRenew.com)}`, `Registry price capped at ${usd(P.comPriceCap.baseMaxPrice, true)} for every name (${cite(".com agreement", "icannComRa")})`, "The capped price; a high .com price is a resale price"],
            [".tech, .online, .store (Radix)", `.tech ${usd(P.nsRegister.tech)} / ${usd(P.nsRenew.tech)}`, `${usd(p1.perYear)}, ${usd(p2.perYear)} or ${usd(p3.perYear)} a year for ${listed} of ${n(radixN)} new premium registrations in ${P.radixPricePoints.period} (${cite("report", "radixReport")})`, `The tier's own renewal price (${cite("policies", "radixPolicies")})`],
            [".app, .dev (Google Registry)", `.app ${usd(P.nsRegister.app)} / ${usd(P.nsRenew.app)}`, `An annual fee greater than the standard fee (${cite("rate card", "googleAppPricing")})`, "A separate renewal line on the rate card"],
            ["Identity Digital extensions", "", `Per-name price category, shown through EPP (${cite("help center", "idPriceCategories")})`, `Renewal charge per name in the EPP extension (${cite("charge spec", "idEppCharge")})`],
          ],
        },
        {
          type: "p",
          text: `Radix says a name is premium "${P.radixDefinition.value.replace(/^A domain name is considered premium if it /, "if it ")}" (${cite("Radix", "radixPremiums")}), and it reported renewal rates of ${pct(rr.first)} at the first renewal, ${pct(rr.second)} at the second and ${pct(rr.subsequent)} after (${cite("H1 2026 report", "radixReport")}), so about half of first-year premium buyers let the name go at the first renewal.`,
        },

        { type: "h2", id: "what-would-change-this-answer", text: "What would change this answer" },
        {
          type: "list",
          items: [
            `**A registry publishing its full tier price list.** Today only Radix's report gives price points (${cite("Radix", "radixReport")}); a public list would replace them.`,
            `**Smaller sales in the record.** Reported sales are mostly ${usd(V.venueTableFloors.sedoAtomFrom)} or more (${dnj("DNJournal")}), so the medians describe names that cleared that floor.`,
            `**A buyer who needs the exact name.** One company's need can push a price above any group's upper quartile.`,
          ],
        },

        { type: "h2", id: "questions", text: "Questions about premium domain prices" },
        {
          type: "faq",
          items: [
            {
              question: "Why are some domains premium?",
              answer: `Either the registry placed the name in a higher price tier before anyone registered it, or someone registered it and now resells it. Radix calls a name premium when it "${P.radixDefinition.value.replace(/^A domain name is considered premium if it /, "")}" (${cite("Radix", "radixPremiums")}); on the resale market, one-word .com names had a median of ${usd(one.median)} in 2026 reported sales (${dnj("DNJournal")}).`,
            },
            {
              question: "How do sellers decide the price of a premium domain?",
              answer: `Mostly from comparable sales: the extension, length and word type set the range. In 2026 reports the .com middle half was ${range(com)}, but one-word .com names ran ${range(one)} (${dnj("DNJournal")}).`,
            },
            {
              question: "Do premium domains renew at the premium price?",
              answer: `A resale name renews at the standard price. A registry premium renews at the uniform price unless you agreed to higher renewal pricing at registration (${cite("base registry agreement", "icannBaseRa")}, section ${R.section}); Radix tiers carry their own renewal price (${cite("Radix policies", "radixPolicies")}).`,
            },
            {
              question: "Is paying extra for a premium domain worth it?",
              answer: `Compare the ask with the name's group: above the upper quartile you are paying for that exact name. For a one-word .com the middle half is ${range(one)}, so a ${usd(fee.value)} Sedo appraisal is worth it before paying (${cite("Sedo", "sedoAppraisal")}).`,
            },
          ],
        },
      ],
    };
  },
};
