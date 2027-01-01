/**
 * Copy for /seller-proceeds (1 January 2027), shared by the HTML page and its Markdown copy (/seller-proceeds.md).
 * Every figure is computed from lib/seller-proceeds/venues.ts, which reads lib/answers/facts.ts.
 */
import { N, SRC, T, fmtDate, type SrcId } from "@/lib/answers/facts";
import { PAYS_SELL } from "@/lib/answers/answers";
import { FEES_CHECKED, OPTIONS, PRESET_PRICES, TERM_LABEL, feeSources, money, planProceeds, proceeds, type Proceeds, type SaleRoute, type Term } from "./venues";

export const SELLER_PROCEEDS_PATH = "/seller-proceeds";
export const SELLER_PROCEEDS_TITLE = "Domain Seller Proceeds Calculator: Fees by Venue";
export const SELLER_PROCEEDS_H1 = "Domain sale proceeds calculator: what you keep at each venue";
/** The Afternic vs Saw.com answer this tool links (lib/answers/answers.ts AFTERNIC_SAW_SLUG). */
export const AFTERNIC_SAW_PATH = "/answers/afternic-fees-vs-saw-com";

const KEY_PRICE = 10000;
const marketplaceAt = (p: number) => OPTIONS.filter((o) => o.route === "marketplace").map((o) => proceeds(o, p));
const keyRows = marketplaceAt(KEY_PRICE).sort((a, b) => b.keeps - a.keeps || a.option.venue.localeCompare(b.option.venue));
const name = (r: Proceeds) => `${r.option.venue} ${r.option.option}`;
const top = keyRows[0];
const bottom = keyRows.at(-1)!;
// Build guard: the intro names the two ends; if a fee moves, the sentence follows the numbers, not a fixed venue.
if (top.keeps === bottom.keeps) throw new Error("Seller proceeds: every marketplace row keeps the same amount");

export const SELLER_PROCEEDS_DESCRIPTION = `Enter a domain sale price to see the fee and what you keep at Afternic, Atom, Dynadot, Saw.com, Sedo, Spaceship and seller brokers, checked ${fmtDate(FEES_CHECKED)}.`;

export const INTRO = `Enter a sale price to see each venue's seller commission, its minimum fee and what you keep. On a ${money(KEY_PRICE)} marketplace sale the amount kept runs from ${money(top.keeps)} (${name(top)}, ${top.rateText}) down to ${money(bottom.keeps)} (${name(bottom)}, ${bottom.rateText}). Every rate comes from the venue's own fee page, checked on the date shown beside it.`;

export const ROUTE_LABEL: Record<SaleRoute, string> = { marketplace: "Marketplace listing (Buy Now, offers or auction)", broker: "Broker-negotiated sale" };
export const PRESET_HEADING: Record<SaleRoute, string> = { marketplace: "Marketplace sales at four prices", broker: "Broker-negotiated sales at four prices" };
export const presetCaption = (route: SaleRoute) =>
  `What the seller keeps after the ${route === "broker" ? "broker's commission" : "venue's commission"} at ${PRESET_PRICES.map(money).join(", ")}, fee below each amount. Rows by venue, alphabetical; the largest amount kept at each price is marked. Fees checked ${fmtDate(FEES_CHECKED)} unless the row says otherwise.`;

/** Preset table model: one row per option, one cell per preset price. */
export function presetRows(route: SaleRoute) {
  const opts = OPTIONS.filter((o) => o.route === route);
  const cols = PRESET_PRICES.map((p) => opts.map((o) => proceeds(o, p)));
  const most = cols.map((c) => Math.max(...c.map((r) => r.keeps)));
  return opts.map((o, i) => ({ option: o, cells: cols.map((c, j) => ({ ...c[i], most: c[i].keeps === most[j] })) }));
}

/** Custom price: rows sorted by the amount kept, most first (ties by venue). */
export function customRows(price: number, route: SaleRoute | "all") {
  return OPTIONS.filter((o) => route === "all" || o.route === route)
    .map((o) => proceeds(o, price))
    .sort((a, b) => b.keeps - a.keeps || a.option.venue.localeCompare(b.option.venue) || a.option.option.localeCompare(b.option.option));
}
export function planRows(price: number, term: Term) {
  return planProceeds(price, term).sort((a, b) => b.keeps - a.keeps || a.option.venue.localeCompare(b.option.venue) || a.option.option.localeCompare(b.option.option));
}
export const CUSTOM_COLUMNS = ["Venue and option", "Rate", "Minimum fee", "Fee", "You keep"];
export const customCaption = (price: number, route: SaleRoute | "all") =>
  `Seller's fee and the amount kept on a ${money(price)} sale${route === "all" ? "" : `, ${ROUTE_LABEL[route].toLowerCase()}`}. Sorted by the amount kept, most first.`;
export const planCaption = (price: number, term: Term) =>
  `A ${money(price)} sale paid over ${TERM_LABEL[term].toLowerCase()}: Afternic's lease-to-own rates and Saw.com's payment-plan commissions. Sorted by the amount kept, most first.`;
