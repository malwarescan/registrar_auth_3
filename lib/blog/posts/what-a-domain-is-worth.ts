import { FACTS, cite, fmtDate, pct, usd } from "../facts";
import { netPayout } from "../sell";
import { buyerCost } from "../brokers";
import { TYPE_LABELS, feeBreakEven, lengthLabel, payoutRoutes, spreadRatio, valuationDataset, wideGroups } from "../valuation";
import type { BlogPost } from "../types";

const V = FACTS.valuation;
const SLUG = "what-a-domain-is-worth-2026-reported-sales";
const n = (x: number) => x.toLocaleString("en-US");
const range = (s: { p25: number; p75: number }) => `${usd(s.p25)} to ${usd(s.p75)}`;

export const whatADomainIsWorthPost: BlogPost = {
  slug: SLUG,
  title: "What is a domain worth: median prices from 5,358 reported 2026 sales by length, extension, word type and venue",
  description:
    "Medians and quartiles from 5,358 domain sales DNJournal reported between 22 December 2025 and 29 November 2026, by extension, .com length, word type, venue and quarter, with an appraisal-tool comparison, how to price-check a name against them, when an automated or paid appraisal helps, and the walk-away prices for buyers and sellers.",
  seoTitle: "What Is a Domain Worth? 2026 Sale Medians",
  metaDescription:
    "The median .com sold for $4,888 in 5,358 sales reported in 2026, the median one-word .com for $110,000. Quartiles by extension, length, word type, venue.",
  archetype: "explainer_guide",
  primaryChannel: "seo_aeo",
  datePublished: "2026-12-05",
  status: "approved",
  approval: { by: "site owner (in chat: \"approve everything\")", date: "2026-12-05" },
  // The rule and numbers here come from DNJournal's reports; NameSilo's question pages only restate general cautions, so they stay plain text.
  linkOwner: false,
  critic: { date: "2026-12-05", passes: 21, result: "clean on confirming pass 21 (2026-12-05); passes 1-20 found items, all fixed; scope narrowed after pass 12" },
  evidence: {
    trigger:
      "On namesilo.com the value/appraisal query cluster (worth, value, appraisal, \"how much is a domain\") had 452 queries and 17,702 impressions at a weighted position of 14.5 in 90 days (GSC, 2026-09-06 to 2026-12-04), and the answers searchers get point to appraisal tools without giving any reported comparable sales.",
    numbers: [
      { label: "GSC: value/appraisal cluster on namesilo.com", value: "17,702 impressions, 452 queries, weighted position 14.5", source: "citations/tld_hubs/analysis/next-topics-2026-12-05/candidates.md (NM1)", date: "2026-12-05" },
      { label: "Reported sales in the dataset", value: "5,358", source: "citations/tld_hubs/analysis/datasets-2026-12-05/domain-value-reported-sales/aggregates.json", date: "2026-12-05" },
    ],
    rejectedAlternatives: [
      { option: "Use NameBio's sales database", why: "namebio.com answered a plain request with a 403 challenge on 5 December 2026; it was not bypassed, so its figures are not used." },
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
    const VV = V.byVenue;
    const VC = V.venueCoverage;
    const VQ = V.byQuarter;
    const VCQ = V.comByQuarter;
    const VENUE_ORDER = (Object.keys(VV) as (keyof typeof VV)[]).sort((a, b) => VV[b].n - VV[a].n);
    const QUARTERS = [["q1", "January to March"], ["q2", "April to June"], ["q3", "July to September"], ["q4", "October to December"]] as const;
    const comDrop = Math.round((1 - VCQ.q4.median / VCQ.q1.median) * 100);
    const saw = V.sawWrittenAppraisalFee;
    const share2k = Math.round(V.share2000PlusPct);
    const twoVsBrand = Math.round((two.median / brand.median - 1) * 100);
    const routes = payoutRoutes();
    const lo = routes[0].pct;
    const hi = routes[routes.length - 1].pct;
    const S = FACTS.sell;
    const trig = V.appraisalTrigger;
    const wide = wideGroups();
    const wideList = wide.map((g) => (g.label === ".ai" ? `.ai other than one-word (all .ai ${g.ratio} times)` : `${g.label} (${g.n < trig.thinN ? `${g.n} sales` : `${g.ratio} times`})`)).join(", ");
    const thinWide = `thin (under ${trig.thinN} sales) or wide (upper quartile ${trig.wideRatio} or more times the lower)`;
    const dl = `Download this table: [JSON](/data/${SLUG}.json) · [CSV](/data/${SLUG}.csv) (all segments, CC BY 4.0).`;
    const dnj = (label: string) => cite(label, "dnjArchive");
    // Buyer-broker cost on a mid-size deal, cheapest first, from the same formulas as the broker-fees post.
    const BROKER_PRICE = FACTS.brokers.examplePrices.value[1];
    const BROKER_NAMES: Record<keyof typeof buyerCost, string> = { dynadot: "Dynadot", atom: "Atom", saw: "Saw.com", brannans: "Brannans", sedo: "Sedo", mediaOptions: "MediaOptions" };
    const brokerCostsAt = (p: number) =>
      (Object.keys(buyerCost) as (keyof typeof buyerCost)[])
        .map((k) => ({ name: BROKER_NAMES[k], v: buyerCost[k](p) }))
        .sort((a, b) => a.v - b.v || a.name.localeCompare(b.name))
        .map((r) => `${r.name} ${usd(r.v)}`)
        .join(", ");

    return {
      sources: ["dnjArchive", "dnjLatest", "dnjYtd", "dnjVerification", "sedoAppraisal", "godaddyGoValue", "nsAppraisalTools", "nsComparableSales", "nsAppraisalScam", "nsBrokerBlog", "atomCommission", "dynadotMarket", "dynadotPayLink", "sedoMls", "afternicSell", "sawFeeSchedule", "sawAppraisals", "estibotSite", "dnjLatest16"],
      blocks: [
        {
          type: "p",
          text: `A domain is worth about what comparable names have sold for: in ${n(V.n)} sales ${dnj("DNJournal reported in 2026")}, the median .com sold for ${usd(com.median)} (middle half ${range(com)}) and the median one-word .com for ${usd(one.median)}. Names that never draw an offer near ${usd(floor.sedoAtomFrom)} usually sell for less, so price yours against its group's quartiles below.`,
        },
        {
          type: "p",
          text: `The rule: unless you need that exact name or its group is thin or wide, a buyer pays no more than the group's upper quartile and a seller counters offers below the lower quartile. Reported sales are a high-end sample: ${share2k}% were ${usd(floor.sedoAtomFrom)} or more.`,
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
              `Whether a broker or a paid report shows comparable sales the reports miss. Only ${V.suppressed.com12} sales of 1-2 character .com names and ${V.suppressed.comNumeric} of numeric .com names were reported, too few to price; use a paid appraisal if ${usd(feeBreakEven(fee.value, V.feeSharePct))} or more is at stake, otherwise treat any figure as a soft reference.`,
            ],
            [
              `A name in a wide or thin group (by extension, word type or length), such as a one-word or 3-character .com (full list in step 5), with ${usd(feeBreakEven(fee.value, V.feeSharePct))} or more at stake`,
              `Skip the quartile limits and get a paid appraisal before naming or accepting a price. Sedo, which sells the report, is also a marketplace. Cost: ${usd(fee.value)} at Sedo, ${pct(V.feeSharePct)} or less of the price once ${usd(feeBreakEven(fee.value, V.feeSharePct))} or more is at stake; Saw.com, also a broker and marketplace, sells a written single-domain appraisal for ${usd(saw.value)}, ${pct(V.feeSharePct)} or less once ${usd(feeBreakEven(saw.value, V.feeSharePct))} or more is at stake.`,
              `The middle half of one-word .com sales ran from ${range(one)} (${n(one.n)} sales), and of 3-character .com sales from ${range(L["3"])} (${n(L["3"].n)}) (${dnj("DNJournal")}); Sedo's ${usd(fee.value)} report lists comparable names and prices (${cite("Sedo", "sedoAppraisal")}); Saw.com's ${usd(saw.value)} written appraisal is on its ${cite("fee schedule", "sawFeeSchedule")}, checked ${fmtDate(FACTS.sources.sawFeeSchedule.checked)}.`,
              "Whether an obvious end-user company already uses the word; that buyer can pay above the group's range.",
            ],
            [
              "You are buying and the ask is above the group's upper quartile",
              `Use the buyer rule in step 6: counter at or below the upper quartile. Cap: two- or three-word .com upper quartile ${usd(two.p75)}; brandable .com ${usd(brand.p75)}. If your group is thin or wide (incl. the wide-list .com groups), see step 5.`,
              `Three in four reported sales in those groups closed at or below those prices (${dnj("DNJournal 2026 reports")}, ${n(two.n)} and ${n(brand.n)} sales). If the name has no for-sale listing and a buyer broker negotiates for you, the broker adds this on a ${usd(BROKER_PRICE)} deal: ${brokerCostsAt(BROKER_PRICE)} ([domain broker fees compared](/blog/domain-broker-fees-buyer-and-seller)).`,
              "That the name really belongs in the group (step 1).",
            ],
            [
              "You are selling and have an offer",
              `Use the seller rule in step 6: counter below the lower quartile, accept inside the middle half. If your group is thin or wide (incl. the wide-list .com groups), see step 5. Cost of a sale: ${pct(lo)} to ${pct(hi)} commission on a marketplace listing (a pay link to a buyer you found is lower, ${pct(S.dynadotPayLinkPct.value)} at Dynadot), so a ${usd(com.median)} sale leaves ${usd(netPayout(com.median, hi))} to ${usd(netPayout(com.median, lo))} before minimum commissions, escrow and payout fees.`,
              `The all-.com middle half, for orientation only (use the name's word-type group), was ${range(com)} (${dnj("DNJournal")}). Commissions: ${cite("Afternic", "afternicSell")} Basic ${pct(S.afternicBasicNsPct.value)} with GoDaddy Aftermarket nameservers and ${pct(S.afternicBasicPct.value)} without (Boost ${pct(S.afternicBoostNsPct.value)} or ${pct(S.afternicBoostPct.value)}), ${cite("Sedo", "sedoMls")} ${pct(S.sedoStandardPct.value)} (${pct(S.sedoMlsPct.value)} for SedoMLS Platinum and Premium), ${cite("Dynadot", "dynadotMarket")} ${pct(S.dynadotListingPct.value)}, ${cite("Saw.com", "sawFeeSchedule")} self brokerage ${pct(S.sawMarketplacePct.value)} (${usd(S.sawMarketplacePct.minCommission)} minimum), ${cite("Atom", "atomCommission")} Standard ${pct(S.atomStandardPct.value)} and NameSilo Marketplace ${pct(S.namesiloCommissionPct.value)} (${cite("NameSilo's blog", "nsBrokerBlog")}). Dynadot's Pay Link is ${pct(S.dynadotPayLinkPct.value)} (${cite("Dynadot Pay Link", "dynadotPayLink")}).`,
              "Which venue the sale closes through and which listing level applies; the commission comes out of the price.",
            ],
            [
              "An automated appraisal gives you a figure",
              `Treat it as one reference beside the group's quartiles, not as a price. Cost of the cross-check: nothing, since the quartiles above are free to read.`,
              `GoDaddy says its appraisal "cannot guarantee what a particular buyer will pay" (${cite("GoDaddy", "godaddyGoValue")}). Tools differ because their models differ: ${cite("Saw.com's free estimate", "sawAppraisals")} (up to ${V.sawFreeAppraisal.perDay} a day, ${cite("fee schedule", "sawFeeSchedule")}) comes from ${V.sawAppraisalMethod.value}, while GoDaddy's rebuilt model draws on a wide range of training data and shows no comparable sales yet. Written reports cost ${usd(fee.value)} at Sedo and ${usd(saw.value)} at Saw.com.`,
              "Whether the figure is inside the group's middle half.",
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
            `**Which side you are on.** A buyer caps the price at the upper quartile and a seller counters offers below the lower quartile; step 6 gives each rule with its exceptions. A seller also works out the net after a ${pct(lo)} to ${pct(hi)} commission.`,
          ],
        },

        { type: "h2", id: "walkthrough", text: "Step by step: price-check a name before you buy or sell" },
        {
          type: "list",
          ordered: true,
          items: [
            `**Place the name in its group (free).** Note the extension, the characters before it and the word type: one dictionary word, two or three words ("two-word" below), acronym, brandable, mixed (digits, hyphen or IDN) or numeric. Word type follows the classifier rules in the JSON data file's method field, which check words against the ${n(V.wordListTop)} most frequent English words in a subtitle frequency list. For .com use the word-type group, for .ai the word-type rows in the data file, and for other extensions the extension row; if your group is thin or wide (incl. the wide-list .com groups), see step 5.`,
            `**Read the group's quartiles in the tables below (free).** The lower quartile, median and upper quartile come from ${dnj("DNJournal's 2026 reports")}; groups under ${V.minSegment} sales are left out (this post's rule of thumb). DNJournal calls its column a sample. NameSilo, which runs a marketplace, says on ${cite("its question page on comparable sales", "nsComparableSales")} that comparable sales give context rather than a guaranteed price, especially when the sample is small.`,
            `**Check that the name belongs in the reported market (free).** ${share2k}% of reported sales were ${usd(floor.sedoAtomFrom)} or more, so the quartiles fit only if the name has drawn offers near ${usd(floor.sedoAtomFrom)}, or a similar name appears in ${cite("DNJournal's archived reports", "dnjArchive")} (you would read the ${V.reports} reports for this period yourself). If neither, the realistic price is probably below about ${usd(floor.sedoAtomFrom)}, unless a broker or a paid report shows comparable sales the reports miss. The exception is 1-2 character and numeric .com names (${V.suppressed.com12} and ${V.suppressed.comNumeric} sales): too few to price here; use a paid appraisal if ${usd(feeBreakEven(fee.value, V.feeSharePct))} or more is at stake, otherwise treat any figure as a soft reference.`,
            `**Run an automated appraisal as a cross-check (minutes).** GoDaddy says its appraisal "cannot guarantee what a particular buyer will pay" (${cite("GoDaddy", "godaddyGoValue")}), and NameSilo, which runs a marketplace, says on ${cite("its question page on appraisal tools", "nsAppraisalTools")} that automated figures are estimates based on a model and available data.`,
            `**Pay for an appraisal only when the fee is ${pct(V.feeSharePct)} or less of the price at stake (${usd(fee.value)} at Sedo, ${fee.days} business days).** By this post's rule of thumb that means a price of ${usd(feeBreakEven(fee.value, V.feeSharePct))} or more and a group that is ${thinWide}. In the tables below and the data file (where the .ai word-type rows are) that means ${wideList}. A .com name counts as wide if either its word-type or its length group is on this list; one-word .ai (${n(V.aiByType["dictionary-1"].n)} sales, ${range(V.aiByType["dictionary-1"])}) is narrow enough to use its quartiles. With less at stake in one of these groups, skip the appraisal and treat the group median only as a soft reference. Two-word (${spreadRatio(two)} times) and brandable (${spreadRatio(brand)} times) .com names do not qualify. ${cite("Sedo", "sedoAppraisal")} says its report includes comparable names and their prices. A second paid option is Saw.com's written single-domain appraisal at ${usd(saw.value)} (${cite("Saw.com fee schedule", "sawFeeSchedule")}); by the same ${pct(V.feeSharePct)} rule it fits from ${usd(feeBreakEven(saw.value, V.feeSharePct))}.`,
            `**Set the walk-away number before you negotiate (free).** Buyer rule: pay no more than the group's upper quartile; go higher only if you need this exact name, and if the name failed step 3, anchor below about ${usd(floor.sedoAtomFrom)}. Seller rule: counter an offer below the lower quartile, accept one inside the middle half (or counter once toward the median), and above the upper quartile check the buyer and close (or counter higher if an obvious end user exists); if the name failed step 3, an offer below the lower quartile may be the market price. For both, if your group is thin or wide (incl. the wide-list .com groups), see step 5. Net after commission, before other fees, is the offer times (1 minus the commission rate): ${usd(netPayout(two.p25, hi))} to ${usd(netPayout(two.p25, lo))} from a ${usd(two.p25)} two-word .com sale at ${pct(hi)} to ${pct(lo)}.`,
          ],
        },

        { type: "h2", id: "walk-away-prices", text: "Quartiles for .com names by word type" },
        {
          type: "p",
          text: `A quarter of reported sales in each group closed below the lower quartile and a quarter above the upper quartile, which is why step 6 uses them as rule-of-thumb limits (${dnj("DNJournal 2026 reports")}, ${n(com.n)} .com sales). ${dl}`,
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
          text: `The premium that does show up is for a single word and for short names: one-word .com names had a median about ${Math.round(one.median / two.median)} times the two-word median. The .ai median is high partly because ${Math.round((V.aiByType["dictionary-1"].n / ai.n) * 100)}% of .ai sales were one-word names against ${Math.round((one.n / com.n) * 1000) / 10}% of .com sales (${dnj("DNJournal 2026 reports")}).`,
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
          text: `Length matters most at the short end: the .com median dropped from ${usd(L["3"].median)} at 3 characters to ${usd(L["4"].median)} at 4 and ${usd(L["5-6"].median)} at 5-6, changed little from ${usd(L["7-8"].median)} at 7-8 to ${usd(L["11-14"].median)} at 11-14, and fell to ${usd(L["15+"].median)} at 15 or more, ${Math.round((1 - L["15+"].median / L["7-8"].median) * 100)}% below 7-8 (${dnj("DNJournal 2026 reports")}). 4-character .com names are mostly acronyms (${V.shortMix.c4Acronym} of ${V.shortMix.c4Total}) and 3-character ones are mostly acronyms (${V.shortMix.c3Acronym} of ${L["3"].n}) and names with digits or a hyphen (${V.shortMix.c3Mixed}), so part of the short-end premium is word type, not length.`,
        },

        { type: "h2", id: "by-venue", text: "Reported sales by venue" },
        {
          type: "p",
          text: `Where a sale was reported says more about what each venue reports than about what it adds to a price. In ${dnj("DNJournal's 2026 reports")}, Nameshift's median was ${usd(VV.Nameshift.median)} and Spaceship's ${usd(VV.Spaceship.median)}, but ${VV.Spaceship.topExtSharePct}% of Spaceship's reported sales were .ai names and ${VV.Nameshift.topExtSharePct}% of Nameshift's were .nl, whose tables go down to about ${usd(floor.nameshiftFrom)}. Sedo, with ${n(VV.Sedo.n)} of the ${n(VC.withVenue)} sales that name a venue, had a median of ${usd(VV.Sedo.median)}.`,
        },
        {
          type: "table",
          caption: `Reported sales by venue, ${fmtDate(V.periodFrom)} to ${fmtDate(V.periodTo)} (${dnj("DNJournal")}). Venue is the chart's "Where Sold" cell or the "Additional <venue> Sales" table heading; ${n(VC.notStated)} sales (mostly ones named only in report text) carry no venue, ${n(VC.otherVenues)} went through other brokers or marketplaces and ${VC.privateSales} were private sales.`,
          columns: ["Venue", "Sales", "Middle half", "Median", "Main extension"],
          rows: VENUE_ORDER.map((k) => {
            const x = VV[k];
            return [k, n(x.n), range(x), usd(x.median), `${x.topExt.startsWith("other") ? x.topExt : `.${x.topExt}`} (${x.topExtSharePct}%)`];
          }),
        },
        {
          type: "p",
          text: `So compare a name with sales of the same extension and type, whatever the venue: the .com share of reported sales was ${VV.Atom.comSharePct}% at Atom and NameJet or DropCatch, ${VV.Sedo.comSharePct}% at Sedo and ${VV.Spaceship.comSharePct}% at Spaceship (${dnj("DNJournal 2026 reports")}).`,
        },

        { type: "h2", id: "by-quarter", text: "Reported prices by quarter of 2026" },
        {
          type: "table",
          caption: `Reported sales by the quarter of the report date (${dnj("DNJournal")}). The first reports cover sales from ${fmtDate(V.periodFrom)}; the last covers the two weeks to ${fmtDate(V.periodTo)}. A re-read of ${cite("DNJournal's current report page", "dnjLatest16")} on ${fmtDate(FACTS.sources.dnjLatest16.checked)} still showed that report.`,
          columns: ["Reports dated", "Sales", "Median, all", ".com sales", "Median, .com"],
          rows: QUARTERS.map(([k, label]) => [label, n(VQ[k].n), usd(VQ[k].median), n(VCQ[k].n), usd(VCQ[k].median)]),
        },
        {
          type: "p",
          text: `The .com median fell ${comDrop}% from ${usd(VCQ.q1.median)} in reports dated January to March to ${usd(VCQ.q4.median)} in October to December, while the number of reported .com sales rose from ${n(VCQ.q1.n)} to ${n(VCQ.q4.n)} (${dnj("DNJournal 2026 reports")}). More smaller sales in the reports pulls the median down, so read it as a change in what got reported, not proof that every name lost value; for pricing, the full-year group quartiles above are the steadier reference.`,
        },

        { type: "h2", id: "appraisal-tools", text: "Appraisal tools compared: price, limit and method" },
        {
          type: "p",
          text: `Free automated estimates and paid written reports answer different questions. ${cite("Sedo", "sedoAppraisal")} charges ${usd(fee.value)} for a report that lists comparable domain names and their selling prices; Saw.com's free estimate allows up to ${V.sawFreeAppraisal.perDay} a day from its own model (${cite("Saw.com appraisal page", "sawAppraisals")}); ${cite("GoDaddy", "godaddyGoValue")} shows values up to ${usd(V.goValueCap.value)}+. Use any of them as one reference beside the group quartiles.`,
        },
        {
          type: "table",
          caption: `Rows in alphabetical order. Each cell is from the tool's own page, listed under Sources with the date checked; Saw.com's rows are from its site source (commit 67e3e18, ${fmtDate(FACTS.sources.sawAppraisals.checked)}). A blank cell means no source we could read states it.`,
          columns: ["Tool", "Price", "Limit or turnaround", "Method, as the tool describes it", "What the result includes"],
          rows: [
            ["EstiBot", `Free (${cite("EstiBot", "estibotSite")})`, "Guest users verify with Google or Apple first", "", "A domain appraisal"],
            ["GoDaddy appraisal", "", `Values up to ${usd(V.goValueCap.value)}+`, `Automated model rebuilt from ${V.goValueCap.rebuilt}, drawing on a wide range of training data (${cite("GoDaddy", "godaddyGoValue")})`, "A dollar value"],
            ["Saw.com, automated", "Free", `Up to ${V.sawFreeAppraisal.perDay} a day (${cite("fee schedule", "sawFeeSchedule")})`, `Own model: ${V.sawAppraisalMethod.value.replace(/^its own valuation model: /, "")}; some results come from Estibot`, `A US-dollar estimate with the reasons behind it; values under ${usd(V.sawAppraisalDisplay.under)} shown as "<${usd(V.sawAppraisalDisplay.under)}" (${cite("Saw.com appraisal page", "sawAppraisals")})`],
            ["Saw.com, written", usd(saw.value), "", "", `A written single-domain appraisal (${cite("fee schedule", "sawFeeSchedule")})`],
            ["Sedo", usd(fee.value), `Sent by email within ${fee.days} business days`, `Professional appraisal with market indicators (${cite("Sedo", "sedoAppraisal")})`, "Comparable domain names and the prices they sold for"],
          ],
        },

        { type: "h2", id: "how-the-data-was-built", text: "How the 2026 reported-sales table was built" },
        {
          type: "p",
          text: `The frame is the ${V.reports - 1} biweekly reports in ${cite("DNJournal's 2026 sales archive", "dnjArchive")} plus ${cite("the latest report", "dnjLatest")}, ${V.reports} in all, covering sales periods from ${fmtDate(V.periodFrom)} to ${fmtDate(V.periodTo)}. Each chart and table row gave one sale (foreign-currency sales at DNJournal's own USD conversion), and sales named with a price in the report text were added. Text amounts written as "$N million" were skipped (the tables carry the largest sales), and ${V.textAmountsDropped} text amounts at or above a report's 20th-highest charted price were dropped as likely references to older sales or totals, which can also drop a real sale mentioned only in text. Of ${n(V.rowsParsed)} rows, ${V.duplicatesDropped} repeats of a name at the same price were dropped, leaving ${n(V.n)} sales (${n(V.fromTables)} from tables, ${n(V.fromNarrative)} from text).`,
        },
        {
          type: "p",
          text: `${cite("DNJournal's verification page", "dnjVerification")}, undated and carrying a ${V.verificationCopyright.year} copyright line, says most sales come from venues that handle escrow and that two-party sales need proof of payment unless the parties are well known to DNJournal, but also that many sales stay private. The cheapest reported sale was ${usd(V.min)} and the tenth percentile ${usd(V.p10)}, so sales under ${usd(floor.sedoAtomFrom)} are largely missing; that selection bias (only reported sales above a venue floor) is the main limit on every number here. A spot check of ${V.parserCheck.sample} text-parsed sales found ${V.parserCheck.errorsFixed} mispairings, both fixed by rule changes; the fixed rules were not re-sampled. One of the ${V.suppressed.com12} sales counted as 1-2 character .com names, ae.co.com, is a co.com subdomain the parser filed as .com; it stays in the .com totals.`,
        },

        {
          type: "p",
          text: `Venue and channel are not split: auction, investor-to-investor and end-user sales are pooled, and the Other ccTLD (${n(V.byExtension["other ccTLD"].n)} sales) and Other gTLD (${n(V.byExtension["other gTLD"].n)}) rows pool many extensions, so their quartiles are not any single extension's own (${dnj("DNJournal 2026 reports")}).`,
        },

        { type: "h2", id: "what-would-change-this-answer", text: "What would change this answer" },
        {
          type: "list",
          items: [
            `**A free source of sub-${usd(floor.sedoAtomFrom)} sales.** A readable record of smaller sales would lower the floor these tables start from.`,
            `**A different period.** The .ai median of ${usd(ai.median)} reflects ${n(ai.n)} sales in ${fmtDate(V.periodFrom)} to ${fmtDate(V.periodTo)} (${dnj("DNJournal")}); a year with fewer large .ai deals would move it.`,
            `**A name with a buyer already in mind.** A company that needs one exact name can pay above any group's upper quartile, which is why the quartiles are a rule of thumb, not a ceiling.`,
            `**A paid report with wider sales data.** Sedo says its ${usd(fee.value)} appraisal draws on "the world's largest database for comparable domain sales" (${cite("Sedo", "sedoAppraisal")}); a report citing closer comparable sales outranks a group median for that name.`,
          ],
        },

        { type: "h2", id: "questions", text: "Questions people ask" },
        {
          type: "faq",
          items: [
            {
              question: "Is an automated appraisal the same as a market price?",
              answer: `No. GoDaddy says its appraisal cannot guarantee what a particular buyer will pay (${cite("GoDaddy", "godaddyGoValue")}). A group of reported sales gives completed prices instead, but only for names that sold at roughly ${usd(floor.sedoAtomFrom)} or more and were reported.`,
            },
            {
              question: "Is a paid appraisal worth it, or are free tools enough?",
              answer: `By this post's rule, pay when the ${cite("Sedo", "sedoAppraisal")} fee of ${usd(fee.value)} is ${pct(V.feeSharePct)} or less of the price at stake, which starts at ${usd(feeBreakEven(fee.value, V.feeSharePct))} (${usd(feeBreakEven(saw.value, V.feeSharePct))} for Saw.com's ${usd(saw.value)} written appraisal), and the name's group is ${thinWide}, as one-word .com names are. Two-word .com names (${spreadRatio(two)} times) are under the ${trig.wideRatio}x trigger.`,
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
