/**
 * Links between /answers and the blog (and the guides), so every answer and every post is reachable from the pages that
 * share its question. Anchor text is always the target's own question (answer) or title (post), never new copy.
 * Indexing fix 2026-12-14: GSC URL Inspection showed most answers and the selling/broker posts as "Discovered - currently
 * not indexed" or unknown; these maps give each one contextual links from related, already-indexed pages.
 */
import { AFTERNIC_SAW_SLUG, ANON_SLUG, APPRAISAL_TEST_SLUG, BROKERS_SLUG, FEES_COMPARED_SLUG, H2H_SLUG, HOW_SELL_SLUG, NEGOTIATE_SLUG, PLAN_COST_SLUG, PRICE_RANGES_SLUG, TIMELINE_SLUG, WORTH_SLUG, answersForPath, getAnswer, pillar, type Answer } from "./answers";
import { BLOG_POSTS, blogPostPath, listPosts } from "@/lib/blog/posts";

/** Page path (blog post or guide) -> answers that answer a question the page raises, most relevant first. */
export const PAGE_ANSWERS: Record<string, string[]> = {
  "/blog/premium-domain-brokers-compared": ["where-can-i-sell-my-domain-name", "how-do-i-buy-a-domain-that-is-already-registered", NEGOTIATE_SLUG, ANON_SLUG, "domain-escrow-services-compared", "which-marketplace-has-the-lowest-commission-for-selling-domains", "domain-buyer-broker-agreement-terms", "how-brokers-verify-domain-ownership", H2H_SLUG.sedo, H2H_SLUG.brannans, H2H_SLUG.mediaOptions, H2H_SLUG.godaddy, FEES_COMPARED_SLUG, BROKERS_SLUG],
  "/blog/domain-broker-fees-buyer-and-seller": ["how-do-i-buy-a-domain-that-is-already-registered", "domain-payment-services-for-a-private-sale", "which-marketplace-has-the-lowest-commission-for-selling-domains", "where-can-i-sell-my-domain-name", "which-marketplaces-sell-domain-names", "is-a-domain-buyer-broker-worth-it", "cost-to-buy-a-domain-someone-already-owns", H2H_SLUG.sedo, H2H_SLUG.brannans, H2H_SLUG.mediaOptions, H2H_SLUG.godaddy, FEES_COMPARED_SLUG, BROKERS_SLUG],
  "/blog/domain-flipping-sell-through-break-even": ["which-marketplace-has-the-lowest-commission-for-selling-domains", "sedo-vs-dynadot-vs-afternic", "where-can-i-sell-my-domain-name", "sedo-alternatives", "afternic-and-dan-com-alternatives", HOW_SELL_SLUG, AFTERNIC_SAW_SLUG],
  "/blog/what-a-domain-is-worth-2026-reported-sales": ["where-can-i-sell-my-domain-name", "sedo-vs-dynadot-vs-afternic", "which-marketplaces-sell-domain-names", "sedo-alternatives", PRICE_RANGES_SLUG, APPRAISAL_TEST_SLUG, WORTH_SLUG],
  "/blog/premium-domain-price-renewal-10-year-cost": ["which-marketplaces-sell-domain-names", "how-do-i-buy-a-domain-that-is-already-registered", PRICE_RANGES_SLUG],
  "/blog/parked-domain-meaning-for-sale-parking-revenue": ["how-do-i-buy-a-domain-that-is-already-registered", "where-can-i-buy-expired-or-aged-domains", "where-can-i-sell-my-domain-name", HOW_SELL_SLUG],
  "/blog/domain-taken-which-route-to-take": ["how-do-i-buy-a-domain-that-is-already-registered", "where-can-i-buy-expired-or-aged-domains", "which-marketplaces-sell-domain-names", PRICE_RANGES_SLUG, TIMELINE_SLUG, NEGOTIATE_SLUG],
  "/blog/buy-listed-domain-buy-now-lease-to-own-or-broker": ["domain-lease-to-own-and-payment-plans-compared", PLAN_COST_SLUG, "afternic-and-dan-com-alternatives", AFTERNIC_SAW_SLUG, "domain-escrow-services-compared", "which-marketplaces-sell-domain-names", "how-do-i-buy-a-domain-that-is-already-registered"],
  "/blog/paying-for-a-domain-through-escrow": ["domain-escrow-services-compared", "domain-payment-services-for-a-private-sale", "domain-lease-to-own-and-payment-plans-compared", PLAN_COST_SLUG, "how-do-i-buy-a-domain-that-is-already-registered", "which-marketplaces-sell-domain-names", TIMELINE_SLUG],
  "/blog/udrp-or-buy-the-domain": ["how-do-i-buy-a-domain-that-is-already-registered"],
  "/blog/reach-a-domain-owner-when-whois-is-redacted": ["how-do-i-buy-a-domain-that-is-already-registered", ANON_SLUG, NEGOTIATE_SLUG],
  "/blog/who-owns-this-domain-what-a-lookup-shows": ["how-do-i-buy-a-domain-that-is-already-registered"],
  "/guides/alternatives-when-the-domain-name-you-want-is-taken": ["where-can-i-buy-expired-or-aged-domains"],
  "/guides/how-to-find-out-who-owns-a-domain": ["how-do-i-buy-a-domain-that-is-already-registered"],
  "/guides/what-signals-make-a-domain-name-valuable": ["where-can-i-sell-my-domain-name", "which-marketplace-has-the-lowest-commission-for-selling-domains", APPRAISAL_TEST_SLUG, PRICE_RANGES_SLUG, WORTH_SLUG],
  "/guides/how-to-check-a-used-domains-history-before-buying": ["which-marketplaces-sell-domain-names"],
};

