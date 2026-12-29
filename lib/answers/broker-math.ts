/**
 * Math for the buyer-broker answers (29 December 2026). Every input is a published fee formula (lib/blog/brokers.ts
 * buyerCost, built from data/blog-facts.json); nothing here is a measured saving or a typed result.
 */
import { FACTS } from "@/lib/blog/facts";
import { N } from "./facts";

const r2 = (n: number) => Math.round(n * 100) / 100;
const r1 = (n: number) => Math.round(n * 10) / 10;

/**
 * Break-even discount: how far below the asking price `ask` the broker must settle so that the settled price plus the
 * broker's fee on it equals the asking price. Settled price s solves s + fee(s) = ask (s + fee(s) only rises with s, so
 * bisection finds it). If the fee alone reaches the asking price, no discount covers it: 100%.
 */
export function breakEven(fee: (p: number) => number, ask: number): { settled: number; pct: number } {
  if (fee(0) >= ask) return { settled: 0, pct: 100 };
  let lo = 0;
  let hi = ask;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (mid + fee(mid) > ask) hi = mid;
    else lo = mid;
  }
  return { settled: r2(lo), pct: r1(((ask - lo) / ask) * 100) };
}

/** Prices (whole cents) at which fee a stops costing less than fee b or starts to: every sign change from $1 to $1,000,000. */
export function crossings(a: (p: number) => number, b: (p: number) => number, lo = 1, hi = 1_000_000): number[] {
  const sign = (p: number) => {
    const d = a(p) - b(p);
    return Math.abs(d) < 1e-9 ? 0 : Math.sign(d);
  };
  const out: number[] = [];
  let prev = sign(lo);
  for (let p = lo + 1; p <= hi; p += p < 100_000 ? 1 : 100) {
    const s = sign(p);
    if (s !== prev && s !== 0) {
      // refine to the cent between the last two sample prices
      let l = p - (p <= 100_000 ? 1 : 100);
      let h = p;
      while (h - l > 0.001) {
        const m = (l + h) / 2;
        if (sign(m) === s) h = m;
        else l = m;
      }
      out.push(r2(h));
      prev = s;
    } else if (s !== 0) prev = s;
  }
  return out;
}

/** True if fee a costs less than fee b at every sampled price from $1 to $1,000,000. */
export const alwaysBelow = (a: (p: number) => number, b: (p: number) => number) => {
  for (let p = 1; p <= 1_000_000; p += p < 100_000 ? 1 : 100) if (!(r2(a(p)) < r2(b(p)))) return false;
  return true;
};

/** The answers store and the blog store must agree on every broker input the formulas use (fails the build otherwise). */
export function assertBrokerInputsAgree() {
  const B = FACTS.brokers;
  const pairs: [string, number, number][] = [
    ["Saw.com %", N.sawBuyer.n, B.sawBuyer.pct],
    ["Saw.com consultative fee", N.sawBuyerFee.n, B.sawBuyer.consultFee],
    ["Saw.com minimum", N.sawBuyerMin.n, B.sawBuyer.minCommission],
    ["Sedo %", N.sedoBuyerBrokerPct.n, B.sedoBuyer.pct],
    ["Sedo fee", N.sedoBuyerBrokerFee.n, B.sedoBuyer.serviceFee],
    ["Atom %", N.atomBrokerPct.n, B.atomBuyer.pct],
    ["Atom start fee", N.atomBrokerFee.n, B.atomBuyer.startFee],
    ["Dynadot %", N.dynadotBrokerPct.n, B.dynadotBuyer.pct],
    ["Dynadot fee", N.dynadotBrokerFee.n, B.dynadotBuyer.fee],
    ["Dynadot minimum", N.dynadotBrokerMin.n, B.dynadotBuyer.minCommission],
    ["MediaOptions %", N.moBrokerPct.n, B.mediaOptionsBuyer.pct],
    ["MediaOptions minimum", N.moBrokerMin.n, B.mediaOptionsBuyer.minCommission],
    ["Brannans %", N.brannansPct.n, B.brannansBuyer.pct],
    ["Brannans deposit", N.brannansDeposit.n, B.brannansBuyer.deposit],
    ["GoDaddy fee", N.godaddyBrokerFee.n, B.godaddyBuyer.fee],
    ["GoDaddy %", N.godaddyBrokerPct.n, B.godaddyBuyer.pct],
    ["Dynadot seller %", N.dynadotSellerPct.n, B.dynadotSeller.pct],
    ["Dynadot seller minimum", N.dynadotSellerMin.n, B.dynadotSeller.minCommission],
    ["Dynadot outbound %", N.dynadotOutboundPct.n, B.dynadotSeller.outboundPct],
    ["MediaOptions seller %", N.moSellerPct.n, B.mediaOptionsSeller.pct],
    ["MediaOptions seller minimum", N.moSellerMin.n, B.mediaOptionsSeller.minCommission],
    ["Saw.com premium %", N.sawPremium.n, B.sawSeller.pct],
    ["Saw.com premium minimum", N.sawPremiumMin.n, B.sawSeller.minCommission],
    ["Spaceship SellerHub %", N.spaceshipSeller.n, B.spaceshipSeller.pct],
  ];
  for (const [what, a, b] of pairs) if (a !== b) throw new Error(`Broker input mismatch (${what}): answers ${a}, blog ${b}`);
}
