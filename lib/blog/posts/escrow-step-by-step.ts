import { conciergeFee, escrowFee, minimumFeeCeiling } from "../escrow";
import { FACTS, cite, pct, usd } from "../facts";
import type { BlogPost } from "../types";

const E = FACTS.escrow;
const N = FACTS.namesilo;
const I = FACTS.icann;
const S = FACTS.sell;
const [first, second] = E.tiers;
/** Example asking prices for the fee table (evidence pack). */
const PRICES = [500, 1000, 2500, 5000, 10000, 50000, 100000];

export const escrowStepByStepPost: BlogPost = {
  slug: "paying-for-a-domain-through-escrow",
  title: "Domain escrow service: how domain transfer escrow works, the fees at each price, and the 60-day lock",
  description:
    "How a domain escrow service works for a private purchase, what Escrow.com charges at each price, who pays, how long each step takes, how it compares with marketplace checkout, and how ICANN's 60-day transfer lock decides whether the seller pushes the domain or transfers it out.",
  seoTitle: "Domain Escrow: How It Works, Fees, 60-Day Lock",
  metaDescription:
    "Escrow.com charges 2.6% with a $50.00 minimum up to $5,000: $50.00 on a $1,000 domain, $130.00 on $5,000. Who pays, each step's timing and the 60-day lock.",
  archetype: "explainer_guide",
  primaryChannel: "seo_aeo",
  datePublished: "2026-12-03",
  status: "approved",
  approval: { by: "site owner (in chat: \"publish all of them now\")", date: "2026-12-03" },
  critic: { date: "2026-12-03", passes: 2, result: "clean on pass 2 (pass 1: 8 findings fixed)" },
  evidence: {
    trigger:
      "A private domain sale needs a payment route both strangers trust, and the transfer lock that follows a change of owner decides how the domain can move; no namemog page covers either.",
    numbers: PRICES.map((p) => ({ label: "Example asking price in the fee table", value: usd(p), source: "Illustrative input; fees computed from data/blog-facts.json escrow tiers", date: "2026-12-03" })),
    rejectedAlternatives: [
      { option: "Compare escrow services side by side", why: "Only Escrow.com's fee schedule was readable as an official page on 3 December 2026; a comparison table would be mostly blanks." },
      { option: "Describe the revised Transfer Policy as current", why: "The ICANN Board adopted it on 7 June 2026 but gave no effective date; the 2016 policy with its 60-day locks is what registrars apply today." },
    ],
    artifacts: ["data/blog-facts.json", "lib/blog/escrow.ts", "citations/tld_hubs/analysis/namemog-blog-2026-12-03/manifest.jsonl"],
  },
  build: () => ({
    sources: [
      "escrowHowItWorks", "escrowFees", "escrowDomains", "escrowWhoPays", "escrowDuration", "escrowInspection", "escrowTransferTime", "escrowHowTo",
      "escrowPushFaq", "escrowConsiderations", "escrowConcierge", "escrowHolding", "escrowDispute", "icannTransferPolicy", "icannBoardTransfer", "gnsoTprReport",
      "nsMarketplace", "atomCommission", "sedoMls", "nsBrokerBlog", "nsPush", "nsBlogPush", "nsLocking", "nsTransfers", "nsDomainDefender", "sedoBuy", "icannLookup", "afternicFastTransferBuy", "atomBuyerTransfer", "afternicLeaseToOwn", "atomPaymentPlan", "atomBuyerTerms", "sawFeeSchedule",
    ],
    blocks: [
      {
        type: "p",
        text: `A domain escrow service holds the buyer's payment until the domain has been transferred: the buyer funds Escrow.com, the seller moves the domain, and the money is released only when the buyer accepts it or the ${E.inspectionDays.value}-day inspection period ends. ${cite("Escrow.com", "escrowFees")} charges ${pct(first.ratePct)} with a ${usd(first.minFee, true)} minimum up to ${usd(first.upTo)}, so the fee is ${usd(escrowFee(1000), true)} on a ${usd(1000)} domain and ${usd(escrowFee(5000), true)} on a ${usd(5000)} one, paid by the buyer, the seller or both. Agree how the domain moves before anyone pays: ICANN's ${cite("Transfer Policy", "icannTransferPolicy")} blocks a move to another registrar for ${I.lockAfterChangeOfRegistrantDays.value} days after a change of owner unless the seller opted out first, so a same-registrar push is often the route.`,
      },

      { type: "h2", id: "escrow-options-compared", text: "Domain escrow options compared: fee on a $5,000 domain, who holds what, how long" },
      {
        type: "table",
        caption: `Fees from ${cite("Escrow.com's fee page", "escrowFees")}, ${cite("Domain Concierge page", "escrowConcierge")} and ${cite("domain holding page", "escrowHolding")}; times from ${cite("Escrow.com's FAQ", "escrowDuration")}; marketplace rates from ${cite("NameSilo", "nsMarketplace")}, ${cite("Atom", "atomCommission")} and ${cite("Sedo", "sedoMls")}.`,
        columns: ["Option", "Fee on a $5,000 domain", "Who holds what", "Typical time"],
        rows: [
          ["Escrow.com standard escrow", `${usd(escrowFee(5000), true)} (${pct(first.ratePct)}), paid by either side or split`, "Escrow.com holds the payment; the seller moves the domain", `${E.typicalBusinessDays.value} business days for most transactions`],
          ["Escrow.com Domain Concierge", `${usd(conciergeFee(5000), true)} (${pct(first.conciergePct)})`, "Escrow.com takes the domain into its own registrar account, then transfers it and pays the seller", ""],
          ["Escrow.com domain holding (payment plan)", `${usd(E.holdingLeaseWithPurchasePct.minPerMonth)} a month (the minimum, or ${pct(E.holdingLeaseWithPurchasePct.value)} of the value), plus the escrow fee`, "Escrow.com holds the domain while the payments run", E.holdingTerm.value],
          ["Marketplace checkout", `Paid by the seller as commission: ${pct(N.marketplaceSellerCommissionPct.value)} at NameSilo Marketplace and Atom Standard, ${pct(S.sedoStandardPct.value)} at Sedo`, "The marketplace takes the payment and handles the transfer", "Minutes to hours for most buy-now sales"],
        ],
      },

      { type: "h2", id: "answer-by-situation", text: "Answer by situation" },
      {
        type: "table",
        caption: "Pick the first row that fits your deal. Fees and periods are from the official page named under Why, with the date in Sources.",
        columns: ["Your situation", "What to do", "Why (sourced)", "Check first"],
        rows: [
          [
            "The domain is a buy-now listing on the NameSilo Marketplace or another marketplace that handles payment",
            "Use the marketplace checkout rather than a separate escrow. Cost: the listed price, plus any buyer fee the marketplace charges.",
            `On the NameSilo Marketplace buy-now domains are delivered immediately for most sales and the seller pays a ${pct(N.marketplaceSellerCommissionPct.value)} commission (${cite("NameSilo Marketplace", "nsMarketplace")}); NameSilo's blog says there are no separate escrow fees (${cite("NameSilo blog", "nsBrokerBlog")}). Sedo's page is headed "No extra costs" and says its transfer service handles the move after payment (${cite("Sedo", "sedoBuy")}). Afternic transfers a Fast Transfer domain "to the buyer instantly" (${cite("Afternic Fast Transfer", "afternicFastTransferBuy")}), and Atom typically delivers within a few hours of verifying payment (${cite("Atom transfer process", "atomBuyerTransfer")}), or a few days when the name is transferred in from another registrar (${cite("Atom buyer terms", "atomBuyerTerms")}).`,
            "That you reached the listing through the marketplace, not a link in an email.",
          ],
          [
            "Private deal, both of you use the same registrar",
            `Escrow.com plus an account push. Cost: ${pct(first.ratePct)} (${usd(first.minFee, true)} minimum) on deals up to ${usd(first.upTo)}; the push itself is free at NameSilo, for example.`,
            `Escrow.com says a push is common when the domain is under ICANN's ${I.lockAfterChangeOfRegistrantDays.value}-day transfer lock (${cite("Escrow.com FAQ", "escrowPushFaq")}). NameSilo's push needs an unlocked domain and a receiving account with a verified email (${cite("NameSilo Domain Push", "nsPush")}); NameSilo says its pushes "complete instantly, cost nothing" and "do NOT trigger the 60-day transfer lock" (${cite("NameSilo blog", "nsBlogPush")}).`,
            "The buyer's account username at that registrar.",
          ],
          [
            "Private deal, different registrars, no registration, transfer or owner change in the last 60 days",
            `Escrow.com plus an authorization-code transfer. Cost: the escrow fee plus the receiving registrar's transfer price; at NameSilo, for example, it takes ${N.transferDays.value} days and adds a year unless the domain was renewed at the old registrar within the last ${N.transferAddsYearUnlessRenewedWithin.value} days or the year would exceed the registry maximum.`,
            `The registrar must give the owner the AuthInfo code within ${I.authInfoWithinDays.value} calendar days if it offers no self-service, and the registry completes the transfer unless the old registrar rejects it within ${I.registryCompletesUnlessNackDays.value} calendar days (${cite("Transfer Policy", "icannTransferPolicy")} sections ${I.authInfoWithinDays.section} and ${I.registryCompletesUnlessNackDays.section}).`,
            `In ${cite("ICANN Lookup", "icannLookup")}, the creation date and any recent transfer (a registrar may refuse within ${I.mayDenyAfterCreationDays.value} days of either). Ask the seller in writing whether the registrant name, organization or email changed in the last ${I.lockAfterChangeOfRegistrantDays.value} days and whether they opted out of the lock.`,
          ],
          [
            "Neither side wants to go first with the domain",
            `Escrow.com Domain Concierge. Cost: ${pct(first.conciergePct)} (${usd(first.conciergeMin ?? 0, true)} minimum) up to ${usd(first.upTo)}, ${pct(second.conciergePct)} above that up to ${usd(second.upTo)}.`,
            `Escrow.com receives the domain into its own registrar account, then transfers it to the buyer and pays the seller (${cite("Domain Concierge", "escrowConcierge")}).`,
            "That the higher fee is worth it against a standard transaction.",
          ],
          [
            "The buyer needs to pay in instalments",
            `Escrow.com domain name holding. Cost: ${pct(E.holdingLeaseWithPurchasePct.value)} of the domain value or ${usd(E.holdingLeaseWithPurchasePct.minPerMonth)}, whichever is higher, per month, plus the escrow fee; ${usd(E.holdingScheduleChangeFee.value)} per schedule change.`,
            `Escrow.com holds the domain for ${E.holdingTerm.value} while payments run (${cite("Escrow.com holding", "escrowHolding")}). Some NameSilo Marketplace sales also offer payment plans (${cite("NameSilo Marketplace", "nsMarketplace")}), as do ${cite("Afternic's Lease to Own", "afternicLeaseToOwn")} and ${cite("Atom's payment plans", "atomPaymentPlan")} where the seller allows them. Saw.com also sells domains on payment plans; its ${cite("fee schedule", "sawFeeSchedule")} sets the seller's payment-plan commission at ${pct(S.sawPaymentPlan.pct)} of the sale price plus the cost of the domain transfer.`,
            "That the domain has enough registration time left; Escrow.com notes time typically resets on a registrar transfer.",
          ],
          [
            "The seller asks for a direct wire before transferring",
            `Decline and propose escrow, offering to split the fee. Cost: half the escrow fee, ${usd(escrowFee(1000) / 2, true)} each on a ${usd(1000)} domain.`,
            `With escrow the buyer pays Escrow.com, not the seller, and Escrow.com withholds payment until the domain has been transferred (${cite("Escrow.com", "escrowDomains")}). The fee can be paid by the buyer, the seller or split 50/50 (${cite("Escrow.com FAQ", "escrowWhoPays")}).`,
            "Whether the seller will accept paying half the fee.",
          ],
        ],
      },

      { type: "h2", id: "what-you-need-to-decide", text: "What you need to decide" },
      {
        type: "list",
        items: [
          `**Price and who pays the fee.** Buyer, seller or 50/50 (${cite("Escrow.com FAQ", "escrowWhoPays")}); whoever pays, the buyer bears the full fee if the deal is cancelled after funding or the domain is rejected.`,
          `**Payment method.** Wire works at every price; card and PayPal only up to ${usd(E.cardOrPaypalMaxAmount.value)}, with a ${pct(E.cardOrPaypalExtraPct.value)} payment processing fee on top (${cite("Escrow.com fees", "escrowFees")}).`,
          "**How the domain moves.** A push inside one registrar or an authorization-code transfer between registrars; the lock dates below decide which is possible now.",
          `**Inspection period.** ${E.inspectionDays.value} days, agreed at the start (${cite("Escrow.com inspection period", "escrowInspection")}); long enough to confirm the registration data shows you as the registrant.`,
          "**Your due diligence.** Escrow.com doesn't check ownership, liens or trademarks; you do that before funding.",
        ],
      },

      { type: "h2", id: "walkthrough", text: "Step by step: an escrow domain purchase" },
      {
        type: "list",
        ordered: true,
        items: [
          `**Check the domain (free, minutes).** In ${cite("ICANN Lookup", "icannLookup")}, note the registrar, the creation date and the status codes. Escrow.com recommends confirming the seller owns the domain and running lien and trademark searches, which it doesn't provide (${cite("Escrow.com FAQ", "escrowConsiderations")}).`,
          `**Agree terms on Escrow.com (free to set up).** Both parties register and agree the domain, price, fee split and inspection period (${cite("Escrow.com", "escrowHowItWorks")}). Above ${usd(E.verificationOver.value)}, every party completes identity verification, reviewed within 1 business day (${cite("Escrow.com FAQ", "escrowDuration")}).`,
          `**The buyer pays Escrow.com (${E.wireInDays.value} business days by wire).** Card and PayPal clear in 1 business day but add ${pct(E.cardOrPaypalExtraPct.value)}; a buyer outside the United States paying by international wire adds ${usd(E.intlWireBuyerFee.value)} (${cite("Escrow.com fees", "escrowFees")}).`,
          `**The seller moves the domain (minutes to six weeks).** Escrow.com tells the seller to transfer once payment is secured. A push moves it between accounts at one registrar; a transfer between registrars needs the domain unlocked and the authorization code (${cite("Escrow.com how-to", "escrowHowTo")}). Escrow.com puts the time at ${E.transferTime.value} (${cite("Escrow.com FAQ", "escrowTransferTime")}).`,
          `**The buyer inspects and accepts (${E.inspectionDays.value} days).** The period starts when the buyer marks the domain received or Escrow.com confirms delivery; with no action it ends automatically (${cite("Escrow.com", "escrowInspection")}). Rejecting means returning the domain and paying 100% of the escrow fee; if the seller refuses the return, Escrow.com's dispute process allows ${E.disputeNegotiationDays.value} days to negotiate, then ${E.disputeArbitrationStartDays.value} days to start third-party arbitration (${cite("Escrow.com disputes", "escrowDispute")}).`,
          `**Escrow.com pays the seller (1 to 5 business days, by method).** A US wire costs ${usd(E.disbursementUsWire.value)} and takes ${E.disbursementUsWire.days} business day, an international wire ${usd(E.disbursementIntlWire.value)} and ${E.disbursementIntlWire.days} business days, and ACH (US only) is free and takes ${E.disbursementAch.days} business days (${cite("Escrow.com fees", "escrowFees")}).`,
          `**Secure it in your account (cost depends on the registrar).** Keep the registrar lock on and turn on any change-confirmation or security-question feature your registrar offers. For example, at NameSilo domains entering an account arrive locked (${cite("NameSilo", "nsLocking")}), and its Domain Defender asks up to ${N.domainDefenderQuestions.value} security questions before any domain change (${cite("NameSilo Domain Defender", "nsDomainDefender")}).`,
        ],
      },

      { type: "h2", id: "the-60-day-lock", text: "The 60-day lock that decides how the domain moves" },
      {
        type: "p",
        text: `Under the Transfer Policy in force on the check date, a registrar must refuse a transfer to another registrar during the ${I.lockAfterChangeOfRegistrantDays.value}-day lock it imposes after a change of registrant, unless the owner opted out before the change (${cite("Transfer Policy", "icannTransferPolicy")} sections ${I.lockAfterChangeOfRegistrantDays.section} and ${I.lockAfterChangeOfRegistrantDays.denySection}). A change of registrant means a material change to the registrant's name, organization or email address, or to the administrative contact's email when there is no registrant email.`,
      },
      {
        type: "p",
        text: `A registrar may also refuse a transfer within ${I.mayDenyAfterCreationDays.value} days of the domain's creation and within ${I.mayDenyAfterTransferDays.value} days of a previous registrar transfer (sections ${I.mayDenyAfterCreationDays.section} and ${I.mayDenyAfterTransferDays.section}). The policy advises a seller who is also moving registrars to request the transfer before the change of registrant, so the lock doesn't trap the domain (${cite("Transfer Policy", "icannTransferPolicy")}).`,
      },

      {
        type: "p",
        text: `A push sidesteps the registrar-transfer refusal, but not the lock itself: when the buyer then updates the registrant name, organization or email to their own, that is a change of registrant, and the ${I.lockAfterChangeOfRegistrantDays.value}-day lock applies to the buyer. The ${cite("policy", "icannTransferPolicy")} lets a registrar offer an opt-out before the change; ask the buyer's registrar whether it does.`,
      },

      { type: "h2", id: "fees-by-price", text: "What escrow costs at each price" },
      {
        type: "p",
        text: `${cite("Escrow.com's", "escrowFees")} ${usd(first.minFee, true)} minimum sets the fee on every price up to ${usd(minimumFeeCeiling(first), true)}; above that the ${pct(first.ratePct)} rate applies. In the next tier the ${usd(second.minFee, true)} minimum applies up to ${usd(minimumFeeCeiling(second), true)}, so any price from ${usd(first.upTo + 0.01, true)} to ${usd(minimumFeeCeiling(second), true)} pays the same ${usd(second.minFee, true)} as a ${usd(first.upTo)} domain.`,
      },
      {
        type: "table",
        caption: `Escrow.com fees computed from ${cite("its published USD tiers", "escrowFees")} and ${cite("Domain Concierge page", "escrowConcierge")}, before payment-processing, wire and disbursement fees. Effective rate = fee divided by price.`,
        columns: ["Asking price", "Standard fee", "Effective rate", "Domain Concierge fee", "Fee if split 50/50 (each side)"],
        rows: PRICES.map((p) => {
          const fee = escrowFee(p);
          return [usd(p), usd(fee, true), `${((fee / p) * 100).toFixed(2)}%`, usd(conciergeFee(p), true), usd(fee / 2, true)];
        }),
      },

      { type: "h2", id: "what-would-change-this-answer", text: "What would change this answer" },
      {
        type: "list",
        items: [
          `**ICANN's revised Transfer Policy.** The ICANN Board adopted ${I.boardAdoptedTransferRecs.recommendations} recommendations on 7 June 2026 (${cite("resolution", "icannBoardTransfer")} ${I.boardAdoptedTransferRecs.resolution}). They set a ${I.newLockHours.value}-hour (${I.newLockHours.days}-day) restriction after registration and after a transfer and remove the ${I.lockAfterChangeOfRegistrantDays.value}-day lock after a change of registrant (${cite("final report", "gnsoTprReport")}). The resolution sets no effective date yet; until one applies, the ${I.lockAfterChangeOfRegistrantDays.value}-day rules above apply.`,
          `**A country-code extension.** The Transfer Policy is ICANN's for generic extensions; .io, .co and other country codes set their own transfer rules; check the registry's.`,
          `**A different escrow service or marketplace.** Sedo offers buy-now, offer and auction sales with its own transfer service and ${FACTS.sedo.paymentMethods.value} payment methods (${cite("Sedo", "sedoBuy")}); its page is headed "No extra costs".`,
          `**Fee changes.** The tiers above are Escrow.com's as checked on the date under Sources; its calculator gives the live figure.`,
        ],
      },

      { type: "h2", id: "questions", text: "Questions about paying for a domain through escrow" },
      {
        type: "faq",
        items: [
          {
            question: "What is a domain escrow service?",
            answer: `A third party that holds the buyer's money while a domain changes hands. With ${cite("Escrow.com", "escrowHowItWorks")}, buyer and seller agree the terms, the buyer pays Escrow.com, the seller transfers the domain, and Escrow.com releases the funds once the buyer accepts it or the inspection period ends. Its fee is ${pct(first.ratePct)}, ${usd(first.minFee, true)} minimum, up to ${usd(first.upTo)}.`,
          },
          {
            question: "Who pays the escrow fee, the buyer or the seller?",
            answer: `Whoever the parties agree: ${cite("Escrow.com", "escrowWhoPays")} supports buyer pays, seller pays or a 50/50 split. The buyer's share is added to the payment and the seller's is deducted from the payout. If the buyer rejects the domain or the deal is cancelled after funding, the buyer pays the whole fee.`,
          },
          {
            question: "Is a push safer than a transfer between registrars?",
            answer: `Neither is safer by itself; they suit different cases. A push keeps the domain at the same registrar and works during a ${I.lockAfterChangeOfRegistrantDays.value}-day transfer lock, but the buyer needs an account there and updating the owner details afterwards can start a new lock. A registrar transfer moves it to the buyer's registrar, needs the authorization code and is blocked during the lock.`,
          },
          {
            question: "When does the 60-day lock not apply after buying a domain?",
            answer: `When the owner opted out before the change of registrant, or when the domain moves to the buyer's registrar before the owner details change, the order the policy advises. After a push, updating the registrant to the buyer is itself a change of registrant, so a new lock applies unless the buyer opts out first.`,
          },
          {
            question: "Does escrow confirm the seller really owns the domain?",
            answer: `No. Escrow.com holds the money and checks that the domain arrives, but it says ownership, lien and trademark searches are not services it provides. Compare the registrar and dates in ${cite("ICANN Lookup", "icannLookup")} with what the seller tells you, and ask the seller to prove control before funding.`,
          },
        ],
      },
    ],
  }),
};