/** Answer slug -> blog posts that go deeper on its question, most relevant first. */
export const ANSWER_POSTS: Record<string, string[]> = {
  "where-can-i-sell-my-domain-name": ["domain-broker-fees-buyer-and-seller", "domain-flipping-sell-through-break-even", "what-a-domain-is-worth-2026-reported-sales", "parked-domain-meaning-for-sale-parking-revenue"],
  "which-marketplace-has-the-lowest-commission-for-selling-domains": ["domain-broker-fees-buyer-and-seller", "domain-flipping-sell-through-break-even"],
  "sedo-vs-dynadot-vs-afternic": ["domain-flipping-sell-through-break-even", "what-a-domain-is-worth-2026-reported-sales", "premium-domain-brokers-compared"],
  "is-the-namesilo-marketplace-any-good": ["domain-flipping-sell-through-break-even", "domain-broker-fees-buyer-and-seller"],
  "how-do-i-buy-a-domain-that-is-already-registered": ["domain-taken-which-route-to-take", "reach-a-domain-owner-when-whois-is-redacted", "domain-broker-fees-buyer-and-seller", "paying-for-a-domain-through-escrow"],
  "which-marketplaces-sell-domain-names": ["buy-listed-domain-buy-now-lease-to-own-or-broker", "premium-domain-price-renewal-10-year-cost", "domain-broker-fees-buyer-and-seller"],
  "where-can-i-buy-expired-or-aged-domains": ["domain-taken-which-route-to-take", "parked-domain-meaning-for-sale-parking-revenue"],
  "domain-escrow-services-compared": ["paying-for-a-domain-through-escrow", "domain-broker-fees-buyer-and-seller", "premium-domain-brokers-compared"],
  "domain-lease-to-own-and-payment-plans-compared": ["buy-listed-domain-buy-now-lease-to-own-or-broker", "paying-for-a-domain-through-escrow"],
  // Buyer-broker answers (29 December 2026).
  "is-a-domain-buyer-broker-worth-it": ["domain-broker-fees-buyer-and-seller", "premium-domain-brokers-compared"],
  "cost-to-buy-a-domain-someone-already-owns": ["domain-broker-fees-buyer-and-seller", "paying-for-a-domain-through-escrow"],
  "how-brokers-verify-domain-ownership": ["who-owns-this-domain-what-a-lookup-shows", "reach-a-domain-owner-when-whois-is-redacted", "paying-for-a-domain-through-escrow"],
  "domain-buyer-broker-agreement-terms": ["premium-domain-brokers-compared", "domain-broker-fees-buyer-and-seller"],
  // Saw.com head-to-heads (29 December 2026).
  [H2H_SLUG.sedo]: ["domain-broker-fees-buyer-and-seller", "premium-domain-brokers-compared"],
  [H2H_SLUG.brannans]: ["domain-broker-fees-buyer-and-seller", "premium-domain-brokers-compared"],
  [H2H_SLUG.mediaOptions]: ["domain-broker-fees-buyer-and-seller", "premium-domain-brokers-compared"],
  // Saw.com vs GoDaddy and the broker and marketplace fee comparison (29 December 2026).
  [H2H_SLUG.godaddy]: ["domain-broker-fees-buyer-and-seller", "premium-domain-brokers-compared"],
  [FEES_COMPARED_SLUG]: ["domain-broker-fees-buyer-and-seller", "premium-domain-brokers-compared", "where-to-sell-a-domain-commissions-and-payouts"],
  // Search-gap answers (29 December 2026).
  "sedo-alternatives": ["domain-flipping-sell-through-break-even", "premium-domain-brokers-compared", "parked-domain-meaning-for-sale-parking-revenue"],
  "afternic-and-dan-com-alternatives": ["buy-listed-domain-buy-now-lease-to-own-or-broker", "domain-flipping-sell-through-break-even"],
  "domain-payment-services-for-a-private-sale": ["paying-for-a-domain-through-escrow", "domain-broker-fees-buyer-and-seller"],
  // Answers batch 3 (30 December 2026).
  [APPRAISAL_TEST_SLUG]: ["what-a-domain-is-worth-2026-reported-sales", "why-premium-domains-are-so-expensive"],
  [PLAN_COST_SLUG]: ["buy-listed-domain-buy-now-lease-to-own-or-broker", "paying-for-a-domain-through-escrow"],
  [PRICE_RANGES_SLUG]: ["what-a-domain-is-worth-2026-reported-sales", "premium-domain-price-renewal-10-year-cost", "why-premium-domains-are-so-expensive"],
  // Answers batch 4 (31 December 2026).
  [TIMELINE_SLUG]: ["domain-taken-which-route-to-take", "paying-for-a-domain-through-escrow"],
  [NEGOTIATE_SLUG]: ["domain-taken-which-route-to-take", "reach-a-domain-owner-when-whois-is-redacted", "premium-domain-brokers-compared"],
  [ANON_SLUG]: ["reach-a-domain-owner-when-whois-is-redacted", "premium-domain-brokers-compared"],
  // Answers batch 5 (1 January 2027).
  [HOW_SELL_SLUG]: ["domain-flipping-sell-through-break-even", "parked-domain-meaning-for-sale-parking-revenue", "paying-for-a-domain-through-escrow"],
  [WORTH_SLUG]: ["what-a-domain-is-worth-2026-reported-sales", "why-premium-domains-are-so-expensive"],
  [BROKERS_SLUG]: ["premium-domain-brokers-compared", "domain-broker-fees-buyer-and-seller"],
  // Afternic vs Saw.com, seller side (1 January 2027).
  [AFTERNIC_SAW_SLUG]: ["domain-flipping-sell-through-break-even", "buy-listed-domain-buy-now-lease-to-own-or-broker", "domain-broker-fees-buyer-and-seller"],
};

