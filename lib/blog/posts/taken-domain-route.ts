import { escrowFee } from "../escrow";
import { FACTS, cite, fmtDate, pct, usd } from "../facts";
import type { BlogPost } from "../types";

const E = FACTS.escrow;
const N = FACTS.namesilo;
const I = FACTS.icann;
const U = FACTS.udrp;
const B = FACTS.backorder;
const first = E.tiers[0];

export const takenDomainRoutePost: BlogPost = {
  slug: "domain-taken-which-route-to-take",
  title: "The domain you want is taken: which route to take, decided by its status, listing and trademark",
  description:
    "A decision path for a taken domain, keyed on three things anyone can check: the RDAP status and expiry date, whether the name is listed for sale, and whether a trademark is involved. Each route with its sourced cost and wait.",
  archetype: "explainer_guide",
  primaryChannel: "seo_aeo",
  datePublished: "2026-12-03",
  status: "approved",
  // namesilo.com is the primary source for catch.club's backorder fee and NameSilo's expired-auction and how-to-buy rules.
  linkOwner: true,
  approval: { by: "site owner (in chat: \"publish all of them now\")", date: "2026-12-03" },
  critic: { date: "2026-12-03", passes: 2, result: "clean on pass 2 (pass 1: 11 findings fixed; pass 2 wording nit on step 5 also applied)" },
  evidence: {
    trigger:
      "Readers of the taken-domain guide ask which option applies to their domain; the deciding facts (RDAP status, listing, trademark) are checkable but no page maps them to a route with costs.",
    numbers: [{ label: "Example asking price used in the cost table", value: "$2,000", source: "Illustrative input; the fee is computed from data/blog-facts.json escrow tiers", date: "2026-12-03" }],
    rejectedAlternatives: [
      { option: "Rank the routes from cheapest to dearest", why: "The cheapest route (a backorder) is only open when the status shows expiry or redemption, so a ranking would send readers to a route that cannot work for a held domain." },
      { option: "Quote broker and DropCatch fees", why: "Neither fee is on an official page we could read on 3 December 2026; they stay Not verified." },
    ],
    artifacts: ["data/blog-facts.json", "citations/tld_hubs/analysis/namemog-blog-2026-12-03/manifest.jsonl"],
  },
  build: () => {
    const graceMax = 45; // upper end of I.autoRenewGraceDays ("1 to 45")
    const longest = graceMax + I.redemptionDays.value + I.pendingDeleteDays.value;
    const example = 2000;
    return {
      sources: [
        "icannLookup", "icannEpp", "icannErrp", "icannRenewalFaq", "nsExpiredAuctions", "nsBlogBackorders", "ddBackorder", "dropcatch",
        "nsHowToBuy", "nsMarketplace", "nsBrokerBlog", "escrowFees", "nsBlogTaken", "nsWhoisPrivacy", "icannUdrp", "wipoFees", "wipoGuide",
        "icannTransferPolicy", "nsPricing", "nsApiPrices", "sedoBuy", "escrowDuration", "escrowTransferTime",
      ],
      blocks: [
        {
          type: "p",
          text: `Rely on a backorder only when ${cite("ICANN Lookup", "icannLookup")} shows the domain past its expiry date or in its ${I.redemptionDays.value}-day redemptionPeriod; catch.club, NameSilo's backorder service and the only one whose price an official page states, charges a sole backorder holder a ${N.catchClubFee.value} and nothing if the catch fails. If the domain is listed for sale, buy it through the marketplace checkout or through escrow (Escrow.com: ${pct(first.ratePct)} with a ${usd(first.minFee, true)} minimum on deals up to ${usd(first.upTo)}); if it is held but unlisted, the route is a broker or direct outreach. A UDRP complaint (${usd(U.wipoSingle1to5.value)} at WIPO for one panelist) is only for a trademark owner facing bad faith, and when none of these fit, an available alternative costs its registration price (a .com was ${usd(N.comRegister.value)} at NameSilo on ${fmtDate(FACTS.sources.nsPricing.checked)}).`,
        },

        { type: "h2", id: "answer-by-situation", text: "Answer by situation" },
        {
          type: "table",
          caption: "Pick the first row that matches what ICANN Lookup and the domain itself show. Costs are from the official page listed under Why, with the date in Sources.",
          columns: ["Your situation", "What to do", "Why (sourced)", "Check first"],
          rows: [
            [
              "Status shows redemptionPeriod or pendingDelete",
              `Place backorders at drop-catching services; the owner can no longer sell it to you by transfer. Cost: at catch.club (NameSilo's service) a ${N.catchClubFee.value} on success if you are the only backorder; with several, a private auction of typically ${N.catchClubAuction.days} days where the highest bidder pays the bid plus registration plus 20%, from a prefunded account. Dynadot's and DropCatch's prices are ${B.dropcatchPrice.value}; Dynadot requires a ${usd(B.dynadotSpendingRequirement.value)} account balance or a ${usd(B.dynadotSpendingRequirement.value)}+ order in the last ${B.dynadotSpendingRequirement.days} days to place one.`,
              `During the ${I.redemptionDays.value}-day redemption grace period registries are prohibited from transferring the domain; after ${I.pendingDeleteDays.value} days of pendingDelete it is released first come, first served (${cite("ICANN ERRP", "icannErrp")}, ${cite("ICANN renewal FAQ", "icannRenewalFaq")}).`,
              "The owner can still restore it during redemption, so a backorder can fail at no charge.",
            ],
            [
              "Expiry date has passed, status shows autoRenewPeriod",
              "Watch the registrar's expired-domain auction and place a backorder as a second line. Cost at NameSilo: the winning bid plus a 1-year renewal; at other registrars, Not verified.",
              `Registrars may offer a ${I.autoRenewGraceDays.value}-day grace period and may auction the name during it (${cite("ICANN ERRP", "icannErrp")}). At NameSilo, expired-domain auctions run from day ${N.expiredAuctionStartDay.value} to day ${N.expiredAuctionEndDay.value} after expiry and the highest bidder pays the bid plus a 1-year renewal (${cite("NameSilo auction FAQ", "nsExpiredAuctions")}).`,
              `Which registrar holds it (ICANN Lookup). At NameSilo the owner can renew until day ${N.expiredRenewBeforeDay.value}, which cancels the auction.`,
            ],
            [
              "Held and listed for sale (buy-now or make-offer)",
              `Buy through the marketplace checkout or through escrow. Cost: the asking price; at Escrow.com a ${usd(example)} domain carries a ${usd(escrowFee(example), true)} standard fee, split as the parties agree, plus ${pct(E.cardOrPaypalExtraPct.value)} if paid by card or PayPal.`,
              `On the NameSilo Marketplace the seller pays a ${pct(N.marketplaceSellerCommissionPct.value)} commission (${cite("NameSilo Marketplace", "nsMarketplace")}) and NameSilo's blog says there are no separate escrow fees (${cite("NameSilo blog", "nsBrokerBlog")}). Escrow.com's fee tiers are on its ${cite("fee page", "escrowFees")}.`,
              `That the listing is on the marketplace itself. If you plan to move registrars: the creation date is more than ${I.mayDenyAfterCreationDays.value} days ago, and the purchase (a change of registrant) can lock the domain at its current registrar for ${I.lockAfterChangeOfRegistrantDays.value} days unless the seller opts out first (${cite("Transfer Policy", "icannTransferPolicy")} section ${I.lockAfterChangeOfRegistrantDays.denySection}).`,
            ],
            [
              "Held, not listed: a live site or a parked page",
              `Use the parked page's offer form, the WHOIS privacy forwarding address, or a broker. Cost: the negotiated price; sending an offer is free. NameSilo's blog lists ${N.brokerFees.value} (${cite("NameSilo blog", "nsBrokerBlog")}); saw.com's own pricing is Not verified.`,
              `NameSilo's support page lists its Marketplace, parked pages with a "Submit Offer" link, and contacting the registrant as the options, and asks people not to contact NameSilo support to facilitate the purchase (${cite("NameSilo support", "nsHowToBuy")}). Separately, NameSilo's blog points to "Try to Buy", a broker service run through its partner Saw.com (${cite("NameSilo blog", "nsBlogTaken")}).`,
              "Your walk-away price, set before the first message.",
            ],
            [
              "You own a trademark and the domain targets it in bad faith",
              `File a UDRP complaint. Cost: ${usd(U.wipoSingle1to5.value)} at WIPO for 1 to 5 domains and one panelist; normally about ${U.wipoTypicalMonths.value} months.`,
              `The complainant must prove all ${U.elements.value} elements of paragraph ${U.elements.paragraph} (${cite("UDRP", "icannUdrp")}); the only remedies are transfer or cancellation (paragraph ${U.remedies.paragraph}). Fee from ${cite("WIPO's schedule", "wipoFees")}, timing from ${cite("WIPO's guide", "wipoGuide")}.`,
              "The domain's creation date against your trademark's date, and legal advice.",
            ],
            [
              "None of the above, or the price is above your walk-away number",
              `Register an available alternative. Cost: the registration price at your registrar; at NameSilo, as an example, ${usd(N.comRegister.value)} for a .com or ${usd(N.netRegister.value)} for a .net.`,
              `Prices from ${cite("NameSilo pricing", "nsPricing")} and its ${cite("API price list", "nsApiPrices")}.`,
              "That an active business in your field doesn't own the exact name in another extension.",
            ],
          ],
        },

        { type: "h2", id: "what-you-need-to-decide", text: "What you need to decide" },
        {
          type: "list",
          items: [
            "**Status codes and dates.** ICANN Lookup returns the registrar, the creation and expiry dates and the status codes. An expiry date in the past or a redemptionPeriod status opens the backorder route; anything else means someone holds the domain.",
            "**Listing.** Visit the domain and search the marketplaces. A buy-now price, a make-offer button or a parked page with an offer form means the owner is open to selling.",
            "**Trademark.** Whether you hold a registered mark that matches the domain, and when it was registered compared with the domain.",
            "**Walk-away price.** The most the name is worth to you, including escrow or marketplace fees, compared with an available alternative.",
            "**Deadline.** When you need the name working. The routes below differ by weeks.",
          ],
        },

        { type: "h2", id: "walkthrough", text: "Step by step: from lookup to a route" },
        {
          type: "list",
          ordered: true,
          items: [
            `**Look the domain up (free, a minute).** Search it in ${cite("ICANN Lookup", "icannLookup")} and note the registrar, the expiry date, the creation date and every status code.`,
            `**Read the status (free).** clientTransferProhibited is the normal registrar lock and says nothing about a sale. redemptionPeriod means the registrar has asked the registry to delete the domain; clientHold means it doesn't resolve, which ${cite("ICANN", "icannEpp")} says is usually enacted during legal disputes, non-payment or when the domain is subject to deletion.`,
            `**If it is in redemption or pendingDelete, backorder it (pay only on success).** Release comes after up to ${I.redemptionDays.value} days of redemption and ${I.pendingDeleteDays.value} days of pendingDelete. catch.club charges a sole backorder holder a ${N.catchClubFee.value} if it catches the name; with several backorders it runs a private auction (${cite("NameSilo blog", "nsBlogBackorders")}).`,
            `**If it has just expired, find the registrar's auction (bid plus renewal).** At NameSilo the auction opens on day ${N.expiredAuctionStartDay.value}, the owner can renew until day ${N.expiredRenewBeforeDay.value}, and bidding ends on day ${N.expiredAuctionEndDay.value} (${cite("NameSilo auction FAQ", "nsExpiredAuctions")}); other registrars' auction timing is Not verified.`,
            `**If it is listed, buy it (asking price plus any fee you agreed to pay).** Use the marketplace checkout, or Escrow.com for a private deal: ${pct(first.ratePct)} with a ${usd(first.minFee, true)} minimum on deals up to ${usd(first.upTo)} (plus ${pct(E.cardOrPaypalExtraPct.value)} by card or PayPal), and ${E.typicalBusinessDays.value} business days for most transactions (${cite("Escrow.com", "escrowFees")}).`,
            `**If it is held but unlisted, make contact (free, or a broker's fee).** Use the offer form on a parked page or the privacy forwarding address; at NameSilo, WHOIS privacy shows a PrivacyGuardian.org address that forwards to the owner (${cite("NameSilo WHOIS privacy", "nsWhoisPrivacy")}).`,
            `**If a trademark is being abused, consider UDRP (${usd(U.wipoSingle1to5.value)} plus legal advice).** While a UDRP case the registrar knows about is pending, the registrar must deny any transfer to another registrar (${cite("Transfer Policy", "icannTransferPolicy")} section ${I.mustDenyPendingUdrp.section}).`,
            `**Otherwise, register an alternative (${usd(N.comRegister.value)} for a .com at NameSilo).** Prices are on ${cite("NameSilo's pricing page", "nsPricing")}; it registers at checkout, and a backorder on the original can still run if the original ever nears expiry.`,
          ],
        },

        { type: "h2", id: "cost-and-wait", text: "What each route costs and how long it takes" },
        {
          type: "p",
          text: `An expired gTLD domain that goes through the longest auto-renew grace period, the full redemption period and pendingDelete is released ${graceMax} + ${I.redemptionDays.value} + ${I.pendingDeleteDays.value} = ${longest} days after its expiry date (${cite("ICANN's ERRP page", "icannErrp")}, ${cite("ICANN renewal FAQ", "icannRenewalFaq")}). That is the longest a backorder can wait once the domain expires; the grace period can be as short as 1 day.`,
        },
        {
          type: "table",
          caption: `Cost and wait by route, from ${cite("NameSilo's backorder post", "nsBlogBackorders")}, ${cite("auction FAQ", "nsExpiredAuctions")} and ${cite("Marketplace page", "nsMarketplace")}, ${cite("broker post", "nsBrokerBlog")} and ${cite("pricing page", "nsPricing")}, ${cite("Escrow.com's fees", "escrowFees")}, ${cite("escrow duration FAQ", "escrowDuration")} and ${cite("transfer-time FAQ", "escrowTransferTime")}, ${cite("WIPO's fees", "wipoFees")} and ${cite("guide", "wipoGuide")}, the ${cite("UDRP", "icannUdrp")}, and ICANN's ${cite("ERRP page", "icannErrp")} and ${cite("renewal FAQ", "icannRenewalFaq")}. The escrow example uses a ${usd(example)} asking price; "Not verified" means no official page states it.`,
          columns: ["Route", "What you pay", "Earliest you hold it", "How long it takes"],
          rows: [
            ["Backorder (catch.club, sole backorder)", `${N.catchClubFee.value}, only on success`, "When the registry releases the name", `Up to ${longest} days after expiry`],
            ["Registrar's expired auction (NameSilo)", "Winning bid plus a 1-year renewal", `Day ${N.expiredAuctionEndDay.value} after expiry, if the owner doesn't renew`, `Day ${N.expiredAuctionEndDay.value} after expiry`],
            ["Listed: Escrow.com", `${usd(example)} plus a ${usd(escrowFee(example), true)} standard fee, plus ${pct(E.cardOrPaypalExtraPct.value)} by card or PayPal and any wire fees`, "After the transfer and your acceptance", `${E.typicalBusinessDays.value} business days for most transactions; the transfer itself can take up to six weeks`],
            ["Listed: NameSilo Marketplace buy-now", `${usd(example)}; the seller pays the ${pct(N.marketplaceSellerCommissionPct.value)} commission`, "Immediately for most buy-now sales", "Not verified"],
            ["Unlisted: broker (Saw.com)", `The negotiated price plus ${N.brokerFees.value}, as listed on NameSilo's blog`, "When the owner agrees and the transfer completes", "Not verified"],
            ["UDRP complaint (WIPO, 1 panelist)", `${usd(U.wipoSingle1to5.value)} plus legal fees (${U.lawyerFees.value})`, `After the decision and a ${U.implementationWaitBusinessDays.value}-business-day wait`, `Normally within ${U.wipoTypicalMonths.value} months if there are no procedural issues, plus ${U.implementationWaitBusinessDays.value} business days before the decision is carried out`],
            ["Alternative name (.com at NameSilo, as an example)", usd(N.comRegister.value), "At checkout", "At checkout"],
          ],
        },

        { type: "h2", id: "what-would-change-this-answer", text: "What would change this answer" },
        {
          type: "list",
          items: [
            "**A country-code extension.** The status and lifecycle rules above are ICANN's for generic extensions; extensions such as .io or .co follow their registry's rules, which are Not verified here.",
            `**The owner renews.** Any renewal before deletion ends the backorder route; at NameSilo a renewal before day ${N.expiredRenewBeforeDay.value} cancels the expired auction (${cite("NameSilo auction FAQ", "nsExpiredAuctions")}).`,
            `**A new listing or a price drop.** A held domain can be listed at any time, which moves it from the outreach row to the listed row.`,
            `**A UDRP case already pending.** The registrar must refuse a transfer to another registrar until it ends (${cite("Transfer Policy", "icannTransferPolicy")} section ${I.mustDenyPendingUdrp.section}), so a purchase can't close by registrar transfer in the meantime.`,
            `**Changed fees.** Escrow.com, catch.club and WIPO fees are as checked on the dates under Sources; check the fee page before you commit.`,
          ],
        },

        { type: "h2", id: "questions", text: "Questions about taken domains" },
        {
          type: "faq",
          items: [
            {
              question: "Should I backorder a domain that is taken but not expired?",
              answer: `Not as your plan. A backorder fills only if the owner lets the domain expire and it isn't restored or auctioned, so until the status shows expiry or redemption, buying or an alternative is the working route. A backorder left running costs nothing at catch.club unless it catches the name.`,
            },
            {
              question: "Is escrow needed when a domain is listed on a marketplace?",
              answer: `Not usually. The marketplace checkout handles payment and transfer: Sedo's transfer service takes over after payment, and on the NameSilo Marketplace buy-now domains are delivered immediately for most sales. A private deal with a stranger is where escrow, at ${pct(first.ratePct)} and a ${usd(first.minFee, true)} minimum, is the safer route.`,
            },
            {
              question: "Can I file a UDRP complaint because I want the name for my business?",
              answer: `No. The complainant must prove trademark rights, that the holder has no legitimate interest, and that the domain was registered and is being used in bad faith. Wanting the name, even for a registered business, doesn't meet that test; buying it or choosing an alternative does.`,
            },
            {
              question: "What does clientTransferProhibited mean when I look up a domain?",
              answer: `It is a registrar lock that tells the registry to reject transfers to another registrar, which ${cite("ICANN", "icannEpp")} describes as protection against unauthorized transfers from hijacking and fraud. The owner can ask the registrar to remove it. On its own it doesn't signal a dispute or a refusal to sell; redemptionPeriod or clientHold say more.`,
            },
          ],
        },
      ],
    };
  },
};