export const PLAN_NOTE = `Afternic lowers its commission on lease to own by ${N.afternicLto13.n} points for 13 to 24 months, ${N.afternicLto25.n} for 25 to 36 and ${N.afternicLto37.n} for 37 to 60, never below ${N.afternicLtoFloor.n}%, with its ${money(N.afternicMinSc.n)} minimum on all sales; ${T.afternicDownPayment.value}. Saw.com reports a payment-plan commission of ${N.sawPlanPct.n}% or ${money(N.sawPlanMin.n)} plus the domain transfer cost on Self Brokerage, and a ${money(N.sawPlanMinNote.n)} minimum on Premium Brokerage. Other venues' fee pages give one rate for every sale, shown in the tables above.`;

export const METHOD_HEADING = "How the numbers are worked out";
export const METHOD = [
  "Fee = the venue's rate times the sale price, or its minimum fee if that is higher; you keep the sale price minus the fee. Atom's Premium rate depends on the price band the sale falls in.",
  `Afternic: ${N.afternicBasicSc.n}% on Basic or ${N.afternicBoostSc.n}% on Boost by default, ${N.afternicBasicNsSc.n}% or ${N.afternicBoostNsSc.n}% for names on GoDaddy Aftermarket nameservers, and a ${money(N.afternicMinSc.n)} minimum on every sale. ${T.afternicBoostAccount.value}.`,
  `Sedo: ${N.sedoParkedSc.n}% on a Buy Now sale of a parked name, ${N.sedoOfferSc.n}% on Make Offer and auction sales, ${N.sedoMlsSc.n}% when the buyer comes through a SedoMLS partner, ${N.sedoBrokerSc.n}% with its seller brokerage. ${T.sedoComNoMin.value}.`,
  `Saw.com reports ${N.sawSelf.n}% or ${money(N.sawSelfMin.n)} on Self Brokerage and ${N.sawPremium.n}% or ${money(N.sawPremiumMin.n)} on Premium Brokerage, whichever is higher; Saw.com also reports that its prices are not inclusive of bank, processing, currency risk or other transaction fees.`,
  "Payout, payment-processing, currency and transfer fees are outside these figures; the venue's own page sets the terms of a sale.",
];

export const PAYS = PAYS_SELL;

export const FAQ_HEADING = "Frequently asked questions";
/** The price above which no minimum fee applies to any option (highest minimum / its rate). */
const MIN_CEILING = Math.ceil(Math.max(...OPTIONS.filter((o) => o.min).map((o) => N[o.min!].n / (proceeds(o, 1e9).ratePct / 100))));
const at = (id: string, p: number) => proceeds(OPTIONS.find((o) => o.id === id)!, p);
export const FAQS = [
  {
    q: "How much does it cost to sell a domain?",
    a: `A commission taken out of the sale price when the name sells. On ${money(KEY_PRICE)}: Atom Standard takes ${money(at("atom-standard", KEY_PRICE).fee)}, Saw.com Self Brokerage ${money(at("saw-self", KEY_PRICE).fee)}, Dynadot and Spaceship ${money(at("spaceship", KEY_PRICE).fee)}, Sedo ${money(at("sedo-offer", KEY_PRICE).fee)} on an offer sale, and Afternic ${money(at("afternic-basic-ns", KEY_PRICE).fee)} to ${money(at("afternic-boost", KEY_PRICE).fee)}.`,
  },
  {
    q: "Do minimum fees matter?",
    a: `On small sales. Saw.com reports a ${money(N.sawSelfMin.n)} minimum on Self Brokerage and ${money(N.sawPremiumMin.n)} on Premium Brokerage, MediaOptions ${money(N.moSellerMinSc.n)}, Dynadot's inbound brokerage ${money(N.dynadotSellerMin.n)} and Afternic ${money(N.afternicMinSc.n)}; Sedo has none on .com. Above ${money(MIN_CEILING)} the percentage sets every fee in these tables.`,
  },
  {
    q: "Which venue leaves a seller the most?",
    a: `It depends on the price and how the name sells. On ${money(KEY_PRICE)} through a marketplace, ${name(top)} at ${top.rateText} leaves ${money(top.keeps)}; on ${money(250000)}, ${presetTopName(250000)}. Enter your price above to see every venue side by side.`,
  },
];
function presetTopName(p: number) {
  const rows = marketplaceAt(p).sort((a, b) => b.keeps - a.keeps);
  const lead = rows.filter((r) => r.keeps === rows[0].keeps);
  return `${lead.map(name).join(" and ")} ${lead.length > 1 ? "each leave" : "leaves"} ${money(rows[0].keeps)}`;
}

export const sourceLine = (id: SrcId) => `${SRC[id].label}, checked ${fmtDate(SRC[id].checked)}`;
export const SOURCES: SrcId[] = [...new Set<SrcId>([...feeSources(), ...PAYS_SELL.sources])];
export const ANSWER_LINK = `Afternic and Saw.com side by side, with each option's rules: [Afternic fees vs Saw.com: what a seller keeps](${AFTERNIC_SAW_PATH}).`;
