import { buyerCost } from "./brokers";
import { FACTS } from "./facts";

const P = FACTS.premiumBrokers;
const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * What a buyer pays a broker on top of the agreed price, for the brokers on the premium-brokers post whose pages
 * state a rate. VPN.com states a range (15% to 35%, higher on smaller deals, $5,000 minimum), so it has a low and a
 * high figure; the minimum sets both wherever 35% of the price is below $5,000.
 */
export const premiumBuyerCost = {
  ...buyerCost,
  discreet: (p: number) => round2((p * P.discreet.pct) / 100),
  vpnLow: (p: number) => round2(Math.max((p * P.vpn.pctLow) / 100, P.vpn.minFee)),
  vpnHigh: (p: number) => round2(Math.max((p * P.vpn.pctHigh) / 100, P.vpn.minFee)),
};

/** VPN.com's fee at a price, as one amount when the minimum fixes it, else "low to high". */
export const vpnRange = (p: number, usd: (n: number) => string) =>
  premiumBuyerCost.vpnLow(p) === premiumBuyerCost.vpnHigh(p) ? usd(premiumBuyerCost.vpnLow(p)) : `${usd(premiumBuyerCost.vpnLow(p))} to ${usd(premiumBuyerCost.vpnHigh(p))}`;

/** The price up to which VPN.com's $5,000 minimum applies at every rate in its range (35% of the price at most $5,000). */
export const vpnMinimumCeiling = () => round2(P.vpn.minFee / (P.vpn.pctHigh / 100));

/** Seller commission on a sale, for the seller-side brokers that state a rate. */
export const premiumSellerCost = {
  discreet: (p: number) => round2((p * P.discreet.pct) / 100),
  vpnLow: (p: number) => round2(Math.max((p * P.vpn.pctLow) / 100, P.vpn.minFee)),
};

/** Every number the premium-brokers post computes (scripts/qa-blog.tsx adds these to the parity set). */
export function premiumBrokersComputed(): number[] {
  const out: number[] = [vpnMinimumCeiling()];
  for (const p of FACTS.brokers.examplePrices.value) {
    out.push(...Object.values(premiumBuyerCost).map((f) => f(p)));
    out.push(...Object.values(premiumSellerCost).map((f) => f(p)));
  }
  return out;
}
