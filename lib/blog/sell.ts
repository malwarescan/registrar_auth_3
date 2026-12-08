import { FACTS } from "./facts";
import { escrowFee } from "./escrow";

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Commission on a sale: the percentage of the price, or the minimum commission if that is higher. */
export function commission(price: number, pct: number, minCommission = 0): number {
  return round2(Math.max((price * pct) / 100, minCommission));
}

/** What the seller keeps after the marketplace commission (before any payout-method fee). */
export function netPayout(price: number, pct: number, minCommission = 0): number {
  return round2(price - commission(price, pct, minCommission));
}

/** Atom Premium commission rate for a sale price (FACTS.sell.atomPremiumTiers). */
export function atomPremiumPct(price: number): number {
  const tier = FACTS.sell.atomPremiumTiers.value.find((t) => t.upTo === null || price <= t.upTo);
  return tier!.pct;
}

/** Seller keeps this much when the seller pays the whole Escrow.com standard fee (no disbursement fee). */
export function escrowNetSellerPays(price: number): number {
  return round2(price - escrowFee(price));
}

/** The sale price a route charging `pct` needs to leave the seller what a `basePct` sale at `price` leaves. */
export function priceToMatch(price: number, basePct: number, pct: number): number {
  return round2((price * (1 - basePct / 100)) / (1 - pct / 100));
}

/** The sale price above which Escrow.com's tier-1 minimum fee is smaller than a flat `pct` commission. */
export function escrowMinBreakEven(pct: number): number {
  return round2(FACTS.escrow.tiers[0].minFee / (pct / 100));
}

/** Every commission rate the selling post computes with, from the facts file. */
export function sellRates(): number[] {
  const S = FACTS.sell;
  return [
    S.namesiloCommissionPct.value,
    S.afternicBasicPct.value,
    S.afternicBoostPct.value,
    S.afternicBasicNsPct.value,
    S.afternicBoostNsPct.value,
    S.sedoStandardPct.value,
    S.sedoMlsPct.value,
    S.sedoParkedBuyNowPct.value,
    S.atomStandardPct.value,
    S.atomPlusPct.value,
    S.atomPayPct.value,
    S.dynadotListingPct.value,
    S.dynadotPayLinkPct.value,
    S.porkbunMarketplacePct.value,
    S.porkbunAuctionPct.value,
    S.sawMarketplacePct.value,
    S.namecheapBuyNowPct.value,
    ...S.atomPremiumTiers.value.map((t) => t.pct),
  ];
}

/** Saw.com's marketplace keeps the larger of 9% and its $75 minimum: what a seller keeps at each sale size, and where the minimum stops applying. */
export function sawMarketplaceComputed(): number[] {
  const { value: rate, minCommission } = FACTS.sell.sawMarketplacePct;
  const floor = FACTS.sell.porkbunMarketplacePct.value;
  // Break-evens in the selling post are measured against Porkbun's rate, the lowest published listing commission.
  const matches = FACTS.sell.saleSizes.value.flatMap((p) => sellRates().map((r) => priceToMatch(p, floor, r)));
  return [...FACTS.sell.saleSizes.value.map((p) => netPayout(p, rate, minCommission)), round2(minCommission / (rate / 100)), ...matches];
}
