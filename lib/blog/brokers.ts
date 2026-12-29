import { FACTS } from "./facts";

const K = FACTS.brokers;
const round2 = (n: number) => Math.round(n * 100) / 100;

/** What a buyer pays a broker on top of the agreed price, from each broker's own fee page. */
export const buyerCost = {
  saw: (p: number) => round2(Math.max((p * K.sawBuyer.pct) / 100, K.sawBuyer.minCommission) + K.sawBuyer.consultFee),
  sedo: (p: number) => round2((p * K.sedoBuyer.pct) / 100 + K.sedoBuyer.serviceFee),
  atom: (p: number) => round2(K.atomBuyer.startFee + (p * K.atomBuyer.pct) / 100),
  dynadot: (p: number) => round2(K.dynadotBuyer.fee + Math.max((p * K.dynadotBuyer.pct) / 100, K.dynadotBuyer.minCommission)),
  mediaOptions: (p: number) => round2(Math.max((p * K.mediaOptionsBuyer.pct) / 100, K.mediaOptionsBuyer.minCommission)),
  brannans: (p: number) => round2(K.brannansBuyer.deposit + (p * K.brannansBuyer.pct) / 100),
};

/**
 * GoDaddy's Domain Broker Service (rendered-page capture, 29 December 2026): $99.99 per domain plus 20% of the sale price.
 * Kept out of buyerCost so the six-broker tables on the broker post and answers keep their rows; used by the Saw.com vs GoDaddy
 * head-to-head and the broker and marketplace fee comparison.
 */
export const godaddyBuyerCost = (p: number) => round2(K.godaddyBuyer.fee + (p * K.godaddyBuyer.pct) / 100);

/** What a seller pays a broker out of the sale price. */
export const sellerCost = {
  saw: (p: number) => round2(Math.max((p * K.sawSeller.pct) / 100, K.sawSeller.minCommission)),
  sedo: (p: number) => round2((p * K.sedoSeller.pct) / 100),
  dynadot: (p: number) => round2(Math.max((p * K.dynadotSeller.pct) / 100, K.dynadotSeller.minCommission)),
  mediaOptions: (p: number) => round2(Math.max((p * K.mediaOptionsSeller.pct) / 100, K.mediaOptionsSeller.minCommission)),
  atomPlus: (p: number) => round2((p * FACTS.sell.atomPlusPct.value) / 100),
};

/** The price below which a minimum commission, not the percentage, sets the fee. */
export const minimumCeiling = (min: number, pct: number) => round2(min / (pct / 100));

/**
 * The price below which a broker with a fixed fee plus a flat percentage costs less than Saw.com,
 * while Saw.com's $500 minimum applies (it does at every price these comparisons cross at).
 */
export function cheaperThanSawBelow(fixed: number, pct: number): number {
  return round2((K.sawBuyer.minCommission + K.sawBuyer.consultFee - fixed) / (pct / 100));
}

/** The price below which Saw.com (percentage above its minimum) costs less than MediaOptions' minimum. */
export const sawBelowMediaOptionsMinimum = () => round2((K.mediaOptionsBuyer.minCommission - K.sawBuyer.consultFee) / (K.sawBuyer.pct / 100));

/** Every number the broker post computes, recomputed from the facts (used by scripts/qa-blog.tsx). */
export function brokersComputed(): number[] {
  const out: number[] = [
    minimumCeiling(K.sawBuyer.minCommission, K.sawBuyer.pct),
    minimumCeiling(K.mediaOptionsBuyer.minCommission, K.mediaOptionsBuyer.pct),
    minimumCeiling(K.dynadotBuyer.minCommission, K.dynadotBuyer.pct),
    minimumCeiling(K.sawSeller.minCommission, K.sawSeller.pct),
    minimumCeiling(K.mediaOptionsSeller.minCommission, K.mediaOptionsSeller.pct),
    cheaperThanSawBelow(K.sedoBuyer.serviceFee, K.sedoBuyer.pct),
    cheaperThanSawBelow(K.brannansBuyer.deposit, K.brannansBuyer.pct),
    sawBelowMediaOptionsMinimum(),
    round2(K.sawBuyer.minCommission + K.sawBuyer.consultFee),
    round2(K.atomBuyer.startFee - K.dynadotBuyer.fee),
  ];
  for (const p of K.examplePrices.value) {
    out.push(...Object.values(buyerCost).map((f) => f(p)), ...Object.values(sellerCost).map((f) => f(p)));
    out.push(...Object.values(buyerCost).map((f) => round2(p + f(p))));
    out.push(...Object.values(sellerCost).map((f) => round2(p - f(p))));
    out.push(round2((p * FACTS.brokers.sedoPublicityWaiver.pct) / 100));
  }
  for (const p of FACTS.buying.examplePrices.value) out.push(...Object.values(buyerCost).map((f) => f(p)));
  return out;
}
