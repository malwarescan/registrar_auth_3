import { FACTS, cite, fmtDate, pct, type SourceId } from "./facts";
import type { BlogBlock } from "./types";
import { LOWEST_LISTING_PCT } from "@/lib/tags/marketplace";
import { TAG_PLACEMENT_NOTE, tagDef } from "@/lib/tags/tags";

/**
 * "How tags are assigned": one line per tag (name, rule, data used), printed on every page that shows row tags
 * (TAGS-SPEC rule 2). `marketplace` = listing commissions (where-to-sell post); `broker` = seller brokerage (broker-fees post).
 */
export function tagMethodBlocks(kind: "marketplace" | "broker", lowestSource?: { pct: number; label: string; id: SourceId }): BlogBlock[] {
  const label = (slug: Parameters<typeof tagDef>[0]) => `**${tagDef(slug).label}**`;
  const lowest =
    kind === "marketplace"
      ? `${label("lowest-commission")}: the route's seller listing commission equals the lowest listing commission stated by the marketplaces compared on this page (Porkbun, NameSilo, Atom, Saw.com, Dynadot, Namecheap, Sedo and Afternic); every route at that rate is tagged, and pay links and escrow, which need a buyer you already found, are not compared. Data: each commission page under Sources; the lowest is ${pct(LOWEST_LISTING_PCT)} in ${cite("Porkbun's marketplace agreement", "porkbunMarketplaceTerms")}.`
      : `${label("lowest-commission")}: the broker's seller commission equals the lowest seller commission among the brokers in the table; every broker at that rate is tagged. Data: the commission pages listed under the table, the lowest being ${pct(lowestSource!.pct)} on ${cite(lowestSource!.label, lowestSource!.id)}.`;
  const noEscrow = `${label("no-escrow-fee")}: the marketplace's own page states there is no escrow or transaction fee on marketplace sales. Data: the ${cite("NameSilo blog", "nsBrokerBlog")}, "NameSilo Marketplace charges sellers ${pct(FACTS.sell.namesiloCommissionPct.value)} with no escrow fees".`;
  const noListing =
    kind === "marketplace"
      ? `${label("no-listing-fee")}: the marketplace's own page states there is no fee to list. Data: ${cite("NameSilo's Marketplace support page", "nsMarketplace")}, "No minimums or listing fees" (read in a browser on ${fmtDate(FACTS.sources.nsMarketplace.checked)}, after plain requests met a bot challenge); ${cite("Atom's listings page", "atomListings")} for Standard and Plus listings; and ${cite("Dynadot's open marketplace page", "dynadotOpenMarketplace")} for Dynadot listings and auctions.`
      : `${label("no-listing-fee")}: the broker's own page states there is no fee to list. Data: ${cite("Atom's listings page", "atomPlusBrokerage")} for Plus listings, which include its brokerage service.`;
  const noMinimum =
    kind === "marketplace"
      ? `${label("no-minimum")}: the page states there is no minimum commission or fee. Data: ${cite("NameSilo's Marketplace support page", "nsMarketplace")}, "No minimums or listing fees"; and ${cite("Sedo's price list", "sedoPriceList")}, which sets no minimum fee on Category I extensions such as .com.`
      : `${label("no-minimum")}: the page states there is no minimum commission or fee. Data: ${cite("Sedo's price list", "sedoPriceList")}, which sets no minimum fee on Category I extensions such as .com.`;
  const items = kind === "marketplace" ? [lowest, noEscrow, noListing, noMinimum] : [lowest, noListing, noMinimum];
  return [
    { type: "h2", id: "how-tags-are-assigned", text: "How tags are assigned" },
    {
      type: "p",
      text: `Each tag in the tables is the output of a rule over the sourced values, and the same rule runs on every row; when a source changes, the tag moves. A row gets a tag only from a value its own page states. ${TAG_PLACEMENT_NOTE}`,
    },
    { type: "list", items },
  ];
}
