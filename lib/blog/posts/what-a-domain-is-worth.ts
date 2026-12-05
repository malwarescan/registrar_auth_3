import { FACTS, cite, fmtDate, pct, usd } from "../facts";
import { netPayout } from "../sell";
import { TYPE_LABELS, appraisalSharePct, feeBreakEven, lengthLabel, payoutRoutes, spreadRatio, valuationDataset, wideGroups } from "../valuation";
import type { BlogPost } from "../types";

const V = FACTS.valuation;
const SLUG = "what-a-domain-is-worth-2026-reported-sales";
const n = (x: number) => x.toLocaleString("en-US");
const range = (s: { p25: number; p75: number }) => `${usd(s.p25)} to ${usd(s.p75)}`;

export const whatADomainIsWorthPost: BlogPost = {
  slug: SLUG,
  title: "What a domain is worth: 2026 reported sales by extension, length and word type",
  description:
    "Medians and quartiles from 5,358 domain sales DNJournal reported between 22 December 2025 and 29 November 2026, by extension, .com length and word type, with how to price-check a name against them, when an automated or paid appraisal helps, and the walk-away prices for buyers and sellers.",
  archetype: "explainer_guide",
  primaryChannel: "seo_aeo",
  datePublished: "2026-12-05",
  status: "draft",
  // The rule and numbers here come from DNJournal's reports; NameSilo's question pages only restate general cautions, so they stay plain text.
  linkOwner: false,
  critic: { date: "2026-12-05", passes: 12, result: "pass 12 returned 5 findings (wording, one over-broad cross-reference, one unsupported line); all 5 fixed after the pass and not re-run because the 12-pass cap was reached" },
  evidence: {
    trigger:
      "On namesilo.com the value/appraisal query cluster (worth, value, appraisal, \"how much is a domain\") had 452 queries and 17,702 impressions at a weighted position of 14.5 in 90 days (GSC, 2026-09-06 to 2026-12-04), and the answers searchers get point to appraisal tools without giving any reported comparable sales.",
    numbers: [
      { label: "GSC: value/appraisal cluster on namesilo.com", value: "17,702 impressions, 452 queries, weighted position 14.5", source: "citations/tld_hubs/analysis/next-topics-2026-12-05/candidates.md (NM1)", date: "2026-12-05" },
      { label: "Reported sales in the dataset", value: "5,358", source: "citations/tld_hubs/analysis/datasets-2026-12-05/domain-value-reported-sales/aggregates.json", date: "2026-12-05" },
    ],
    rejectedAlternatives: [
      { option: "Use NameBio's sales database", why: "namebio.com answered a plain request with a 403 challenge on 5 December 2026; it was not bypassed and its figures stay Not verified." },
      { option: "Quote automated appraisal values for example names", why: "GoDaddy's, Atom's and Dynadot's appraisal pages returned HTTP 403 and estibot.com did not answer; the post describes what the tools say about themselves instead." },
      { option: "Publish the sales list", why: "DNJournal's pages forbid copying without consent; the post and its data file publish only medians, quartiles and counts, and name a handful of public top sales as examples." },
    ],
    artifacts: [
      "citations/tld_hubs/analysis/datasets-2026-12-05/domain-value-reported-sales/ (parse.py, build.py, aggregates.json, README.md)",
      "data/blog-facts.json (valuation)",
      "lib/blog/valuation.ts",
    ],
  },
  dataset: {
    temporalCoverage: `${V.periodFrom}/${V.periodTo}`,
    variableMeasured: ["Reported sale price (USD): 25th percentile, median, 75th percentile", "Number of reported sales", "Share of sales at $10,000 or more"],
    build: valuationDataset,
  },
  build: () => {
    const all = V.all;
    const com = V.byExtension.com;
    const ai = V.byExtension.ai;
    const T = V.comByType;
    const L = V.comByLength;
    const one = T["dictionary-1"];
    const two = T["dictionary-2"];
    const brand = T.brandable;
    const acr = T.acronym;
    const floor = V.venueTableFloors;
    const fee = V.sedoAppraisalFee;
    const cap = V.goValueCap;
    const share2k = Math.round(V.share2000PlusPct);
    const twoVsBrand = Math.round((two.median / brand.median - 1) * 100);
    const routes = payoutRoutes();
    const lo = routes[0].pct;
    const hi = routes[routes.length - 1].pct;
    const S = FACTS.sell;
    const trig = V.appraisalTrigger;
    const wide = wideGroups();
    const wideList = wide.map((g) => `${g.label} (${g.n < trig.thinN ? `${g.n} sales` : `${g.ratio} times`})`).join(", ");
    const thinWide = `thin (under ${trig.thinN} sales) or wide (upper quartile ${trig.wideRatio} or more times the lower)`;
    const dl = `Download this table: [JSON](/data/${SLUG}.json) · [CSV](/data/${SLUG}.csv) (all segments, CC BY 4.0).`;
    const dnj = (label: string) => cite(label, "dnjArchive");

    return {
      sources: ["dnjArchive", "dnjLatest", "dnjYtd", "dnjVerification", "sedoAppraisal", "godaddyGoValue", "nsAppraisalTools", "nsComparableSales", "nsAppraisalScam", "nsMarketplace", "nsSellBlog", "atomCommission", "dynadotMarket", "dynadotPayLink", "sedoMls", "afternicSell"],
      blocks: [
        {
          type: "p",
          text: `Price a name against its group of reported sales (for .com, its word type), and unless you need that exact name or the group is thin or wide (step 5), pay no more than the group's upper quartile. In ${n(V.n)} sales ${dnj("DNJournal reported")} from ${fmtDate(V.periodFrom)} to ${fmtDate(V.periodTo)}, the middle half of .com sales ran from ${range(com)} (median ${usd(com.median)}), one-word .com names had a median of ${usd(one.median)} (${n(one.n)} sales, middle half ${range(one)}) and .ai names ${usd(ai.median)}. The data covers reported sales only, ${share2k}% of them at ${usd(floor.sedoAtomFrom)} or more, so the quartiles fit a name only if it has drawn offers near ${usd(floor.sedoAtomFrom)} or similar names appear in the reports; otherwise its price is probably below about ${usd(floor.sedoAtomFrom)}, which is under every .com group's lower quartile.`,
        },

        { type: "h2", id: "answer-by-situation", text: "Answer by situation" },
        {
          type: "table",
          caption: `Pick the first row that matches. Group figures are from ${n(V.n)} sales in DNJournal's 2026 reports (method below); fees and tool limits are from each vendor's own page, listed under Sources with the date checked.`,
          columns: ["Your situation", "What to do", "Why (sourced)", "Check first"],
          rows: [
            [
              "No offers near the reporting floor and no similar name in the reports",
              `Expect a price below about ${usd(floor.sedoAtomFrom)} (under every .com group's lower quartile; .nl, .ch, .uk and .fr groups already start lower). Reporting floor: usually ${usd(floor.sedoAtomFrom)} (Sedo's and Atom's extra-sales tables), about ${usd(floor.nameshiftFrom)} for Nameshift's; ${n(V.under2000.count)} reported sales were under ${usd(floor.sedoAtomFrom)}.`,
              `${share2k}% of the ${n(V.n)} reported sales were ${usd(floor.sedoAtomFrom)} or more, and DNJournal says its column is not a complete list (${cite("DNJournal verification page", "dnjVerification")}).`,
              `Whether a broker or a paid report shows comparable sales the reports miss. only ${V.suppressed.com12} sales of 1-2 character .com names were reported, too few to price, so use a paid appraisal for them; numeric .com (${V.suppressed.comNumeric} sales) is too few to tell.`,
            ],
            [
              `A name in a wide or thin group (by extension, word type or length), such as a one-word or 3-character .com (full list in step 5), with ${usd(feeBreakEven(fee.value, V.feeSharePct))} or more at stake`,
              `Skip the quartile limits and get a paid appraisal before naming or accepting a price. Sedo, which sells the report, is also a marketplace. Cost: ${usd(fee.value)} at Sedo, ${pct(appraisalSharePct(one.p25))} of the one-word .com lower quartile.`,
              `The middle half of one-word .com sales ran from ${range(one)} (${n(one.n)} sales), and of 3-character .com sales from ${range(L["3"])} (${n(L["3"].n)}) (${dnj("DNJournal")}); Sedo's ${usd(fee.value)} report lists comparable names and prices (${cite("Sedo", "sedoAppraisal")}).`,
              "Whether an obvious end-user company already uses the word; that buyer can pay above the group's range.",
            ],
            [
              "You are buying and the ask is above the group's upper quartile",
              `Counter at or below the upper quartile, or walk away unless you need this exact name. Cap: two- or three-word .com upper quartile ${usd(two.p75)}; brandable .com ${usd(brand.p75)}.`,
              `Three in four reported sales in those groups closed at or below those prices (${dnj("DNJournal 2026 reports")}, ${n(two.n)} and ${n(brand.n)} sales). Groups whose upper quartile is ${trig.wideRatio} or more times the lower, such as 4-character .com (${spreadRatio(L["4"])} times), are too wide to cap from.`,
              "That the name really belongs in the group, and that the group is not one of the wide ones listed in step 5.",
            ],
            [
              "You are selling and have an offer",
              `If the name passed step 3 (offers near ${usd(floor.sedoAtomFrom)} or similar names in the reports): below the group's lower quartile, counter. Inside the middle half, accept, or counter once toward the median if the offer is below it. Above the upper quartile, check the buyer and close, but counter if the name fits a narrower, higher group or an obvious end user exists. If the name's group is on the wide list in step 5, the quartiles do not apply; use the appraisal row. Cost of a sale: ${pct(lo)} to ${pct(hi)} commission on a marketplace listing (a pay link to a buyer you found is lower, ${pct(S.dynadotPayLinkPct.value)} at Dynadot), so a ${usd(com.median)} sale leaves ${usd(netPayout(com.median, hi))} to ${usd(netPayout(com.median, lo))} before minimum commissions, escrow and payout fees.`,
              `The .com middle half was ${range(com)} (${dnj("DNJournal")}). Commissions: ${cite("Afternic", "afternicSell")} Basic ${pct(S.afternicBasicNsPct.value)} with GoDaddy Aftermarket nameservers and ${pct(S.afternicBasicPct.value)} without (Boost ${pct(S.afternicBoostNsPct.value)} or ${pct(S.afternicBoostPct.value)}), ${cite("Sedo", "sedoMls")} ${pct(S.sedoStandardPct.value)} (${pct(S.sedoMlsPct.value)} for SedoMLS Platinum and Premium), ${cite("Dynadot", "dynadotMarket")} ${pct(S.dynadotListingPct.value)}, ${cite("Atom", "atomCommission")} Standard ${pct(S.atomStandardPct.value)} and NameSilo Marketplace ${pct(S.namesiloCommissionPct.value)} (${cite("NameSilo's marketplace support page", "nsMarketplace")}, checked ${fmtDate(FACTS.sources.nsMarketplace.checked)}; ${cite("NameSilo's 2020 selling guide", "nsSellBlog")}, updated ${fmtDate(S.namesiloOlderRange.updated)}, gives ${pct(S.namesiloOlderRange.low)} to ${pct(S.namesiloOlderRange.high)}, and when ${pct(S.namesiloOlderRange.low)} applies is Not verified). Dynadot's Pay Link is ${pct(S.dynadotPayLinkPct.value)} (${cite("Dynadot Pay Link", "dynadotPayLink")}).`,
              "Which venue the sale closes through and which listing level applies; the commission comes out of the price.",
            ],
            [
              "An automated appraisal gives you a figure",
              `Use it as one reference beside the group's quartiles; outside the middle half, do not move your number on the appraisal alone, and with ${usd(feeBreakEven(fee.value, V.feeSharePct))} or more at stake in a thin or wide group (step 5), use the paid-appraisal row. Cost: GoDaddy's price Not verified (its appraisal page returned HTTP 403).`,
              `GoDaddy says its rebuilt appraisal "cannot guarantee what a particular buyer will pay" and now caps at ${usd(cap.value)}, up from ${usd(cap.previous)}; it adds that comparable sales "are not displayed with its appraisals yet" (${cite("GoDaddy", "godaddyGoValue")}).`,
              "Whether the figure is inside the group's middle half. GoDaddy shows the figure on an Afternic listing only when it exceeds the Buy Now price (or, with no Buy Now price, the minimum offer), so on Afternic it can only suggest the ask is low.",
            ],
            [
              "A buyer asks you to pay for a particular appraisal first",
              `Decline and keep the sale in an established marketplace or escrow workflow. Cost: none.`,
              `DNJournal's charts are open to read, GoDaddy offers an automated estimate and Sedo sells its ${usd(fee.value)} report to whoever orders it; NameSilo, which runs a marketplace, calls it a scheme when a supposed buyer requires you to pay for a particular appraisal before a promised purchase (${cite("its question page on advance-fee appraisal scams", "nsAppraisalScam")}).`,
              "Whether the buyer can be verified independently of the appraiser.",
            ],
          ],
        },

        { type: "h2", id: "what-you-need-to-decide", text: "What you need to decide" },
        {
          type: "list",
          items: [
            `**The extension.** The .com median was ${usd(com.median)} across ${n(com.n)} sales and the .ai median ${usd(ai.median)} across ${n(ai.n)} (${dnj("DNJournal")}); the extension table below has ${Object.keys(V.byExtension).length} groups.`,
            `**The length before the extension.** Among .com sales the median fell from ${usd(L["3"].median)} at 3 characters to ${usd(L["4"].median)} at 4 and ${usd(L["15+"].median)} at 15 or more.`,
            `**The word type.** One dictionary word, two or three words, an acronym, a brandable name, or a name with digits, a hyphen or IDN characters; the .com medians were ${usd(one.median)}, ${usd(two.median)}, ${usd(acr.median)}, ${usd(brand.median)} and ${usd(T.mixed.median)}.`,
            `**Whether the name is the kind that gets reported.** The reports list cash sales from ${usd(floor.nameshiftFrom)} at one venue and ${usd(floor.sedoAtomFrom)} at Sedo and Atom upward, and ${cite("DNJournal", "dnjVerification")} says many sales are kept private.`,
            `**Which side you are on.** A buyer caps the price at the upper quartile; a seller whose name passed step 3 treats a gross offer at or above the lower quartile as a market offer and counters or holds below it, then works out the net after a ${pct(lo)} to ${pct(hi)} commission.`,
          ],
        },

        { type: "h2", id: "walkthrough", text: "Step by step: price-check a name before you buy or sell" },
        {
          type: "list",
          ordered: true,
          items: [
            `**Place the name in its group (free).** Note the extension and count the characters before it. For word type, use the data's mechanical rules: an acronym is any 2-4 letter name that is not an English word, even a pronounceable one; one dictionary word and two or three words need common English words; anything else letters-only, including non-English words, is brandable; digits or a hyphen make it mixed. For .com, use the word-type group; if either its word-type group or its length group is on the wide list in step 5, treat the name as wide, use no group's quartiles and go to the paid-appraisal step.`,
            `**Read the group's quartiles in the tables below (free).** The lower quartile, median and upper quartile come from ${dnj("DNJournal's 2026 reports")}; groups under ${V.minSegment} sales are left out (this post's rule of thumb). DNJournal calls its column a sample. NameSilo, which runs a marketplace, says on ${cite("its question page on comparable sales", "nsComparableSales")} that small samples give context, not a guaranteed price.`,
            `**Check that the name belongs in the reported market (free).** ${share2k}% of reported sales were ${usd(floor.sedoAtomFrom)} or more, so the quartiles fit only if the name has drawn offers near ${usd(floor.sedoAtomFrom)}, or a similar name appears in ${cite("DNJournal's archived reports", "dnjArchive")} (you would read the ${V.reports} reports for this period yourself). If neither, the realistic price is probably below about ${usd(floor.sedoAtomFrom)}, unless a broker or a paid report shows comparable sales the reports miss. The exception is 1-2 character .com names: with only ${V.suppressed.com12} reported sales there is too little data to price them here, so use a paid appraisal.`,
            `**Run an automated appraisal as a cross-check (minutes).** GoDaddy began rebuilding its appraisal in ${cap.rebuilt} and says it is one input that "cannot guarantee what a particular buyer will pay" (${cite("GoDaddy", "godaddyGoValue")}), and NameSilo, which runs a marketplace, says on ${cite("its question page on appraisal tools", "nsAppraisalTools")} that automated figures are estimates based on a model and available data. NameBio's sales database is Not verified here because it blocked a plain request.`,
            `**Pay for an appraisal only when the fee is ${pct(V.feeSharePct)} or less of the price at stake (${usd(fee.value)} at Sedo, ${fee.days} business days).** By this post's rule of thumb that means a price of ${usd(feeBreakEven(fee.value, V.feeSharePct))} or more and a group that is ${thinWide}. In the tables below that means ${wideList}. For .ai, use the word-type rows in the data file: one-word .ai names are narrow (${spreadRatio(V.aiByType["dictionary-1"])} times, ${range(V.aiByType["dictionary-1"])}) and can use their quartiles, but the other .ai word types are ${spreadRatio(V.aiByType.brandable)} to ${spreadRatio(V.aiByType["dictionary-2"])} times; .uk and other gTLD sit on the line, and .uk mixes the ${usd(floor.nameshiftFrom)} and ${usd(floor.sedoAtomFrom)} venue floors. Two-word (${spreadRatio(two)} times) and brandable (${spreadRatio(brand)} times) .com names do not qualify. ${cite("Sedo", "sedoAppraisal")} says its report includes comparable names and their prices.`,
            `**Set the walk-away number before you negotiate (free).** A buyer stops at the group's upper quartile, unless only this name will do or the group is on the wide list in step 5. A seller whose name passed step 3 treats a gross offer at or above the lower quartile as a market offer and counters or holds below it; otherwise an offer below the lower quartile may be the market price. Net after commission, before other fees, is the offer times (1 minus the commission rate): ${usd(netPayout(two.p25, hi))} to ${usd(netPayout(two.p25, lo))} from a ${usd(two.p25)} two-word .com sale at ${pct(hi)} to ${pct(lo)}.`,
          ],
        },

        { type: "h2", id: "walk-away-prices", text: "Quartiles for .com names by word type" },
        {
          type: "p",
          text: `A quarter of reported sales in each group closed below the lower quartile and a quarter above the upper quartile, so the post uses them as rule-of-thumb limits: a seller whose name fits a narrower, higher group, or a buyer facing an obvious end-user rival or needing one exact name, can reasonably go past them (${dnj("DNJournal 2026 reports")}, ${n(com.n)} .com sales). ${dl}`,
        },
        {
          type: "table",
          caption: `.com reported sales, ${fmtDate(V.periodFrom)} to ${fmtDate(V.periodTo)}. Numeric .com names (${V.suppressed.comNumeric} sales) are left out as too few; the one-word and acronym ranges are too wide to use as limits.`,
          columns: ["Name type (.com)", "Sales", "Lower quartile", "Median", "Upper quartile"],
          rows: ["dictionary-1", "acronym", "mixed", "dictionary-2", "brandable"].map((k) => {
            const s = T[k as keyof typeof T];
            return [TYPE_LABELS[k], n(s.n), usd(s.p25), usd(s.median), usd(s.p75)];
          }),
        },
        {
          type: "p",
          text: `For two-word (${range(two)}) and brandable (${range(brand)}) .com names the upper quartile is only ${spreadRatio(two)}x and ${spreadRatio(brand)}x the lower, so by the step 5 rule neither needs ${cite("Sedo's", "sedoAppraisal")} ${usd(fee.value)} appraisal; one-word names, at ${range(one)}, do.`,
        },

        { type: "h2", id: "common-wrong-answer", text: "Two-word and brandable .com names sold for about the same" },
        {
          type: "p",
          text: `In the reported sales, two- or three-word and brandable .com medians were ${twoVsBrand}% apart: ${usd(two.median)} for ${n(two.n)} two- or three-word names and ${usd(brand.median)} for ${n(brand.n)} brandable ones, with almost the same middle half (${range(two)} against ${range(brand)}) (${dnj("DNJournal 2026 reports")}).`,
        },
        {
          type: "p",
          text: `These are sales that cleared a reporting floor of about ${usd(floor.sedoAtomFrom)}, which may squeeze both groups toward the same range, so the market below it may differ. Word type comes from a word list, and a manual check found about ${V.classifierCheck.brandableMiss} of ${V.classifierCheck.sample} brandable and ${V.classifierCheck.twoWordMiss} of ${V.classifierCheck.sample} two-word labels misclassified; word names filed as brandable may also pull the two medians closer, though the effect was not measured. Medians of sold names also say nothing about how often each type sells.`,
        },
        {
          type: "p",
          text: `The premium that does show up is for a single word and for short names: one-word .com names had a median about ${Math.round(one.median / two.median)} times the two-word median. The .ai median is high partly because ${Math.round((V.aiByType["dictionary-1"].n / ai.n) * 100)}% of .ai sales were one-word names against ${Math.round((one.n / com.n) * 1000) / 10}% of .com sales; within the same word type, .ai names sold for ${Math.round((V.aiByType.brandable.median / brand.median) * 10) / 10} times the .com median among brandables, ${Math.round((V.aiByType.acronym.median / acr.median) * 10) / 10} times among acronyms and ${Math.round((V.aiByType["dictionary-2"].median / two.median) * 10) / 10} times among two- or three-word names, but ${Math.round((V.aiByType["dictionary-1"].median / one.median) * 10) / 10} times among one-word names (.ai groups of ${V.aiByType.brandable.n}, ${V.aiByType.acronym.n}, ${V.aiByType["dictionary-2"].n} and ${V.aiByType["dictionary-1"].n} sales; the acronym and two-word groups are thin by the step 5 rule).`,
        },

        { type: "h2", id: "by-extension", text: "Reported sales by extension" },
        {
          type: "table",
          caption: `${n(V.n)} reported sales by extension (${dnj("DNJournal")}). ${n(V.under2000.count)} sales (${pct(V.shareUnder2000Pct)}) were under ${usd(floor.sedoAtomFrom)}, most in ${V.under2000.groups}, partly because Nameshift's tables go down to about ${usd(floor.nameshiftFrom)}; the ${floor.lowFloorExtensions} rows have lower quartiles under ${usd(floor.sedoAtomFrom)} and are not comparable with .com.`,
          columns: ["Extension", "Sales", "Middle half", "Median", "$10k+"],
          rows: Object.entries(V.byExtension).map(([k, s]) => [k.startsWith("other") ? k.replace("other", "Other") : `.${k}`, n(s.n), range(s), usd(s.median), pct(s.share10kPlus)]),
        },
        {
          type: "p",
          text: `Across all ${n(V.n)} sales the median was ${usd(all.median)} and the middle half ${range(all)}; ${n(V.count100kPlus)} sales (${pct(V.share100kPlusPct)}) reached ${usd(100000)} and ${V.count1mPlus} reached ${usd(1000000)}. ${cite("DNJournal's year-to-date chart", "dnjYtd")} lists the largest sales, including Shop.com at ${usd(V.topSales.shop)}, AI.com at ${usd(V.topSales.ai)} and Club.com at ${usd(V.topSales.club)}; they say nothing about an ordinary name's price.`,
        },

        { type: "h2", id: "com-by-length", text: "Reported .com sales by length" },
        {
          type: "table",
          caption: `.com sales by characters before the extension (${dnj("DNJournal")}). Names of 1-2 characters (${V.suppressed.com12} sales) are left out as too few.`,
          columns: ["Length", "Sales", "Middle half", "Median", "$10k+"],
          rows: Object.entries(L).map(([k, s]) => [lengthLabel(k), n(s.n), range(s), usd(s.median), pct(s.share10kPlus)]),
        },
        {
          type: "p",
          text: `Length matters most at the short end: the .com median dropped from ${usd(L["3"].median)} at 3 characters to ${usd(L["4"].median)} at 4 and ${usd(L["5-6"].median)} at 5-6, changed little from ${usd(L["7-8"].median)} at 7-8 to ${usd(L["11-14"].median)} at 11-14, and fell to ${usd(L["15+"].median)} at 15 or more, ${Math.round((1 - L["15+"].median / L["7-8"].median) * 100)}% below 7-8 (${dnj("DNJournal 2026 reports")}). 4-character .com names are mostly acronyms (${V.shortMix.c4Acronym} of ${V.shortMix.c4Total}) and 3-character ones split between acronyms (${V.shortMix.c3Acronym}) and names with digits or a hyphen (${V.shortMix.c3Mixed}), so part of the short-end premium is word type, not length.`,
        },

        { type: "h2", id: "how-the-data-was-built", text: "How the 2026 reported-sales table was built" },
        {
          type: "p",
          text: `The frame is the ${V.reports - 1} biweekly reports in ${cite("DNJournal's 2026 sales archive", "dnjArchive")} plus ${cite("the latest report", "dnjLatest")}, ${V.reports} in all, covering sales periods from ${fmtDate(V.periodFrom)} to ${fmtDate(V.periodTo)}. Each chart and table row gave one sale (foreign-currency sales at DNJournal's own USD conversion), and sales named with a price in the report text were added. Text amounts written as "$N million" were skipped (the tables carry the largest sales), and ${V.textAmountsDropped} text amounts at or above a report's 20th-highest charted price were dropped as likely references to older sales or totals, which can also drop a real sale mentioned only in text. Of ${n(V.rowsParsed)} rows, ${V.duplicatesDropped} repeats of a name at the same price were dropped, leaving ${n(V.n)} sales (${n(V.fromTables)} from tables, ${n(V.fromNarrative)} from text).`,
        },
        {
          type: "p",
          text: `${cite("DNJournal's verification page", "dnjVerification")}, undated and carrying a ${V.verificationCopyright.year} copyright line, says most sales come from venues that handle escrow and that two-party sales need proof of payment unless the parties are well known to DNJournal, but also that many sales stay private. The cheapest reported sale was ${usd(V.min)} and the tenth percentile ${usd(V.p10)}, so sales under ${usd(floor.sedoAtomFrom)} are largely missing; that selection bias (only reported sales above a venue floor) is the main limit on every number here. A spot check of ${V.parserCheck.sample} text-parsed sales found ${V.parserCheck.errorsFixed} mispairings, both fixed by rule changes; the fixed rules were not re-sampled.`,
        },

        {
          type: "p",
          text: `Venue and channel are not split: auction, investor-to-investor and end-user sales are pooled, and the Other ccTLD (${n(V.byExtension["other ccTLD"].n)} sales) and Other gTLD (${n(V.byExtension["other gTLD"].n)}) rows pool many extensions, so their quartiles are not any single extension's own (${dnj("DNJournal 2026 reports")}).`,
        },

        { type: "h2", id: "what-would-change-this-answer", text: "What would change this answer" },
        {
          type: "list",
          items: [
            `**A free source of sub-${usd(floor.sedoAtomFrom)} sales.** NameBio is Not verified here (blocked to a plain request); a readable record of smaller sales would lower the floor these tables start from.`,
            `**A different period.** The .ai median of ${usd(ai.median)} reflects ${n(ai.n)} sales in ${fmtDate(V.periodFrom)} to ${fmtDate(V.periodTo)} (${dnj("DNJournal")}); a year with fewer large .ai deals would move it.`,
            `**A name with a buyer already in mind.** A company that needs one exact name can pay above any group's upper quartile, which is why the quartiles are a rule of thumb, not a ceiling.`,
            `**A paid report with wider sales data.** Sedo says its ${usd(fee.value)} appraisal draws on "the world's largest database of domain sales" (${cite("Sedo", "sedoAppraisal")}); a report citing closer comparable sales outranks a group median for that name.`,
          ],
        },

        { type: "h2", id: "questions", text: "Questions people ask" },
        {
          type: "faq",
          items: [
            {
              question: "Is an automated appraisal the same as a market price?",
              answer: `No. GoDaddy says its appraisal cannot guarantee what a particular buyer will pay and caps at ${usd(cap.value)} (${cite("GoDaddy", "godaddyGoValue")}). A reported-sales group gives completed prices instead, but only for names that sold at roughly ${usd(floor.sedoAtomFrom)} or more and were reported.`,
            },
            {
              question: "Is a paid appraisal worth it, or are free tools enough?",
              answer: `By this post's rule of thumb, pay when the ${cite("Sedo", "sedoAppraisal")} fee of ${usd(fee.value)} is ${pct(V.feeSharePct)} or less of the price at stake, which starts at ${usd(feeBreakEven(fee.value, V.feeSharePct))}, and the name's group is ${thinWide}, as one-word .com names are. Two-word .com names, at about ${spreadRatio(two)} times, gain less from a name-specific report.`,
            },
            {
              question: "Is a shorter domain always worth more than a longer one?",
              answer: `Mostly at the short end. The .com median was ${usd(L["3"].median)} at 3 characters and ${usd(L["4"].median)} at 4, then ${usd(L["7-8"].median)} at 7-8, ${usd(L["11-14"].median)} at 11-14 and ${usd(L["15+"].median)} at 15 or more (${dnj("DNJournal's 2026 reports")}); most 4-character names are acronyms, so word type explains part of it.`,
            },
            {
              question: "Why are there no reported sales like my name, and what does that mean?",
              answer: `Reported sales mostly start at ${usd(floor.sedoAtomFrom)} (about ${usd(floor.nameshiftFrom)} at one venue, Nameshift): ${share2k}% of the ${n(V.n)} sales were ${usd(floor.sedoAtomFrom)} or more (${dnj("DNJournal")}). So the quartiles fit only names that have drawn offers near that level or resemble names in the reports; otherwise the price is probably below about ${usd(floor.sedoAtomFrom)}, unless a broker or paid report shows otherwise.`,
            },
          ],
        },
      ],
    };
  },
};
