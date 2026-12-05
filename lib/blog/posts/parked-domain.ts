import { escrowFee } from "../escrow";
import { FACTS, cite, fmtDate, pct, usd } from "../facts";
import { adsensePublisherShare } from "../premium";
import { netPayout } from "../sell";
import type { BlogPost } from "../types";

const K = FACTS.parking;
const E = FACTS.escrow;
const S = FACTS.sell;
const I = FACTS.icann;
const N = FACTS.namesilo;
const B = FACTS.backorder;
const first = E.tiers[0];

export const parkedDomainPost: BlogPost = {
  slug: "parked-domain-meaning-for-sale-parking-revenue",
  title: "A parked domain: what it means when you see one, whether it's for sale, and what parking earns its owner",
  description:
    "What a parked page is, how to check whether a domain is parked and whether it is for sale, why networks block sites categorized as parked, and NameSilo's parking terms and what Sedo publishes (Sedo's share and Bodis' terms Not verified), with what an AdSense publisher keeps per $100 of ad spend.",
  archetype: "explainer_guide",
  primaryChannel: "seo_aeo",
  datePublished: "2026-12-04",
  status: "approved",
  // namesilo.com's parking page is the primary source for NameSilo's parking terms, the post's owner-side rule.
  linkOwner: true,
  approval: { by: "site owner (in chat: \"ok continue\" / \"work autonomously\")", date: "2026-12-04" },
  critic: { date: "2026-12-04", passes: 10, result: "clean on pass 10 (passes 1-9: 16, 9, 4, 2, 2, 3, 2, 2 and 1 findings across both posts, all fixed)" },
  evidence: {
    trigger:
      "Searchers ask what domain parking is, what a parked page means, how to check whether a domain is parked, why a site is blocked as 'categorized as parked', and how parking makes money; no page puts the buyer's route and the owner's revenue terms side by side with sources.",
    numbers: [
      { label: "Illustrative advertiser spend for the revenue split", value: "$100", source: "Illustrative input; shares from Google's AdSense revenue share page (data/blog-facts.json parking.adsenseContentSharePct)", date: "2026-12-04" },
    ],
    rejectedAlternatives: [
      { option: "Estimate parking income per visitor or per domain", why: "No official page we could read publishes earnings per click or per visit; an estimate would be invented." },
      { option: "Compare revenue shares of NameSilo, Sedo and Bodis as percentages", why: "Sedo's parking terms page returned HTTP 503 and Bodis didn't respond on 4 December 2026, so only NameSilo's share is on a page we could read; the others stay Not verified." },
      { option: "Say a parked page always means the domain is for sale", why: "Palo Alto Networks' Parked category covers both ad-only pages and for-sale pages; a page without a price or offer form doesn't show an intent to sell." },
    ],
    artifacts: ["data/blog-facts.json", "citations/tld_hubs/analysis/namemog-blog-2026-12-04/manifest.jsonl", "citations/tld_hubs/analysis/namemog-blog-2026-12-04/failed.jsonl"],
  },
  build: () => {
    const spend = K.exampleAdSpend.value;
    const share = K.adsenseContentSharePct;
    const sizes = S.saleSizes.value;
    const checked = fmtDate(FACTS.sources.nsParking.checked);
    return {
      sources: [
        "googleParkedSite", "paloAltoCategories", "cloudflareCategories", "icannLookup", "icannErrp", "nsParking", "sedoParking", "sedoParkingAdvantages",
        "sedoParkHow", "sedoParked", "sedoMls", "sedoParkingTerms", "bodis", "adsenseRevShare", "adsensePolicies", "escrowFees", "nsBlogBackorders", "dropcatch", "ddBackorder", "icannRenewalFaq", "nsParkedBlog",
      ],
      blocks: [
        {
          type: "p",
          text: `A parked domain is a registered name that shows ads, related links or a for-sale notice instead of a website; ${cite("Google", "googleParkedSite")} defines it as "a web address that was purchased but not thoroughly developed". For a buyer, parked means taken: a price or an offer form on the page means the owner is open to selling, while the ${I.redemptionDays.value}-day redemptionPeriod or a pendingDelete status in ${cite("ICANN Lookup", "icannLookup")} means the name is being deleted and a backorder may catch it; at expiry a registrar may instead offer a 1 to 45-day grace period in which it may auction the name. For the owner, ${cite("NameSilo's parking", "nsParking")} charges no fee and takes no share, with ads on the owner's own AdSense account, which passes publishers about ${pct(share.googleAdsBuyersPct)} of what advertisers spend through Google Ads, but AdSense bars ads on "any non-content-based page"; ${cite("Sedo's", "sedoParkingAdvantages")} parking is free and no Sedo page we could read states its share.`,
        },

        { type: "h2", id: "answer-by-situation", text: "Answer by situation" },
        {
          type: "table",
          caption: `Pick the first row that matches what you see. Terms are from each official page as checked on ${checked}.`,
          columns: ["Your situation", "What to do", "Why (sourced)", "Check first"],
          rows: [
            [
              "The parked page shows a price or a Buy Now button",
              `Buy through that listing's checkout, or through escrow for a private deal. Cost: the asking price plus any buyer-side marketplace fee (Sedo's is Not verified); Escrow.com charges ${pct(first.ratePct)} with a ${usd(first.minFee, true)} minimum on deals up to ${usd(first.upTo)}, split as agreed.`,
              `On Sedo, a Buy Now sale of a domain parked with Sedo carries a ${pct(S.sedoParkedBuyNowPct.value)} seller commission, against ${pct(S.sedoStandardPct.value)} for a SedoMLS Platinum or Premium listing sold outside the partner network, per Sedo's FAQ heading (${cite("Sedo FAQ", "sedoParked")}, ${cite("Sedo commission FAQ", "sedoMls")}). Escrow fees from ${cite("Escrow.com", "escrowFees")}.`,
              "That the checkout is on the marketplace's own site, not a link to an unknown payment page.",
            ],
            [
              "The parked page has an offer form but no price",
              "Send an offer with your walk-away price already decided. Cost: free to send; the price is whatever you agree.",
              `NameSilo's parked pages can include "a form to collect offers" (${cite("NameSilo parking", "nsParking")}).`,
              "The status codes in ICANN Lookup; redemptionPeriod or pendingDelete means the backorder row applies instead.",
            ],
            [
              "The page shows only ads or related links, with no sale notice",
              "Treat it as held but unlisted: contact the owner through the registrar's relay or a broker, as in [the taken-domain route post](/blog/domain-taken-which-route-to-take). Cost: free to send a message; a broker's fee is Not verified here.",
              `Palo Alto Networks' Parked category covers "${K.paloAltoParked.value}" (${cite("URL categories", "paloAltoCategories")}): ad pages and for-sale pages fall in the same category, so ads alone don't show an intent to sell.`,
              "Whether the same name is listed on a marketplace under another page.",
            ],
            [
              "ICANN Lookup shows a redemptionPeriod or pendingDelete status",
              `Place backorders at drop-catch services. Cost: NameSilo runs catch.club, and its blog states a ${N.catchClubFee.value} on a catch, without saying what the 20% is taken from on an uncontested catch (Not verified); with several backorders, a private auction of typically ${N.catchClubAuction.days} days where the highest bidder pays the bid plus registration plus 20% within a deadline of typically ${N.catchClubPaymentHours.value} hours after the auction closes, or forfeits the domain; placing the backorder requires prefunding the potential fee plus registration. DropCatch's and Dynadot's backorder prices are Not verified; Dynadot requires a ${usd(B.dynadotSpendingRequirement.value)} account balance or a ${usd(B.dynadotSpendingRequirement.value)}+ order in the last ${B.dynadotSpendingRequirement.days} days to place one.`,
              `During the ${I.redemptionDays.value}-day redemption grace period registries can't transfer the name (${cite("ICANN ERRP", "icannErrp")}); after ${I.pendingDeleteDays.value} days of pendingDelete it is released (${cite("ICANN renewal FAQ", "icannRenewalFaq")}). Backorder terms from ${cite("NameSilo's blog", "nsBlogBackorders")}, ${cite("DropCatch", "dropcatch")} and ${cite("Dynadot", "ddBackorder")}.`,
              "That the owner hasn't renewed and the registrar hasn't sold it at its own expired-name auction; either ends the backorder route.",
            ],
            [
              "A browser or firewall says the site is not available because it is categorized as parked",
              "The block comes from your network's web filter and its category list. Ask the network administrator, who sets which categories are blocked. Cost: none to check.",
              `Palo Alto Networks lists Parked with a recommended action of "${K.paloAltoParked.recommendedAction}" (${cite("URL categories", "paloAltoCategories")}); Cloudflare Gateway puts "Parked & For Sale Domains" under ${K.cloudflareParked.group}, defined as "${K.cloudflareParked.value}" (${cite("domain categories", "cloudflareCategories")}).`,
              "Which product showed the message; each vendor keeps its own category list.",
            ],
            [
              "You own the domain and want parking income",
              `Compare the revenue share in each program's terms before parking. Cost: no parking fees at NameSilo or Sedo. NameSilo takes no share of ad revenue, which runs through your own AdSense account; AdSense policy bars ads on non-content pages, so a page with only ads may earn nothing there. Sedo's share and Bodis' terms are Not verified.`,
              `NameSilo: "${K.nsFree.value}" and AdSense is the only supported ad network (${cite("NameSilo parking", "nsParking")}). Sedo: "${K.sedoFree.value}" (${cite("Sedo FAQ", "sedoParkingAdvantages")}); its ${cite("parking terms", "sedoParkingTerms")} returned HTTP 503. ${cite("bodis.com", "bodis")} didn't load when checked on ${checked}.`,
              `AdSense's placement rule: Google ads may not be on "any non-content-based page" (${cite("AdSense Program policies", "adsensePolicies")}).`,
            ],
          ],
        },

        { type: "h2", id: "what-you-need-to-decide", text: "What you need to decide" },
        {
          type: "list",
          items: [
            "**What the page shows.** A price or Buy Now button, an offer form, or ads and related links only. Each points to a different row above.",
            `**Status, expiry and nameservers.** ${cite("ICANN Lookup", "icannLookup")} returns all three. Nameservers ${K.sedoNameservers.value} mean the owner pointed the name at Sedo's parking, as ${cite("Sedo's setup FAQ", "sedoParkHow")} instructs.`,
            "**Your role.** A buyer, a visitor on a filtered network, or the owner deciding whether to park.",
            "**Your walk-away price, if buying.** The most the name is worth to you, including any escrow fee you agree to pay.",
          ],
        },

        { type: "h2", id: "walkthrough", text: "Step by step: check whether a domain is parked, then pick a route" },
        {
          type: "list",
          ordered: true,
          items: [
            "**Load the domain in a browser (free, seconds).** Ads, related search links or a for-sale notice with no site of its own is a parked page.",
            `**Look it up in ICANN Lookup (free, a minute).** In ${cite("ICANN Lookup", "icannLookup")}, note the registrar, expiry date, status codes and nameservers. Sedo's parking nameservers, ${K.sedoNameservers.value}, show the name points at Sedo's parking.`,
            `**If the page shows a price, buy through the listing (asking price plus any fee).** On a private deal ${cite("Escrow.com's", "escrowFees")} fee on ${usd(sizes[1])} is ${usd(escrowFee(sizes[1]))}.`,
            "**If it shows an offer form, send an offer (free).** Put the price and how you will pay in the first message.",
            `**If the status shows redemptionPeriod or pendingDelete, backorder it (charged on a catch).** At catch.club you prefund your account with the potential fee plus registration; with several backorders, a private auction among the backorder holders decides who gets it.`,
            `**If you own it and want to park it (free at NameSilo and Sedo).** At Sedo, list the name, pass ownership verification, then set the nameservers; changes can take up to ${K.sedoNameservers.hours} hours (${cite("Sedo FAQ", "sedoParkHow")}). At NameSilo, connect your AdSense account; each page holds up to ${K.nsAdsenseOnly.adSlots} ad slots.`,
          ],
        },

        { type: "h2", id: "what-parking-earns", text: "What parking pays the owner, and what a parked sale keeps" },
        {
          type: "p",
          text: `Parking earns from ads and from sales. Sedo says owners earn money whenever a visitor clicks on the advertising links (${cite("Sedo parking", "sedoParking")}). AdSense pays publishers an effective cost per mille (eCPM) for advertiser bids (${cite("AdSense revenue share", "adsenseRevShare")}). Google's own parked-domain search ads, where a click on a related search led to a page of sponsored ads, stopped being a Search Partner Network ad surface on ${fmtDate(K.googleAfdEnded.value)} (${cite("Google Ads Help", "googleParkedSite")}); no program we could read publishes earnings per visit, so the table shows shares, not income.`,
        },
        {
          type: "table",
          caption: `What reaches the owner per ${usd(spend)} an advertiser spends, by parking program, from each program's own page (${cite("NameSilo", "nsParking")}, ${cite("Sedo", "sedoParkingAdvantages")}; Bodis terms Not verified, as ${cite("bodis.com", "bodis")} did not respond) and ${cite("Google's AdSense revenue share", "adsenseRevShare")}. AdSense policy bars Google ads on non-content pages, so the AdSense rows apply only to a page AdSense accepts.`,
          columns: ["Program", "Fee to park", "Owner's share", `Owner receives per ${usd(spend)} of advertiser spend`],
          rows: [
            ["NameSilo (your AdSense account), advertiser buys through Google Ads", "None", `${pct(K.nsKeepPct.value)} of what AdSense pays; publishers keep about ${pct(share.googleAdsBuyersPct)}`, `About ${usd(adsensePublisherShare(spend, share.googleAdsBuyersPct))}`],
            ["NameSilo (your AdSense account), other buying platforms", "None", `${pct(K.nsKeepPct.value)} of what AdSense pays; publishers receive ${pct(share.value)} after the platform's fee`, `${pct(share.value)} of what is left after that platform's fee, which is Not verified`],
            ["Sedo", "None", "Not verified (terms page returned HTTP 503)", "Not verified"],
            ["Bodis", "Not verified", "Not verified (site didn't load)", "Not verified"],
          ],
        },
        {
          type: "table",
          caption: `What the seller keeps after commission on a Sedo sale, parked with Sedo or not (${cite("Sedo parking FAQ", "sedoParked")}, ${cite("SedoMLS FAQ", "sedoMls")}); the 15% and 20% columns apply only to SedoMLS Platinum and Premium listings, and Sedo's general commission rate is Not verified (its price list returned HTTP 503). Sedo's minimum commission is Not verified, so the amounts are upper bounds.`,
          columns: ["Sale price", `Sedo Buy Now, parked with Sedo (${pct(S.sedoParkedBuyNowPct.value)})`, `SedoMLS Platinum or Premium, sold outside the partner network (${pct(S.sedoStandardPct.value)})`, `SedoMLS Platinum or Premium, sold through a partner (${pct(S.sedoMlsPct.value)})`],
          rows: sizes.map((price) => [
            usd(price),
            `Up to ${usd(netPayout(price, S.sedoParkedBuyNowPct.value))}`,
            `Up to ${usd(netPayout(price, S.sedoStandardPct.value))}`,
            `Up to ${usd(netPayout(price, S.sedoMlsPct.value))}`,
          ]),
        },

        { type: "h2", id: "what-would-change-this-answer", text: "What would change this answer" },
        {
          type: "list",
          items: [
            `**Google changes its ad rules again.** Google ended parked domains as a Search Partner Network ad surface on ${fmtDate(K.googleAfdEnded.value)} (${cite("Google Ads Help on parked domain sites", "googleParkedSite")}); a further change to that or to AdSense placement rules changes the ad-revenue rows.`,
            `**AdSense's content rule.** The AdSense Program policies bar Google ads from "any non-content-based page" and from pages "published specifically for the purpose of showing ads"; the page doesn't use the word parked, and how Google applies it to a given parked page is Google's decision.`,
            "**The owner renews or lists the name.** A renewal closes the backorder row; a new listing moves the name to the Buy Now or offer row.",
            `**Your own new or expired domain shows a parked page.** Whether NameSilo shows its parking page by default on new or expired names is Not verified: its support pages on this returned HTTP 403 on ${checked}. To point such a name at a website instead, ${cite("NameSilo's blog post on why a domain shows parked", "nsParkedBlog")} has a step-by-step checklist.`,
          ],
        },

        { type: "h2", id: "questions", text: "Questions about parked domains" },
        {
          type: "faq",
          items: [
            {
              question: "Does a parked domain mean it is for sale?",
              answer: `Not by itself. Palo Alto Networks' Parked category covers pages with click-through ads and domains that are for sale, so ads alone show nothing about selling. A price, a Buy Now button or an offer form does; without one, contact the owner, who may not want to sell.`,
            },
            {
              question: "Is a parked domain the same as an expired domain?",
              answer: `Not necessarily. A parked page shows only that a name points at a parking service; an expired name can show one too. The status codes in ${cite("ICANN Lookup", "icannLookup")} tell you more: redemptionPeriod or pendingDelete means the registration is being deleted, while without them someone still holds the name or the registrar is still in its grace period.`,
            },
            {
              question: "Why does a network say a site is not available because it is categorized as parked?",
              answer: `The network's web filter has put the domain in a parked category and blocks that category. Palo Alto Networks recommends blocking its Parked category; Cloudflare Gateway files Parked & For Sale Domains under Security Risks. The block is the network's policy, so the network's administrator is the one who can change it.`,
            },
            {
              question: "How does domain parking make money: ad clicks or a sale?",
              answer: `Both. Sedo says owners earn when a visitor clicks an ad link; AdSense pays publishers on eCPM for advertiser bids. Google's parked-domain search ads ended in its Search Partner Network on ${fmtDate(K.googleAfdEnded.value)}. A sale pays once; at Sedo a parked Buy Now sale carries a ${pct(S.sedoParkedBuyNowPct.value)} commission, against ${pct(S.sedoStandardPct.value)} for a SedoMLS Platinum or Premium listing not sold through a partner.`,
            },
          ],
        },
      ],
    };
  },
};