/**
 * "Where Saw.com comes out ahead" block (29 December 2026): broker answer -> the head-to-heads it links, in the block itself
 * (separate from the 2-4 related answers). Anchor text is the target's own question.
 */
export const SAW_AHEAD_LINKS: Record<string, string[]> = {
  ...Object.fromEntries(
    ["is-a-domain-buyer-broker-worth-it", "cost-to-buy-a-domain-someone-already-owns", "how-brokers-verify-domain-ownership", "domain-buyer-broker-agreement-terms"].map((slug) => [
      slug,
      [H2H_SLUG.sedo, H2H_SLUG.brannans, H2H_SLUG.mediaOptions, H2H_SLUG.godaddy],
    ]),
  ),
  // The broker and marketplace fee comparison links all four Saw.com head-to-heads (29 December 2026).
  [FEES_COMPARED_SLUG]: [H2H_SLUG.sedo, H2H_SLUG.godaddy, H2H_SLUG.brannans, H2H_SLUG.mediaOptions],
  // Search-gap answer (29 December 2026): the Sedo alternatives page links the Saw.com vs Sedo head-to-head.
  "sedo-alternatives": [H2H_SLUG.sedo],
};

/** Head-to-head answers linked from an answer's "Where Saw.com comes out ahead" block. */
export const aheadLinks = (a: Answer): Answer[] => (SAW_AHEAD_LINKS[a.slug] ?? []).map(getAnswer).filter((x): x is Answer => Boolean(x));

/** Answers linked from a blog post or guide: the pillar's own answers first, then PAGE_ANSWERS, each once. */
export function answersForPage(path: string): Answer[] {
  const out = [...answersForPath(path)];
  for (const slug of PAGE_ANSWERS[path] ?? []) {
    const a = getAnswer(slug);
    if (a && !out.includes(a)) out.push(a);
  }
  return out;
}

/** Live posts linked from an answer, minus the posts the page already links ("Full comparison" and "See also"). */
export function postsForAnswer(a: Answer): { title: string; href: string }[] {
  const live = new Set(listPosts().map((p) => p.slug));
  const already = new Set([pillar(a.pillar).href, a.seeAlso?.href].filter(Boolean));
  return (ANSWER_POSTS[a.slug] ?? [])
    .filter((slug) => live.has(slug) && !already.has(blogPostPath(slug)))
    .map((slug) => ({ title: BLOG_POSTS.find((p) => p.slug === slug)!.title, href: blogPostPath(slug) }));
}
