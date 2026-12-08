import { escrowDirectTotal, escrowHeldPlanTotal, escrowHoldingMinimumCeiling, escrowHoldingFee, escrowHoldingPerMonth, forfeitedOnFinalMissed, installment, sedoBrokerTotal, sedoExpressFee } from "../buying";
import { buyerCost } from "../brokers";
import { FACTS, cite, fmtDate, pct, usd } from "../facts";
import type { BlogPost } from "../types";

const B = FACTS.buying;
const E = FACTS.escrow;
const I = FACTS.icann;
const first = E.tiers[0];
const second = E.tiers[1];
const ESCROW_POST = "/blog/paying-for-a-domain-through-escrow";
const ROUTE_POST = "/blog/domain-taken-which-route-to-take";
const round2 = (n: number) => Math.round(n * 100) / 100;

export const buyListedDomainPost: BlogPost = {
  slug: "buy-listed-domain-buy-now-lease-to-own-or-broker",
  title: "Buying a listed domain: pay in full, lease-to-own or a broker, with the total each costs and what a missed payment loses",
  description:
    "How to buy a domain that is listed for sale: pay the full price at checkout or through escrow, spread it with a marketplace lease-to-own plan or an Escrow.com holding plan, or hire a buyer-side broker. Each route's total on a $2,000 and a $10,000 name, how fast the domain arrives, and what a missed installment costs.",
  archetype: "explainer_guide",
  primaryChannel: "seo_aeo",
  datePublished: "2026-12-04",
  status: "approved",
  approval: { by: "site owner (in chat: \"approve all deploy everything\")", date: "2026-12-04" },
  critic: { date: "2026-12-05", passes: 6, result: "clean on pass 6 (pass 1: 9 findings, pass 2: 3, pass 3: 3, pass 4: 3, pass 5: 3; all fixed: source dates, Atom refund and lock conditions, a mislabelled cost column, the spreading-cost break-even reframed, Sedo broker fee timing)" },
  evidence: {
    trigger:
      "Searchers ask how lease-to-own domains work, what a broker charges a buyer and how fast each marketplace delivers; the answers they get explain the idea but don't add up the total each route costs or say what a missed installment loses.",
    numbers: [
      { label: "Example agreed prices used in the cost tables", value: "$2,000", source: "Illustrative input (data/blog-facts.json buying.examplePrices); fees computed in lib/blog/buying.ts", date: "2026-12-04" },
      { label: "Second example agreed price", value: "$10,000", source: "Illustrative input (data/blog-facts.json buying.examplePrices); fees computed in lib/blog/buying.ts", date: "2026-12-04" },
    ],
    rejectedAlternatives: [
      { option: "Rank marketplaces by buyer reviews", why: "Review scores are opinion, not an official term; the post compares the published terms instead." },
      { option: "Say whether a listed price is fair or worth paying", why: "That is valuation advice; the post prices each route on the same agreed price and leaves the price to the buyer." },
      { option: "Quote Saw.com's buyer brokerage fee from a third-party page", why: "Saw.com's own site returned HTTP 403 on 4 December 2026; its fee schedule loaded on 8 December 2026 and is cited directly instead." },
    ],
    artifacts: ["data/blog-facts.json", "lib/blog/buying.ts", "citations/tld_hubs/analysis/namemog-buy-listed-2026-12-04/manifest.jsonl"],
  },
  build: () => {
    const [small, large] = B.examplePrices.value;
    const months = B.planMonths.value;
    const year = months[1];
    const two = months[2];
    const ft = B.afternicFastTransfer;
    const lto = B.afternicLto;
    const atomMissed = B.atomPlanMissed;
    const holding = B.escrowHolding;
    const broker = B.sedoBuyerBrokerage;
    const express = B.sedoExpressFee;
    const disc = B.afternicLtoSellerDiscount.tiers;
    const checked = fmtDate(FACTS.sources.atomPaymentPlanTerms.checked);
    return {
      sources: [
        "afternicFastTransferBuy", "afternicLeaseToOwn", "afternicBroker", "afternicHelp",
        "atomBuyerTransfer", "atomBuyerTerms", "atomPaymentPlan", "atomPaymentPlanTerms", "atomInstallmentOption",
        "sedoBuyerCost", "sedoCost", "sedoBrokerTransfer", "sedoBrokerService", "godaddyBroker", "sawFeeSchedule", "sedoBrokerPage", "sedoPriceList", "dynadotBuyBroker", "atomBroker",
        "escrowHoldingFees", "escrowFees", "escrowTransferTime", "escrowInspection", "icannTransferPolicy", "icannBoardTransfer", "gnsoTprReport",
      ],
      blocks: [
        {
          type: "p",
          text: `Pay a listed domain's price in full when you can: on a ${usd(small)} name, ${cite("Sedo's", "sedoBuyerCost")} marketplace checkout costs the buyer ${usd(small)} paid by bank transfer (${usd(round2(small + sedoExpressFee(small)))} by card, PayPal or Alipay) and a private sale paid in full through Escrow.com ${usd(escrowDirectTotal(small))}, against ${usd(escrowHeldPlanTotal(small, year))} spread over a ${year}-month ${cite("Escrow.com holding plan", "escrowHoldingFees")} when the buyer pays every fee. Spread the price only if every installment is certain: on an ${cite("Atom payment plan", "atomPaymentPlanTerms")}, a payment still unpaid ${atomMissed.graceDays} days after it is due cancels the plan, so missing the last of ${year} installments on ${usd(small)} forfeits ${usd(forfeitedOnFinalMissed(small, year), true)} and the domain (no down payment, before any administrative fee Atom may add on plans of ${B.atomPlanCharge.adminFeeFromMonths} months or more). Spreading an agreed price through an Escrow.com holding plan adds ${usd(holding.minPerMonth)} a month on any name up to ${usd(escrowHoldingMinimumCeiling())}, so at the same agreed price a ${year}-month plan costs ${usd(escrowHoldingFee(small, year))} more than paying in full: ${pct(round2((escrowHoldingFee(small, year) / small) * 100))} of a ${usd(small)} price and ${pct(round2((escrowHoldingFee(large, year) / large) * 100))} of a ${usd(large)} price, while hiring Sedo's buyer-side broker to negotiate the price is a separate cost: ${pct(broker.pct)} plus ${usd(broker.serviceFee)}, ${usd(sedoBrokerTotal(small))} in total on ${usd(small)}; the ${pct(broker.pct)} is owed only if a sales agreement is reached, the ${usd(broker.serviceFee)} even if none is.`,
        },

        { type: "h2", id: "answer-by-situation", text: "Answer by situation" },
        {
          type: "table",
          caption: `Pick the row that matches the listing and your budget. Costs use example agreed prices of ${usd(small)} and ${usd(large)}; terms were read on each marketplace's own pages on ${checked}.`,
          columns: ["Your situation", "What to do", "Why (sourced)", "Check first"],
          rows: [
            [
              "The name has a Buy Now price and you can pay it in full",
              `Buy at the marketplace checkout. Cost: the price; Sedo charges nothing more unless you pay by card, PayPal or Alipay above ${usd(express.over)} (a ${pct(express.pct)} express fee: ${usd(sedoExpressFee(small))} on ${usd(small)}), though Sedo notes that the buyer's registrar will most likely bill a year's registration after the transfer and that most banks charge to send a wire. Afternic's buyer-side fee is ${B.afternicBuyerBrokerFee.value}.`,
              `Afternic transfers a Fast Transfer domain "to the buyer instantly" (${cite("Fast Transfer", "afternicFastTransferBuy")}); Atom typically delivers within a few hours of verifying payment (${cite("Atom transfer process", "atomBuyerTransfer")}), or a few days when the name has to be transferred in from another registrar (${cite("Atom buyer terms", "atomBuyerTerms")}).`,
              `If you need the domain immediately, ask Afternic or the seller whether the listing is a Fast Transfer name before paying: sellers opt in, and only names in ${ft.tlds} extensions (.com, .net, .org, .io and others), priced under ${usd(ft.maxPrice)}, registered ${ft.minDays}+ days at a supported registrar and not within ${ft.expiryDays} days of expiry or under a ${ft.lockDays}-day lock qualify. Other listings are Standard Network sales the seller transfers; how a buyer can see the setting on a listing is ${B.afternicFastTransferBuyerVisible.value}. At Atom a purchase is non-refundable: a same-day refund with a ${pct(B.atomRefund.cancelFeePct)} fee may be possible on an outright purchase whose transfer hasn't started, and negotiated deals are final (${cite("Atom buyer terms", "atomBuyerTerms")}).`,
            ],
            [
              "You agreed a price directly with the owner, with no marketplace checkout",
              `Pay through escrow (the steps are in [the escrow walkthrough](${ESCROW_POST})). Cost: ${usd(escrowDirectTotal(small))} on ${usd(small)} and ${usd(escrowDirectTotal(large))} on ${usd(large)} if you pay the whole Escrow.com fee.`,
              `Escrow.com charges ${pct(first.ratePct)} (${usd(first.minFee)} minimum) up to ${usd(first.upTo)} and ${pct(second.ratePct)} up to ${usd(second.upTo)} (${cite("fees", "escrowFees")}); its transfer step takes ${E.transferTime.value} (${cite("FAQ", "escrowTransferTime")}).`,
              "Who pays the escrow fee (buyer, seller or 50/50), and whether the transfer is a push or a registrar transfer.",
            ],
            [
              "The listing offers monthly payments and you can't pay in full",
              `Take the marketplace's plan. Cost at Atom: the price split monthly (${usd(installment(small, year), true)} a month for ${year} months on ${usd(small)}, assuming no down payment, which Atom's terms allow "if applicable"), plus a possible administrative fee on plans of ${B.atomPlanCharge.adminFeeFromMonths} months or more (amount ${B.atomPlanCharge.adminFeeAmount}). At Afternic: the price plus "applicable fees" (${B.afternicLtoBuyerFees.value}) over a term of up to ${lto.maxMonths} months, capped by the maximum the seller sets.`,
              `Atom gives ${atomMissed.graceDays} days to pay a failed installment, then cancels the plan and keeps earlier payments (${cite("Atom buyer terms", "atomPaymentPlanTerms")}). Afternic keeps the domain "in a locked state" until the last payment (${cite("Lease to Own", "afternicLeaseToOwn")}).`,
              `The monthly amount shown at setup (Atom includes any fee in it), and that you can cover every installment: at Atom a missed one forfeits what you paid; Afternic's terms are Not verified. If an Atom listing shows no plan, Atom says its support can ask the seller to allow one (${cite("Atom", "atomInstallmentOption")}).`,
            ],
            [
              "The owner agrees to installments but the name isn't on a marketplace plan",
              `Use an Escrow.com domain holding plan. Cost: the price, the escrow fee and a Holding Fee of at least ${usd(holding.minPerMonth)} a month: ${usd(escrowHeldPlanTotal(small, year))} on ${usd(small)} over ${year} months and ${usd(escrowHeldPlanTotal(large, two))} on ${usd(large)} over ${two} months, if you pay every fee.`,
              `Lease with Purchase is "${pct(holding.pct)} of the domain value OR minimum of ${usd(holding.minPerMonth)}" times the months, for ${E.holdingTerm.value} (${cite("Escrow.com domain holding", "escrowHoldingFees")}).`,
              `The Domain Holding Agreement's missed-payment terms (the public page doesn't state them), and who pays the Holding Fee.`,
            ],
            [
              "The name isn't listed, or you want someone else to negotiate",
              `Hire a buyer-side broker (choosing between broker, backorder and other routes is covered in [the taken-domain route post](${ROUTE_POST})). Cost at Sedo, if it approves your brokerage application and a deal is reached: the agreed price plus ${pct(broker.pct)} plus a ${usd(broker.serviceFee)} service fee, ${usd(sedoBrokerTotal(small))} on ${usd(small)}; the ${usd(broker.serviceFee)} is kept if no deal is reached.`,
              `Sedo's ${cite("buyer cost FAQ", "sedoBuyerCost")} states the ${pct(broker.pct)} and the non-refundable ${usd(broker.serviceFee)}. Other brokers' terms: Dynadot ${pct(FACTS.brokers.dynadotBuyer.pct)} (${usd(FACTS.brokers.dynadotBuyer.minCommission)} minimum) plus a ${usd(FACTS.brokers.dynadotBuyer.fee)} fee (${cite("Dynadot", "dynadotBuyBroker")}), Atom ${pct(FACTS.brokers.atomBuyer.pct)} plus ${usd(FACTS.brokers.atomBuyer.startFee)} (${cite("Atom", "atomBroker")}), Saw.com ${pct(FACTS.brokers.sawBuyer.pct)} plus a ${usd(FACTS.brokers.sawBuyer.consultFee)} consultative fee with a minimum of ${usd(FACTS.brokers.sawBuyer.minCommission)} plus that fee (${cite("Saw.com fee schedule", "sawFeeSchedule")}), which is ${usd(buyerCost.saw(small))} on ${usd(small)} against Sedo's ${usd(round2(sedoBrokerTotal(small) - small))}; GoDaddy's broker fee is Not verified (its page returned HTTP 403 on ${checked}).`,
              `Any minimum price for the broker service: Sedo's ${cite("broker page", "sedoBrokerPage")} states none, and its ${cite("price list", "sedoPriceList")} charges no minimum fee on .com.`,
            ],
          ],
        },

        { type: "h2", id: "what-you-need-to-decide", text: "What you need to decide" },
        {
          type: "list",
          items: [
            "**Whether you can pay the full price now.** Every payment plan below either adds fees or puts what you have paid at risk if one installment is missed.",
            "**Where the name is listed.** A marketplace checkout (Afternic, Atom, Sedo) carries that marketplace's terms; a price agreed by email with the owner needs escrow; an unlisted name needs outreach or a broker.",
            "**How soon you need control of the domain.** Instant at Afternic for Fast Transfer names; at Atom within hours if the name is already at Atom's registrar, typically a few days if it is transferred in; from minutes to weeks through escrow; on an Atom or Afternic plan, you can point the domain at your site but it stays locked until the last payment; whether you can use it during an Escrow.com hold is set by the Domain Holding Agreement (Not verified).",
            "**What happens if you stop paying.** Atom's terms state it; Afternic's buyer terms and Escrow.com's holding agreement terms are not on a public page we could read.",
            `**Out of scope here:** marketplace reviews and ratings, and whether a listed price is fair. This post compares the terms each marketplace publishes; how escrow protects a payment step by step is in [the escrow walkthrough](${ESCROW_POST}).`,
          ],
        },

        { type: "h2", id: "walkthrough", text: "Step by step: from a listing to a domain in your account" },
        {
          type: "list",
          ordered: true,
          items: [
            `**Confirm the listing is on the marketplace itself (free, a few minutes).** Buy through the marketplace's own checkout or a link from its site. If the name has no listing, start with [the taken-domain route post](${ROUTE_POST}).`,
            `**Check whether delivery is instant (free, a minute).** At Afternic, a sale of a Fast Transfer name moves "to the buyer instantly"; other Afternic listings are Standard Network sales the seller transfers by hand (time ${B.afternicStandardTransferTime.value}). At Atom, a name registered elsewhere is transferred in, which "typically takes a few days" (${cite("Atom buyer terms", "atomBuyerTerms")}).`,
            `**Price every route on the same agreed price (5 minutes).** Use the tables below: on ${usd(large)}, ${usd(escrowDirectTotal(large))} through ${cite("escrow", "escrowFees")}, ${usd(sedoBrokerTotal(large))} with ${cite("Sedo's buyer brokerage", "sedoBuyerCost")}, ${usd(escrowHeldPlanTotal(large, two))} on a ${two}-month ${cite("Escrow.com holding plan", "escrowHoldingFees")}.`,
            `**Before a plan's first payment, read its missed-payment and cancellation terms (free, 10 minutes).** ${cite("Atom's payment plan terms", "atomPaymentPlanTerms")}: ${atomMissed.graceDays} days to fix a failed payment, cancellation by email at least ${B.atomPlanCancel.noticeHours} hours before the next one, and no refund of installments paid. A claim such as a UDRP complaint must be reported within ${B.atomPlanClaims.businessDays} business days and does not stop the payments.`,
            `**Pay through the checkout or escrow, never by wire to the seller (the fee in the tables).** If Atom can't get a plan's domain into its own registrar account within ${B.atomPlanNotSecured.businessDays} business days of the first payment, it refunds that payment in full (${cite("Atom payment plan terms", "atomPaymentPlanTerms")}), and if the seller fails to complete the transfer, Atom refunds what it received, on a plan or an outright purchase (${cite("Atom buyer terms", "atomBuyerTerms")}).`,
            `**After delivery, expect a ${I.lockAfterChangeOfRegistrantDays.value}-day transfer lock (${I.lockAfterChangeOfRegistrantDays.value} days).** ICANN's ${cite("Transfer Policy", "icannTransferPolicy")} locks a domain against moving registrars for ${I.lockAfterChangeOfRegistrantDays.value} days after a change of registrant unless the previous owner opted out, and if the domain reached you by a transfer between registrars, your registrar may also refuse a further transfer for ${I.mayDenyAfterTransferDays.value} days after it. Atom says it may release its ${B.atomLock.days}-day lock on request, unless the registry requires it or Atom sees a security concern; the lock doesn't stop you using the domain or updating its DNS.`,
          ],
        },

        { type: "h2", id: "total-cost", text: "What each route costs on a $2,000 and a $10,000 name" },
        {
          type: "p",
          text: `Totals assume the buyer pays every fee, is in the US or pays by a method without a surcharge (${cite("Escrow.com", "escrowFees")} adds ${usd(E.intlWireBuyerFee.value)} for a buyer outside the US paying by international wire, and card fees are listed below), and makes no down payment; they exclude any administrative fee on Atom plans of ${B.atomPlanCharge.adminFeeFromMonths} months or more and any renewal needed to keep the registration running through an Escrow.com hold, which Escrow.com makes the parties' responsibility. Escrow.com's Holding Fee is ${pct(holding.pct)} of the value a month with a ${usd(holding.minPerMonth)} minimum, so the minimum applies to any name up to ${usd(escrowHoldingMinimumCeiling())}.`,
        },
        {
          type: "table",
          caption: `Total paid for the domain by route, at two example agreed prices. Computed from ${cite("Sedo's buyer cost FAQ", "sedoBuyerCost")}, ${cite("Escrow.com's fees", "escrowFees")} and ${cite("holding fees", "escrowHoldingFees")}, ${cite("Atom's payment plan terms", "atomPaymentPlanTerms")} and ${cite("payment plan page", "atomPaymentPlan")}, and ${cite("Afternic's Lease to Own page", "afternicLeaseToOwn")}.`,
          columns: ["Route", `On ${usd(small)}`, `On ${usd(large)}`, "What protects the buyer"],
          rows: [
            ["Sedo standard marketplace, paid in full", usd(small), usd(large), "The buyer pays Sedo the agreed price; the seller pays the commission."],
            [`Same, paid by card, PayPal or Alipay at Sedo (${pct(express.pct)} express payment fee on amounts over ${usd(express.over)}; Sedo doesn't say whether it applies to the whole amount, so it is computed here on the whole amount)`, usd(round2(small + sedoExpressFee(small))), usd(round2(large + sedoExpressFee(large))), "As above."],
            ["Private seller, paid in full through Escrow.com", usd(escrowDirectTotal(small)), usd(escrowDirectTotal(large)), "Escrow.com holds the money until the buyer accepts the domain."],
            [`Sedo buyer-side brokerage (${pct(broker.pct)} plus ${usd(broker.serviceFee)})`, usd(sedoBrokerTotal(small)), usd(sedoBrokerTotal(large)), `Sedo facilitates the payment and the domain transfer once a deal is agreed (${cite("Sedo broker FAQ", "sedoBrokerTransfer")}); the ${usd(broker.serviceFee)} is kept if no deal is reached.`],
            ...months.map((m) => [
              `Escrow.com holding plan, ${m} months`,
              usd(escrowHeldPlanTotal(small, m)),
              usd(escrowHeldPlanTotal(large, m)),
              "Escrow.com holds the domain and passes each payment to the seller; the domain moves to the buyer after the last payment.",
            ]),
            [`Atom payment plan, under ${B.atomPlanCharge.adminFeeFromMonths} months`, `${usd(small)} (no added charge in most cases, per Atom)`, `${usd(large)} (no added charge in most cases, per Atom)`, `Atom holds the domain until the last payment; ${atomMissed.graceDays} days to fix a failed payment, then everything paid is forfeited.`],
            [`Atom payment plan, ${B.atomPlanCharge.adminFeeFromMonths} months or more`, `${usd(small)} plus an administrative fee (${B.atomPlanCharge.adminFeeAmount})`, `${usd(large)} plus an administrative fee (${B.atomPlanCharge.adminFeeAmount})`, "As above."],
            [`Afternic Lease to Own, up to ${lto.maxMonths} months`, `${usd(small)} plus applicable fees (${B.afternicLtoBuyerFees.value})`, `${usd(large)} plus applicable fees (${B.afternicLtoBuyerFees.value})`, `The domain stays locked until paid; missed-payment terms ${B.afternicLtoMissedPayment.value}.`],
          ],
        },
        {
          type: "table",
          caption: `Payment plans side by side: the monthly installment, the ${cite("Escrow.com holding", "escrowHoldingFees")} total (with the ${cite("escrow fee", "escrowFees")}), and what an ${cite("Atom", "atomPaymentPlanTerms")} buyer forfeits if the final installment goes unpaid past the ${atomMissed.graceDays}-day grace period.`,
          columns: ["Price and plan length", "Monthly installment (no down payment)", "Escrow.com holding plan total", "Added to the price (escrow fee plus Holding Fee)", "Atom plan: paid and forfeited if the final installment is missed (no down payment, before any administrative fee)"],
          rows: B.examplePrices.value.flatMap((price) =>
            months.map((m) => [
              `${usd(price)} over ${m} months`,
              usd(installment(price, m), true),
              usd(escrowHeldPlanTotal(price, m)),
              `${usd(round2(escrowHeldPlanTotal(price, m) - price))} (${pct(round2(((escrowHeldPlanTotal(price, m) - price) / price) * 100))} of the price)`,
              usd(forfeitedOnFinalMissed(price, m), true),
            ])
          ),
        },
        { type: "h2", id: "threshold", text: "What spreading an agreed price costs, month by month" },
        {
          type: "p",
          text: `Once a price is agreed with an owner, the choice is to pay it in full through escrow or spread it through an Escrow.com holding plan, whose Lease with Purchase Holding Fee is the larger of ${pct(holding.pct)} of the domain value and ${usd(holding.minPerMonth)} for each month, so on any name up to ${usd(escrowHoldingMinimumCeiling())} spreading costs ${usd(holding.minPerMonth)} times the months, on top of the escrow fee paid either way. At the same agreed price, paying in full saves that Holding Fee, and a plan costs less only if the owner takes a lower price for installments than for full payment, by more than ${usd(holding.minPerMonth)} times the months; if the owner asks more for installments, add the difference to the plan's cost. Inputs: Escrow.com's ${cite("fee schedule", "escrowFees")} and ${cite("domain holding page", "escrowHoldingFees")}, read on ${checked}; the buyer pays every fee.`,
        },
        {
          type: "table",
          caption: `Cost of spreading an agreed price through an Escrow.com holding plan, computed from ${cite("Escrow.com's holding fees", "escrowHoldingFees")} (read on ${fmtDate(FACTS.sources.escrowHoldingFees.checked)}).`,
          columns: ["Agreed price and plan length", "Holding Fee a month", "Holding Fee in total", "Share of the price", "Saved by paying in full at the same price"],
          rows: B.examplePrices.value.flatMap((price) =>
            months.map((m) => [
              `${usd(price)} over ${m} months`,
              usd(escrowHoldingPerMonth(price)),
              usd(escrowHoldingFee(price, m)),
              pct(round2((escrowHoldingFee(price, m) / price) * 100)),
              usd(escrowHoldingFee(price, m)),
            ])
          ),
        },
        {
          type: "p",
          text: `Because ${cite("Escrow.com's", "escrowHoldingFees")} ${usd(holding.minPerMonth)} monthly minimum doesn't scale with price, spreading costs ${pct(round2((holding.minPerMonth / small) * 100))} of a ${usd(small)} price for every month and ${pct(round2((holding.minPerMonth / large) * 100))} of a ${usd(large)} price. Where a marketplace listing offers an Atom plan under ${B.atomPlanCharge.adminFeeFromMonths} months, which adds no charge in most cases, the plan's cost is the forfeiture risk, not a fee. Sedo's buyer-side brokerage (${usd(sedoBrokerTotal(small))} on ${usd(small)}) is not an alternative to either: it is the cost of having someone negotiate the price; the ${pct(broker.pct)} is owed only if a sales agreement is reached, and the ${usd(broker.serviceFee)} service fee even if none is.`,
        },

        { type: "h2", id: "common-wrong-answer", text: "A common wrong answer: \"Sedo's broker fee is 15%\" (or \"15% to 20%\")" },
        {
          type: "p",
          text: `Read side by side, Sedo's help pages seem to give its brokerage commission as either ${pct(B.sedoSellerBrokerage.pct)} or ${pct(broker.pct)}, but they cover different sides of the deal. The ${pct(B.sedoSellerBrokerage.pct)} is on the page about selling: "Should you sell a domain using our brokerage service, the commission fee is ${pct(B.sedoSellerBrokerage.pct)}" (${cite("Sedo seller cost FAQ", "sedoCost")}). A buyer who hires Sedo's buyer-side broker pays ${pct(broker.pct)} on top of the agreed price plus a ${usd(broker.serviceFee)} service fee that is kept if no deal is reached (${cite("Sedo buyer cost FAQ", "sedoBuyerCost")}). On ${usd(large)}, the ${pct(B.sedoSellerBrokerage.pct)} figure would put the buyer's total at ${usd(round2(large * (1 + B.sedoSellerBrokerage.pct / 100)))}; Sedo's buyer terms give ${usd(sedoBrokerTotal(large))}, ${usd(round2(sedoBrokerTotal(large) - large * (1 + B.sedoSellerBrokerage.pct / 100)))} more.`,
        },
        {
          type: "p",
          text: `Other brokers charge differently: ${cite("Dynadot", "dynadotBuyBroker")} and ${cite("Atom", "atomBroker")} take ${pct(FACTS.brokers.atomBuyer.pct)} plus a fixed fee, ${cite("Saw.com", "sawFeeSchedule")} ${pct(FACTS.brokers.sawBuyer.pct)} plus a ${usd(FACTS.brokers.sawBuyer.consultFee)} consultative fee with a minimum of ${usd(FACTS.brokers.sawBuyer.minCommission)} plus that fee, while ${cite("GoDaddy's", "godaddyBroker")} and ${cite("Afternic's", "afternicBroker")} buyer-side rates are Not verified, so Sedo's ${pct(broker.pct)} is one broker's published rate, not a market rate.`,
        },

        { type: "h2", id: "what-would-change-this-answer", text: "What would change this answer" },
        {
          type: "list",
          items: [
            `**Afternic publishes its buyer fees.** The Lease to Own total is the price "plus applicable fees", and the ${cite("Help Center", "afternicHelp")} renders only with JavaScript, so those fees and the missed-payment rule are ${B.afternicLtoBuyerFees.value}. Sellers get a commission discount of ${pct(disc[1].pct)}, ${pct(disc[2].pct)} or ${pct(disc[3].pct)} on terms of ${disc[1].from}–${disc[1].to}, ${disc[2].from}–${disc[2].to} or ${disc[3].from}–${disc[3].to} months, which the page says does not change if the buyer pays off early.`,
            `**An Atom plan of ${B.atomPlanCharge.adminFeeFromMonths} months or more.** Atom says "a small administrative fee may apply"; its amount is ${B.atomPlanCharge.adminFeeAmount}, but it is included in the monthly amount shown before you commit. Some Atom names offer plans up to ${B.atomPlanLength.commonMonths} months and others ${B.atomPlanLength.extendedMonths} months or more; the seller decides whether a plan is offered at all (${cite("Atom", "atomInstallmentOption")}).`,
            `**Paying by card or PayPal.** ${cite("Sedo", "sedoBuyerCost")} adds ${pct(express.pct)} above ${usd(express.over)}; ${cite("Escrow.com", "escrowFees")} adds ${pct(E.cardOrPaypalExtraPct.value)} on card or PayPal and offers them only up to ${usd(E.cardOrPaypalMaxAmount.value)}.`,
            `**Changes during an Escrow.com holding plan.** At ${cite("Escrow.com", "escrowHoldingFees")}, each change to the agreed payment schedule costs ${usd(B.escrowHoldingChangeFees.scheduleChange)} and each request for administrative changes to the held domain ${usd(B.escrowHoldingChangeFees.dnsAdmin)}, on top of the totals above.`,
            `**Broker terms elsewhere.** GoDaddy's buyer brokerage fee and Sedo's broker minimum are Not verified; the broker add-on above is computed on the agreed price, and no official page we read states how much a broker lowers it.`,
            `**ICANN's revised Transfer Policy.** The ICANN Board adopted the Transfer Policy Review recommendations on ${fmtDate(I.boardAdoptedTransferRecs.value)} (${cite("resolution", "icannBoardTransfer")}); recommendation ${I.corLockRemoved.recommendation} of the ${cite("GNSO final report", "gnsoTprReport")} removes the ${I.lockAfterChangeOfRegistrantDays.value}-day lock after a change of registrant, and recommendations 3 and 18 set a ${I.newLockHours.value}-hour (${I.newLockHours.days}-day) restriction on moving registrars after a registration and after a transfer. The effective date is ${I.newPolicyEffectiveDate.value}.`,
          ],
        },

        { type: "h2", id: "questions", text: "Questions about buying a listed domain" },
        {
          type: "faq",
          items: [
            {
              question: "How does lease-to-own work for a domain name, and can I use the domain before it is paid off?",
              answer: `You pay in monthly installments and the domain transfers after the last one. Afternic allows terms up to ${lto.maxMonths} months, as the seller sets, and says buyers "can immediately start using the domain" while it stays locked. Atom holds the domain in its own account, lets most buyers update DNS after the first payment, and forbids selling or listing it during the plan.`,
            },
            {
              question: "What happens if I miss a lease-to-own payment?",
              answer: `At Atom, a failed payment gives you ${atomMissed.graceDays} days to pay another way; after that the plan is canceled, every installment paid is forfeited and the domain is relisted. Missing the last of ${year} payments on ${usd(small)} loses ${usd(forfeitedOnFinalMissed(small, year), true)} with no down payment. Losing the domain to a UDRP claim doesn't end Atom's payments either. Afternic's and Escrow.com's missed-payment terms are Not verified.`,
            },
            {
              question: "What percentage does a domain broker charge a buyer, and who pays it?",
              answer: `At ${cite("Sedo", "sedoBuyerCost")} the buyer pays it: ${pct(broker.pct)} of the agreed price on top of the price, plus a ${usd(broker.serviceFee)} service fee that is non-refundable if no deal is reached. On ${usd(large)} that is ${usd(sedoBrokerTotal(large))} in total. Sedo's ${pct(B.sedoSellerBrokerage.pct)} is the seller's rate. Dynadot and Atom charge ${pct(FACTS.brokers.atomBuyer.pct)} plus a fixed fee, Saw.com ${pct(FACTS.brokers.sawBuyer.pct)} plus ${usd(FACTS.brokers.sawBuyer.consultFee)} (${usd(FACTS.brokers.sawBuyer.minCommission + FACTS.brokers.sawBuyer.consultFee)} minimum); GoDaddy's and Afternic's are Not verified.`,
            },
            {
              question: "Can a domain be leased without buying it?",
              answer: `Yes, if the owner agrees to a lease; Escrow.com's Lease Only holding can hold the domain for it: ${pct(B.escrowLeaseOnly.pct)} of the domain value or at least ${usd(B.escrowLeaseOnly.minPerMonth)} a month, and the domain "would be returned to the Seller at the end of the term". On lease-to-own (Afternic, Atom, or Escrow.com's Lease with Purchase at ${usd(holding.minPerMonth)} a month minimum), the payments buy the domain.`,
            },
            {
              question: "Does a brokered purchase take longer than Buy Now?",
              answer: `Buy Now can be immediate: an Afternic Fast Transfer sale is instant, and Atom typically takes hours if the name is at its registrar, a few days if transferred in. No Sedo page we could read gives a time for a broker's negotiation (Not verified). After a price is agreed, Escrow.com's transfer step takes ${E.transferTime.value}.`,
            },
          ],
        },
      ],
    };
  },
};
