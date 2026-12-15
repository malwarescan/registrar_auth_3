import { FACTS } from "./facts";
import { commission, netPayout } from "./sell";

const F = FACTS.flipping;
const S = FACTS.sell;
const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Break-even yearly sell-through, in percent: the share of held names that must sell each year for the sales'
 * net proceeds to cover the year's renewals, plus any purchase price spread evenly over `years`.
 * (renewal + acquisition / years) / (price × (1 − commission)).
 */
export function breakEvenPct(renewal: number, price: number, pct: number, acquisition = 0, years = 1): number {
  return round2(((renewal + acquisition / years) / netPayout(price, pct)) * 100);
}

/** How many names' yearly cost (renewal + spread purchase price) one sale's net proceeds cover, rounded down. */
export function namesCoveredPerSale(renewal: number, price: number, pct: number, acquisition = 0, years = 1): number {
  return Math.floor(netPayout(price, pct) / (renewal + acquisition / years));
}

/** Yearly renewal bill for a portfolio. */
export const portfolioRenewals = (names: number, renewal: number) => round2(names * renewal);

/** Whole sales per year needed to cover a portfolio's renewals. */
export const salesNeeded = (names: number, renewal: number, price: number, pct: number) =>
  Math.ceil(portfolioRenewals(names, renewal) / netPayout(price, pct));

/** Most names a portfolio can renew when `sales` sales a year each net price × (1 − commission). */
export const maxNames = (sales: number, renewal: number, price: number, pct: number) =>
  Math.floor((sales * netPayout(price, pct)) / renewal);

/** Years of renewals after which a name that then sells at `price` has cost more than it nets (purchase price included). */
export const yearsUntilUnderwater = (renewal: number, price: number, pct: number, acquisition = 0) =>
  round2((netPayout(price, pct) - acquisition) / renewal);

type FlippingRoute = { pct: number; min: number; label: string };

/** Commission routes used in the post, with the facts they come from, lowest rate first. */
export function flippingRoutes(): FlippingRoute[] {
  const routes: FlippingRoute[] = [
    { pct: S.namesiloCommissionPct.value, min: 0, label: "NameSilo Marketplace or Atom standard listing" },
    { pct: S.sawMarketplacePct.value, min: S.sawMarketplacePct.minCommission, label: `Saw.com self brokerage, $${S.sawMarketplacePct.minCommission} minimum` },
    { pct: S.dynadotListingPct.value, min: 0, label: "Dynadot marketplace listing" },
    { pct: S.sedoStandardPct.value, min: 0, label: "Sedo standard, or Afternic basic with GoDaddy Aftermarket nameservers" },
    { pct: S.afternicBasicPct.value, min: 0, label: "Afternic basic" },
  ];
  return routes.sort((a, b) => a.pct - b.pct);
}

/** The commission a route charges at `price` as a percentage, after its minimum fee (e.g. $75 on $500 = 15%). */
export const routePctAt = (r: FlippingRoute, price: number) => round2((commission(price, r.pct, r.min) / price) * 100);

/** Renewal inputs for the by-extension table, lowest first. */
export function flippingRenewals() {
  return [
    { label: ".com wholesale cost (registry fee plus ICANN fee)", renewal: F.comCostFloor.value },
    { label: ".org at NameSilo", renewal: F.nsRenew.org },
    { label: ".net at NameSilo", renewal: F.nsRenew.net },
    { label: ".com at NameSilo", renewal: F.nsRenew.com },
    { label: ".io at NameSilo", renewal: F.nsRenew.io },
  ];
}

/** Every number the flipping post computes, recomputed from the facts (used by scripts/qa-blog.tsx). */
export function flippingComputed(): number[] {
  const out: number[] = [];
  const com = F.nsRenew.com;
  const names = F.portfolioNames.value;
  const years = F.acquisitionYears.value;
  const price = F.examplePrice.value;
  const route = F.exampleRoutePct.value;
  out.push(round2(F.comRegistryFee.value + F.icannTransactionFee.value), portfolioRenewals(names, com), round2(com - F.comCostFloor.value));
  for (const p of F.salePrices.value)
    for (const route of flippingRoutes()) {
      const r = { pct: routePctAt(route, p) };
      for (const renewal of [com, F.comCostFloor.value]) {
        out.push(netPayout(p, r.pct), breakEvenPct(renewal, p, r.pct), namesCoveredPerSale(renewal, p, r.pct), salesNeeded(names, renewal, p, r.pct), yearsUntilUnderwater(renewal, p, r.pct));
        out.push(round2(salesNeeded(names, renewal, p, r.pct) * netPayout(p, r.pct)));
      }
      for (const a of F.acquisitionPrices.value) out.push(yearsUntilUnderwater(com, p, r.pct, a));
    }
  for (const x of flippingRenewals()) out.push(breakEvenPct(x.renewal, price, route), namesCoveredPerSale(x.renewal, price, route), round2(x.renewal / F.nsRenew.com), round2(x.renewal / F.comCostFloor.value));
  for (const a of F.acquisitionPrices.value) {
    out.push(round2(a / years), round2(com + a / years), breakEvenPct(com, price, route, a, years), namesCoveredPerSale(com, price, route, a, years));
    out.push(round2(breakEvenPct(com, price, route, a, years) / breakEvenPct(com, price, route)));
  }
  const [low] = F.salePrices.value;
  out.push(round2(F.acquisitionPrices.value[1] - netPayout(low, S.afternicBasicPct.value)));
  out.push(round2(S.afternicMinCommission.value / (S.afternicBasicPct.value / 100)));
  out.push(round2(S.sawMarketplacePct.minCommission / (S.sawMarketplacePct.value / 100)));
  out.push(round2(F.nsRenew.io / com));
  out.push(maxNames(salesNeeded(names, com, price, route), com, price, route));
  out.push(netPayout(price, S.sedoMlsPct.value), breakEvenPct(com, price, S.sedoMlsPct.value));
  // Against reported 2026 sales: .com median and lower quartile (valuation facts), Sedo standard commission.
  const V = FACTS.valuation.byExtension.com;
  for (const sale of [V.median, V.p25]) {
    out.push(netPayout(sale, S.sedoStandardPct.value), breakEvenPct(com, sale, S.sedoStandardPct.value), breakEvenPct(F.comCostFloor.value, sale, S.sedoStandardPct.value));
    for (const k of F.holdingPortfolios.value) out.push(portfolioRenewals(k, com), salesNeeded(k, com, sale, S.sedoStandardPct.value));
  }
  return out.map(round2);
}
