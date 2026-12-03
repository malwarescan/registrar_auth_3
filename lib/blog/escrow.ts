import { FACTS } from "./facts";

export type EscrowTier = (typeof FACTS.escrow.tiers)[number];

const round2 = (n: number) => Math.round(n * 100) / 100;

/** The Escrow.com USD tier a domain price falls in (null above the published tiers). */
export function escrowTier(price: number): EscrowTier | null {
  return FACTS.escrow.tiers.find((tier) => price <= tier.upTo) ?? null;
}

/** Escrow.com standard fee: the tier's percentage of the price, or the tier minimum if that is higher. */
export function escrowFee(price: number): number {
  const tier = escrowTier(price);
  if (!tier) throw new Error(`No published tier for ${price}`);
  return round2(Math.max((price * tier.ratePct) / 100, tier.minFee));
}

/** Domain Concierge fee: the concierge percentage, with the published minimum where one exists. */
export function conciergeFee(price: number): number {
  const tier = escrowTier(price);
  if (!tier) throw new Error(`No published tier for ${price}`);
  return round2(Math.max((price * tier.conciergePct) / 100, tier.conciergeMin ?? 0));
}

/** The price at which a tier's percentage starts to exceed its minimum fee. */
export function minimumFeeCeiling(tier: EscrowTier): number {
  return round2(tier.minFee / (tier.ratePct / 100));
}

/**
 * The highest whole-cent asking price at which price + the buyer-paid standard escrow fee (unrounded) stays at
 * or under a budget.
 */
export function maxPriceUnder(budget: number): number {
  let lo = 0;
  let hi = Math.min(budget, FACTS.escrow.tiers[FACTS.escrow.tiers.length - 1].upTo);
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const tier = escrowTier(mid)!;
    if (mid + Math.max((mid * tier.ratePct) / 100, tier.minFee) <= budget) lo = mid;
    else hi = mid;
  }
  return Math.floor(lo * 100) / 100;
}
