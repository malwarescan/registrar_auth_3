import { FACTS } from "./facts";
import { escrowFee } from "./escrow";

const B = FACTS.buying;
const round2 = (n: number) => Math.round(n * 100) / 100;

/** Equal monthly installment on a plan with no down payment and no fee on top. */
export function installment(price: number, months: number): number {
  return round2(price / months);
}

/** What a buyer has paid, and forfeits, when the final installment of `months` goes unpaid (no down payment). */
export function forfeitedOnFinalMissed(price: number, months: number): number {
  return round2((price * (months - 1)) / months);
}

/** Escrow.com Lease with Purchase Holding Fee: the larger of the percentage and the monthly minimum, times the months. */
export function escrowHoldingFee(price: number, months: number): number {
  return round2(Math.max((price * B.escrowHolding.pct) / 100, B.escrowHolding.minPerMonth) * months);
}

/** The domain value above which the percentage, not the monthly minimum, sets the Holding Fee. */
export function escrowHoldingMinimumCeiling(): number {
  return round2(B.escrowHolding.minPerMonth / (B.escrowHolding.pct / 100));
}

/** Total a buyer pays on an Escrow.com-held plan when the buyer pays the Holding Fee and the whole standard escrow fee. */
export function escrowHeldPlanTotal(price: number, months: number): number {
  return round2(price + escrowFee(price) + escrowHoldingFee(price, months));
}

/** Paying in full through Escrow.com, buyer pays the whole standard fee. */
export function escrowDirectTotal(price: number): number {
  return round2(price + escrowFee(price));
}

/** Sedo buyer-side brokerage: the agreed price, the commission on top and the service fee. */
export function sedoBrokerTotal(price: number): number {
  return round2(price + (price * B.sedoBuyerBrokerage.pct) / 100 + B.sedoBuyerBrokerage.serviceFee);
}

/** Sedo express payment fee for card, PayPal or Alipay (amounts over the threshold only). */
export function sedoExpressFee(price: number): number {
  return price > B.sedoExpressFee.over ? round2((price * B.sedoExpressFee.pct) / 100) : 0;
}

/** Monthly Holding Fee on a Lease with Purchase plan: the larger of the percentage and the minimum. */
export function escrowHoldingPerMonth(price: number): number {
  return round2(Math.max((price * B.escrowHolding.pct) / 100, B.escrowHolding.minPerMonth));
}

/** Every number the buying post computes, recomputed from the facts (used by scripts/qa-blog.tsx). */
export function buyingComputed(): number[] {
  const out: number[] = [escrowHoldingMinimumCeiling()];
  for (const price of B.examplePrices.value) {
    out.push(price, escrowFee(price), escrowDirectTotal(price), sedoBrokerTotal(price), sedoExpressFee(price), round2(price + sedoExpressFee(price)));
    out.push(round2((price * B.sedoBuyerBrokerage.pct) / 100));
    const sellerRate = round2(price * (1 + B.sedoSellerBrokerage.pct / 100));
    out.push(sellerRate, round2(sedoBrokerTotal(price) - sellerRate));
    out.push(escrowHoldingPerMonth(price), round2((B.escrowHolding.minPerMonth / price) * 100));
    for (const months of B.planMonths.value) {
      const fee = escrowHoldingFee(price, months);
      out.push(installment(price, months), forfeitedOnFinalMissed(price, months), fee, escrowHeldPlanTotal(price, months), round2((fee / price) * 100));
      out.push(round2(escrowHeldPlanTotal(price, months) - price), round2(((escrowHeldPlanTotal(price, months) - price) / price) * 100));
      out.push(round2(price - forfeitedOnFinalMissed(price, months)), round2(escrowHeldPlanTotal(price, months) - escrowDirectTotal(price)));
    }
  }
  return out.map(round2);
}
