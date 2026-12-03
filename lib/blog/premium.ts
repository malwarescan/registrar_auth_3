import { FACTS } from "./facts";
import { escrowFee, maxPriceUnder } from "./escrow";

const P = FACTS.premium;
const round2 = (n: number) => Math.round(n * 100) / 100;

/** Who pays the Escrow.com fee on an aftermarket purchase: the buyer alone, half, or none (marketplace checkout). */
export type EscrowShare = 1 | 0.5 | 0;

/** Cumulative cost of an aftermarket name: the price once, the buyer's share of the escrow fee, then standard renewals. */
export function aftermarketCost(price: number, years: number, renewal: number, share: EscrowShare): number {
  const fee = share === 0 ? 0 : escrowFee(price) * share;
  return round2(price + fee + (years - 1) * renewal);
}

/** Cumulative cost of a registry premium whose renewals are at the TLD's uniform price (the section 2.10(c) default). */
export function registryOneTimeCost(price: number, years: number, renewal: number): number {
  return round2(price + (years - 1) * renewal);
}

/** Cumulative cost of a registry premium that renews at its premium price (allowed only when disclosed and agreed). */
export function registryRecurringCost(price: number, years: number): number {
  return round2(price * years);
}

/**
 * The highest one-time aftermarket .com price (buyer pays the whole Escrow.com fee, then standard renewals) whose
 * cost over the horizon stays at or under a recurring registry premium of `perYear` for the same horizon.
 */
export function aftermarketEquivalent(perYear: number, years: number, renewal: number): number {
  return maxPriceUnder(round2(perYear * years - (years - 1) * renewal));
}

/** Every number the premium post computes, recomputed from the facts (used by scripts/qa-blog.tsx). */
export function premiumComputed(): number[] {
  const price = P.examplePrice.value;
  const years = P.horizonYears.value;
  const com = P.nsRenew.com;
  const tech = P.nsRenew.tech;
  const out: number[] = [escrowFee(price), escrowFee(price) / 2, round2((years - 1) * com), round2((years - 1) * tech)];
  for (const y of P.checkpointYears.value) {
    out.push(aftermarketCost(price, y, com, 1), aftermarketCost(price, y, com, 0.5), aftermarketCost(price, y, com, 0));
    out.push(registryOneTimeCost(price, y, tech), registryRecurringCost(price, y), round2(y * com));
  }
  for (const point of P.radixPricePoints.value) {
    const total = registryRecurringCost(point.perYear, years);
    const eq = aftermarketEquivalent(point.perYear, years, com);
    out.push(total, eq, escrowFee(eq), round2(total - (years - 1) * com));
  }
  out.push(P.radixPricePoints.value.reduce((n, pt) => n + pt.registrations, 0));
  const diff = round2(tech - com);
  out.push(diff, round2((years - 1) * diff), round2(registryOneTimeCost(price, years, tech) - aftermarketCost(price, years, com, 1)));
  out.push(round2((price * FACTS.escrow.cardOrPaypalExtraPct.value) / 100));
  return out.map(round2);
}

/** Per illustrative advertiser spend: what an AdSense publisher receives, by buying platform (parking post). */
export function adsensePublisherShare(spend: number, pct: number): number {
  return round2((spend * pct) / 100);
}
