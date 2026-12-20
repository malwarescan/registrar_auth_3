import { escrowFee, maxPriceUnder } from "../escrow";
import { FACTS, cite, pct, usd } from "../facts";
import type { BlogPost } from "../types";

const U = FACTS.udrp;
const I = FACTS.icann;
const first = FACTS.escrow.tiers[0];

export const udrpOrBuyPost: BlogPost = {
  slug: "udrp-or-buy-the-domain",
  title: "UDRP or buy it: when a trademark complaint is the right route to a taken domain",
  description:
    "The three things a UDRP complainant must prove, what WIPO charges and how long a case takes, the asking price below which buying costs less than the filing fee, and the reverse domain name hijacking finding a panel can make against a complaint brought in bad faith.",
  seoTitle: "UDRP or Buy the Domain: Cost and Timeline",
  metaDescription:
    "A one-panelist WIPO case costs $1,500 and normally ends within 2 months. If the owner sells for $1,450.00 or less, buying through escrow costs no more.",
  archetype: "explainer_guide",
  primaryChannel: "seo_aeo",
  datePublished: "2026-12-03",
  status: "approved",
  approval: { by: "site owner (in chat: \"publish all of them now\")", date: "2026-12-03" },
  critic: { date: "2026-12-03", passes: 3, result: "clean on pass 3 (pass 1: 11 findings fixed; pass 2: 2 findings fixed)" },
  evidence: {
    trigger:
      "Trademark owners who find their name registered by someone else have to choose between a UDRP complaint and an offer; the cost of each and the legal test are on separate ICANN and WIPO pages.",
    numbers: [],
    rejectedAlternatives: [
      { option: "Estimate total UDRP cost including a lawyer", why: "No official page states legal fees, so the post compares filing fees only." },
      { option: "Cover every UDRP provider's fees", why: "Only WIPO's schedule was read from an official page on 3 December 2026; the post uses WIPO's fees." },
    ],
    artifacts: ["data/blog-facts.json", "lib/blog/escrow.ts", "citations/tld_hubs/analysis/namemog-blog-2026-12-03/manifest.jsonl"],
  },
  build: () => {
    const single = U.wipoSingle1to5.value;
    const three = U.wipoThree1to5.value;
    const breakSingle = maxPriceUnder(single);
    const breakThree = maxPriceUnder(three);
    const deadlineDays = U.responseDays.value + U.panelAppointDays.value + U.decisionDays.value;
    return {
      sources: ["icannUdrp", "icannUdrpRules", "wipoFees", "wipoGuide", "icannTransferPolicy", "icannLookup", "escrowFees"],
      blocks: [
        {
          type: "p",
          text: `File a UDRP complaint only if you can prove all ${U.elements.value} elements of ${cite(`paragraph ${U.elements.paragraph}`, "icannUdrp")}: the domain is identical or confusingly similar to your trademark, the holder has no rights or legitimate interests in it, and it was registered and is being used in bad faith. At ${cite("WIPO", "wipoFees")} a one-panelist case for 1 to 5 domains costs ${usd(single)} and normally ends within ${U.wipoTypicalMonths.value} months, and the only remedies are transfer or cancellation; the panel may also deny the complaint. If the owner will sell for ${usd(breakSingle, true)} or less, buying through escrow costs no more than that filing fee, with the buyer paying the whole escrow fee by wire from within the US.`,
        },

        { type: "h2", id: "answer-by-situation", text: "Answer by situation" },
        {
          type: "table",
          caption: "Pick the first row that matches. Fees are WIPO's and Escrow.com's published figures; the legal test is the UDRP text. This is not legal advice.",
          columns: ["Your situation", "What to do", "Why (sourced)", "Check first"],
          rows: [
            [
              "You hold the trademark; the domain impersonates you, trades on confusion with your mark, or was offered to you at a markup",
              `File a UDRP complaint. Cost: ${usd(single)} at WIPO for 1 to 5 domains with one panelist, ${usd(three)} with three.`,
              `Paragraph ${U.badFaithExamples.paragraph} lists ${U.badFaithExamples.value} examples of bad faith, including registering or acquiring a name primarily to sell it to the mark owner above documented out-of-pocket costs, and intentionally using it to attract users for commercial gain by creating a likelihood of confusion with the mark (${cite("UDRP", "icannUdrp")}).`,
              "Screenshots of the use and any offer the holder sent you, dated.",
            ],
            [
              "The holder runs a genuine business on the name, or is commonly known by it",
              "Make an offer or choose another name. Cost: the negotiated price, or a new registration.",
              `Paragraph ${U.registrantDefenses.paragraph} lists ${U.registrantDefenses.value} ways a holder shows rights or legitimate interests, including a bona fide offering of goods or services before notice of the dispute (${cite("UDRP", "icannUdrp")}).`,
              "What the domain showed before you contacted the holder.",
            ],
            [
              "The domain was registered before your trademark existed",
              `Make an offer or choose another name, after legal advice. Cost: the negotiated price, or a new registration.`,
              `Paragraph ${U.elements.paragraph}(iii) requires that the domain was registered in bad faith as well as used in bad faith (${cite("UDRP", "icannUdrp")}).`,
              `The creation date in ${cite("ICANN Lookup", "icannLookup")} against your trademark's dates. The creation date doesn't show when the current holder acquired the domain, and paragraph ${U.badFaithExamples.paragraph}(i) covers names "registered or acquired" in bad faith.`,
            ],
            [
              "You have no trademark; you just want the name",
              `Buy it, use a broker, or choose another name; UDRP isn't available to you. Cost: the negotiated price plus any escrow or broker fee.`,
              `Paragraph ${U.elements.paragraph}(i) requires a trademark or service mark in which the complainant has rights (${cite("UDRP", "icannUdrp")}).`,
              "Whether the domain is listed or parked with an offer form.",
            ],
            [
              `The owner is asking ${usd(breakSingle, true)} or less`,
              `Buy it through escrow. Cost: the price plus Escrow.com's fee (${pct(first.ratePct)}, ${usd(first.minFee, true)} minimum).`,
              `That total is no more than WIPO's ${usd(single)} single-panelist fee, before any legal fees, when the buyer pays by wire; card or PayPal adds ${pct(FACTS.escrow.cardOrPaypalExtraPct.value)} and a buyer outside the US paying by international wire adds ${usd(FACTS.escrow.intlWireBuyerFee.value)} (${cite("WIPO fees", "wipoFees")}, ${cite("Escrow.com fees", "escrowFees")}).`,
              `That the seller controls the domain: compare the registrar in ICANN Lookup with what the seller tells you.`,
            ],
            [
              "You want to file mainly to pressure a holder into selling",
              `Don't file; negotiate or walk away. Cost avoided: the ${usd(single)} filing fee and a possible bad-faith finding.`,
              `If a panel finds a complaint was brought in bad faith, for example as Reverse Domain Name Hijacking, it declares the complaint an abuse of the proceeding in its published decision (${cite("UDRP Rules", "icannUdrpRules")} paragraph ${U.rdnh.paragraph}).`,
              "Whether you could prove all three elements without the holder's cooperation.",
            ],
          ],
        },

        { type: "h2", id: "what-you-need-to-decide", text: "What you need to decide" },
        {
          type: "list",
          items: [
            "**Your trademark rights.** A registered or otherwise provable mark that matches the domain, and its date.",
            "**The domain's history.** Its creation date, and what it has shown since: your competitor's ads, an impersonation, a for-sale page, or an unrelated business.",
            "**The asking price, if any.** The figure to compare with the filing fee and your legal costs.",
            `**Number of domains and panel size.** ${cite("WIPO's fee schedule", "wipoFees")} rises with both; 1 to 5 domains and one panelist is the ${usd(single)} case.`,
            `**Deadline.** A standard WIPO case normally takes about ${U.wipoTypicalMonths.value} months (${cite("WIPO's guide", "wipoGuide")}); WIPO's expedited service aims for one month at ${usd(U.wipoExpedited.value)} (${cite("WIPO fees", "wipoFees")}).`,
          ],
        },

        { type: "h2", id: "walkthrough", text: "Step by step: deciding and, if it fits, filing" },
        {
          type: "list",
          ordered: true,
          items: [
            `**Record the evidence (free).** Save dated screenshots of the domain and look up its creation date and registrar in ${cite("ICANN Lookup", "icannLookup")}.`,
            `**Test the three elements honestly (free; a lawyer's fee if you hire one).** Each must be proven; a panel decides on the complaint alone if the holder doesn't respond (${cite("UDRP Rules", "icannUdrpRules")}).`,
            `**Check whether it can simply be bought (free).** Visit the domain, since a parked page may carry an offer form, and check whether its registrar runs a marketplace.`,
            `**Compare the costs (see the table below).** Buying at or under ${usd(breakSingle, true)} through ${cite("Escrow.com", "escrowFees")} costs no more than ${cite("WIPO's", "wipoFees")} single-panelist fee; at or under ${usd(breakThree, true)}, no more than the three-panelist fee.`,
            `**File with WIPO if the case is strong (${usd(single)} to ${usd(U.wipoThree6to10.value)}).** Pay through WIPO Pay; WIPO only proceeds once the filing fee is received (${cite("WIPO fees", "wipoFees")}).`,
            `**The domain is frozen at its registrar (no cost).** While a UDRP case the registrar knows about is pending, it must deny any transfer to another registrar (${cite("Transfer Policy", "icannTransferPolicy")} section ${I.mustDenyPendingUdrp.section}).`,
            `**The holder responds, a panel decides (${deadlineDays} to ${deadlineDays + U.responseDays.extensionDays} days of deadlines).** Under the ${cite("UDRP Rules", "icannUdrpRules")} the holder has ${U.responseDays.value} days to respond (${U.responseDays.extensionDays} more on request), the panel is appointed within ${U.panelAppointDays.value} days, and it decides within ${U.decisionDays.value} days of appointment. The provider can grant further extensions in exceptional cases.`,
            `**The decision is carried out (${U.communicateBusinessDays.value} + ${U.implementationWaitBusinessDays.value} business days).** The provider sends the decision within ${U.communicateBusinessDays.value} business days (${cite("UDRP Rules", "icannUdrpRules")}); the registrar waits ${U.implementationWaitBusinessDays.value} business days and then transfers or cancels unless the holder shows it has sued (${cite(`UDRP paragraph ${U.implementationWaitBusinessDays.paragraph}`, "icannUdrp")}).`,
            `**If you settle on the way (part refund).** At ${cite("WIPO", "wipoFees")}, withdrawing before the case is notified costs ${usd(U.wipoWithdrawBeforeCommencement.value)} of the fee, and before a panel is appointed ${usd(U.wipoWithdrawBeforePanel.value)}; after appointment nothing is refunded.`,
          ],
        },

        { type: "h2", id: "cost-threshold", text: "The asking price at which buying costs no more than filing" },
        {
          type: "p",
          text: `The comparison below uses ${cite("WIPO's filing fees", "wipoFees")} for 1 to 5 domains and ${cite("Escrow.com's", "escrowFees")} standard fee with the buyer paying all of it. Up to ${usd(breakSingle, true)} the ${usd(first.minFee, true)} minimum applies, so price plus fee is the price plus ${usd(first.minFee, true)}.`,
        },
        {
          type: "table",
          caption: `Break-even asking prices: the highest price at which price plus the buyer-paid ${cite("Escrow.com fee", "escrowFees")} is no more than the ${cite("WIPO fee", "wipoFees")}, paying by wire from within the US. Legal fees are left out on both sides because no official page states them.`,
          columns: ["WIPO case type", "WIPO fee", "Highest asking price that costs no more to buy", "Escrow fee at that price"],
          rows: [
            ["One panelist, 1 to 5 domains", usd(single), usd(breakSingle, true), usd(escrowFee(breakSingle), true)],
            ["Three panelists, 1 to 5 domains", usd(three), usd(breakThree, true), usd(escrowFee(breakThree), true)],
            ["Expedited, one panelist, up to 5 domains", usd(U.wipoExpedited.value), usd(maxPriceUnder(U.wipoExpedited.value), true), usd(escrowFee(maxPriceUnder(U.wipoExpedited.value)), true)],
          ],
        },
        {
          type: "p",
          text: "A purchase closes when both sides complete it; a complaint can fail, and WIPO refunds nothing once a panel is appointed. Above these prices the filing fee is the smaller outlay, but it pays for a decision that may go either way, not for the domain.",
        },

        { type: "h2", id: "what-would-change-this-answer", text: "What would change this answer" },
        {
          type: "list",
          items: [
            `**Legal fees.** A lawyer's fee is added to the filing route only, which raises the break-even prices above.`,
            `**The holder asks for three panelists.** Then all fees are split evenly between the parties (${cite(`paragraph ${U.threePanelSplit.paragraph}`, "icannUdrp")}), so at WIPO for 1 to 5 domains the complainant pays ${usd(three / 2)} instead of ${usd(single)}.`,
            `**Card or PayPal.** ${cite("Escrow.com", "escrowFees")} adds a ${pct(FACTS.escrow.cardOrPaypalExtraPct.value)} payment processing fee, which lowers the break-even prices.`,
            `**International wire.** At ${cite("Escrow.com", "escrowFees")}, a buyer outside the US paying by international wire adds ${usd(FACTS.escrow.intlWireBuyerFee.value, true)}, which lowers each break-even price by about ${usd(FACTS.escrow.intlWireBuyerFee.value)}.`,
            `**More domains or three panelists.** ${cite("WIPO", "wipoFees")} charges ${usd(U.wipoSingle6to10.value)} for 6 to 10 domains with one panelist and ${usd(U.wipoThree6to10.value)} with three; above 10 the fee is set with WIPO.`,
            "**A country-code extension.** Many ccTLDs use the UDRP, but some use a local variation with their own fees, which WIPO lists separately.",
            `**A court case.** Either side can go to court before or after a UDRP case. If, within the ${U.implementationWaitBusinessDays.value} business days, the holder sends the registrar official documentation of a lawsuit against the complainant in the jurisdiction the complainant accepted, the registrar holds off implementing the decision (${cite(`UDRP paragraph ${U.implementationWaitBusinessDays.paragraph}`, "icannUdrp")}).`,
            "**Another provider.** WIPO is one of the ICANN-approved providers the policy points to in paragraph 4; other providers set their own fees.",
          ],
        },

        { type: "h2", id: "questions", text: "Questions about UDRP and buying a taken domain" },
        {
          type: "faq",
          items: [
            {
              question: "Can a UDRP complaint win me money or legal costs?",
              answer: `No. ${cite(`Paragraph ${U.remedies.paragraph}`, "icannUdrp")} limits the remedies to cancelling the domain or transferring it to the complainant. The filing fee is paid by the complainant, so a win gets you the domain at the cost of the fee and your own legal work, not a payment from the holder.`,
            },
            {
              question: "Is offering to buy the domain a risk if I later file a UDRP complaint?",
              answer: `The UDRP text doesn't bar a complaint after an offer. Paragraph ${U.badFaithExamples.paragraph}(i) lists registering or acquiring a domain primarily to sell it to the mark owner above documented costs; whether a price quoted in reply to your offer meets that test is for a panel to decide. Keep the exchange in writing.`,
            },
            {
              question: "What is reverse domain name hijacking?",
              answer: `The ${cite("UDRP Rules", "icannUdrpRules")} define it as using the policy in bad faith to try to take a domain from its holder. If a panel finds that, it says so in its published decision. A complaint without all three elements, filed to pressure a holder, risks that finding instead of a transfer.`,
            },
            {
              question: "How long does a UDRP case take compared with buying?",
              answer: `${cite("WIPO", "wipoGuide")} says a case normally ends within ${U.wipoTypicalMonths.value} months if there are no procedural issues, followed by the registrar's ${U.implementationWaitBusinessDays.value}-business-day wait. An escrow purchase is usually completed in ${FACTS.escrow.typicalBusinessDays.value} business days, depending on payment and the transfer.`,
            },
          ],
        },
      ],
    };
  },
};
