import { isOwnerUrl, source } from "./facts";
import { domainFlippingPost } from "./posts/domain-flipping-break-even";
import { buyListedDomainPost } from "./posts/buy-listed-domain";
import { escrowStepByStepPost } from "./posts/escrow-step-by-step";
import { hostVsRegistrarPost } from "./posts/host-vs-registrar";
import { parkedDomainPost } from "./posts/parked-domain";
import { premiumDomainCostPost } from "./posts/premium-domain-cost";
import { reachDomainOwnerPost } from "./posts/reach-a-domain-owner";
import { takenDomainRoutePost } from "./posts/taken-domain-route";
import { udrpOrBuyPost } from "./posts/udrp-or-buy";
import { whereToSellPost } from "./posts/where-to-sell-a-domain";
import { whoOwnsThisDomainPost } from "./posts/who-owns-this-domain";
import { whatADomainIsWorthPost } from "./posts/what-a-domain-is-worth";
import { domainBrokerFeesPost } from "./posts/domain-broker-fees";
import { premiumDomainBrokersPost } from "./posts/premium-domain-brokers";
import { whyPremiumDomainsPost } from "./posts/why-premium-domains-are-expensive";
import type { BlogBlock, BlogPost, RenderedPost } from "./types";
import { blankCell } from "../blank-cell";

export const BLOG_PATH = "/blog";

/** Every post, drafts included. Order = newest first, then as listed. */
export const BLOG_POSTS: BlogPost[] = [domainFlippingPost, hostVsRegistrarPost, premiumDomainCostPost, parkedDomainPost, takenDomainRoutePost, escrowStepByStepPost, udrpOrBuyPost, whereToSellPost, reachDomainOwnerPost, buyListedDomainPost].sort((a, b) =>
  b.datePublished.localeCompare(a.datePublished)
);
// Posts added after this list was written are appended here, then the list is re-sorted (stable, newest first).
BLOG_POSTS.push(whoOwnsThisDomainPost, whatADomainIsWorthPost, domainBrokerFeesPost, premiumDomainBrokersPost, whyPremiumDomainsPost);
BLOG_POSTS.sort((a, b) => b.datePublished.localeCompare(a.datePublished));

/**
 * Drafts are visible only in development or with BLOG_PREVIEW=1. Production serves approved posts only;
 * with none approved, /blog is a 404 and appears in no sitemap or llms.txt.
 */
export function blogPreview() {
  return process.env.NODE_ENV === "development" || process.env.BLOG_PREVIEW === "1";
}

export function listPosts(includeDrafts = blogPreview()): BlogPost[] {
  return BLOG_POSTS.filter((post) => includeDrafts || post.status === "approved");
}

export const blogPostPath = (slug: string) => `${BLOG_PATH}/${slug}`;

const LINK = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;

/** [label](owner url) -> label: the owner page is still named, as plain text. */
export const unlinkOwner = (text: string) => text.replace(LINK, (match, label: string, url: string) => (isOwnerUrl(url) ? label : match));

export function mapBlockText(block: BlogBlock, fn: (text: string) => string): BlogBlock {
  switch (block.type) {
    case "p":
      return { ...block, text: fn(block.text) };
    case "h2":
      return block;
    case "list":
      return { ...block, items: block.items.map(fn) };
    case "table":
      return { ...block, caption: fn(block.caption), rows: block.rows.map((row) => row.map(fn)) };
    case "faq":
      return { ...block, items: block.items.map((item) => ({ ...item, answer: fn(item.answer) })) };
  }
}

export function renderPost(post: BlogPost): RenderedPost {
  const { build, ...meta } = post;
  const body = build();
  const linkOwner = Boolean(post.linkOwner);
  const sources = body.sources.map(source).map((s) => ({ ...s, linked: linkOwner || s.kind !== "owner" }));
  const linked = linkOwner ? body.blocks : body.blocks.map((block) => mapBlockText(block, unlinkOwner));
  // TAGS-SPEC rule 4: an unsourced value prints as a blank cell (every output reads these blocks).
  const blocks = linked.map((block) => (block.type === "table" ? { ...block, rows: block.rows.map((row) => row.map((c, i) => (i === 0 ? c : blankCell(c)))) } : block));
  // dateModified follows the newest source check, never build time, and never precedes publication.
  const dateModified = [...sources.map((s) => s.checked), post.datePublished].sort().at(-1)!;
  return { ...meta, linkOwner, blocks, sources, dateModified, path: blogPostPath(post.slug) };
}

export function getPost(slug: string, includeDrafts = blogPreview()): RenderedPost | null {
  const post = listPosts(includeDrafts).find((item) => item.slug === slug);
  return post ? renderPost(post) : null;
}
