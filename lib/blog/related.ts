/**
 * "Related articles" links from the guides and the homepage to the blog, so crawlers reach every live
 * post from pages that are already indexed. Driven by data: each post and each page carries a list of
 * topics, most important first. A post is a candidate only when it shares the page's real topic: the
 * post's own first topic is one of the page's topics, or (post to post) the page's first topic is one of
 * the candidate's first two. Candidates are ranked by topic overlap, where earlier topics weigh more on
 * both sides, so a topic a post only touches on never outranks the one it is about. Only approved (live)
 * posts are ever returned: drafts never get a link.
 */
import { blogPostPath, listPosts } from "./posts";

export type Topic =
  | "taken-domain"
  | "buy-domain"
  | "trademark"
  | "contact-owner"
  | "ownership-lookup"
  | "hosting"
  | "payment"
  | "parked"
  | "premium"
  | "value"
  | "renewal-cost"
  | "selling"
  | "broker";

/** What each post is about. A post without an entry here is never linked. */
export const POST_TOPICS: Record<string, Topic[]> = {
  "domain-taken-which-route-to-take": ["taken-domain", "buy-domain", "trademark", "contact-owner"],
  "buy-listed-domain-buy-now-lease-to-own-or-broker": ["buy-domain", "taken-domain", "payment"],
  "reach-a-domain-owner-when-whois-is-redacted": ["contact-owner", "ownership-lookup", "taken-domain"],
  "udrp-or-buy-the-domain": ["trademark", "buy-domain", "taken-domain"],
  "who-owns-this-domain-what-a-lookup-shows": ["ownership-lookup", "contact-owner", "taken-domain", "parked"],
  "who-hosts-a-website-vs-who-registered-its-domain": ["ownership-lookup", "hosting", "contact-owner"],
  "paying-for-a-domain-through-escrow": ["payment", "buy-domain", "broker"],
  "parked-domain-meaning-for-sale-parking-revenue": ["parked", "taken-domain", "selling"],
  "premium-domain-price-renewal-10-year-cost": ["premium", "value", "renewal-cost"],
  "where-to-sell-a-domain-commissions-and-payouts": ["selling", "value"],
  "domain-flipping-sell-through-break-even": ["selling", "value", "renewal-cost"],
  "what-a-domain-is-worth-2026-reported-sales": ["value", "selling", "buy-domain"],
  "domain-broker-fees-buyer-and-seller": ["broker", "buy-domain", "selling", "payment"],
  "premium-domain-brokers-compared": ["broker", "selling", "premium"],
  "why-premium-domains-are-so-expensive": ["premium", "value", "renewal-cost"],
};

/** What each indexed page is about, most important topic first. Keys are site paths. */
export const PAGE_TOPICS: Record<string, Topic[]> = {
  "/": ["taken-domain", "buy-domain", "value", "ownership-lookup", "selling"],
  "/guides/alternatives-when-the-domain-name-you-want-is-taken": ["taken-domain", "contact-owner", "trademark", "buy-domain", "ownership-lookup"],
  "/guides/how-to-find-out-who-owns-a-domain": ["ownership-lookup", "contact-owner", "hosting", "taken-domain"],
  "/guides/how-to-find-a-domain-name-similar-to-a-taken-one": ["taken-domain", "trademark", "buy-domain", "parked"],
  "/guides/how-to-check-a-used-domains-history-before-buying": ["parked", "ownership-lookup", "buy-domain"],
  "/guides/what-signals-make-a-domain-name-valuable": ["value", "premium", "selling", "renewal-cost"],
  "/guides/how-to-score-a-domain-name-for-branding": ["value", "trademark", "premium"],
  "/guides/how-to-pick-a-domain-name-that-is-easy-to-say": ["taken-domain", "value"],
  "/guides/how-to-shortlist-domain-names-for-a-new-company": ["taken-domain", "trademark", "value"],
  "/guides/how-do-ai-assistants-choose-which-brand-to-recommend": ["trademark", "taken-domain"],
};

/** Pages with a narrower link to the blog get fewer links (default RELATED_MAX). */
export const PAGE_MAX: Record<string, number> = {
  "/guides/how-to-find-out-who-owns-a-domain": 4,
  "/guides/how-to-find-a-domain-name-similar-to-a-taken-one": 4,
  "/guides/how-to-check-a-used-domains-history-before-buying": 3,
  "/guides/how-to-shortlist-domain-names-for-a-new-company": 3,
  "/guides/how-to-score-a-domain-name-for-branding": 2,
  "/guides/how-to-pick-a-domain-name-that-is-easy-to-say": 2,
  "/guides/how-do-ai-assistants-choose-which-brand-to-recommend": 2,
};

/** Blog posts link up to this many sibling posts. */
export const POST_RELATED_MAX = 4;

export const RELATED_MIN = 2;
export const RELATED_MAX = 5;

export type RelatedLink = { title: string; href: string };

/**
 * Whether a post shares the page's real topic: its own first topic is one of the page's topics, or, when
 * the page is itself a post, the page's first topic is one of the candidate's first two.
 */
export function sharesRealTopic(pageTopics: readonly Topic[], postTopics: readonly Topic[], pageIsPost: boolean): boolean {
  return pageTopics.includes(postTopics[0]) || (pageIsPost && postTopics.slice(0, 2).includes(pageTopics[0]));
}

/** Up to RELATED_MAX (or the page's PAGE_MAX) live posts for a page, by weighted topic overlap; ties keep the blog's own order. */
export function relatedArticles(pagePath: string, max = PAGE_MAX[pagePath] ?? (pagePath.startsWith("/blog/") ? POST_RELATED_MAX : RELATED_MAX)): RelatedLink[] {
  // A blog post links its sibling posts by its own topics (never itself), so no post is a dead end for crawlers.
  const self = pagePath.startsWith("/blog/") ? pagePath.slice("/blog/".length) : undefined;
  const topics = PAGE_TOPICS[pagePath] ?? (self ? POST_TOPICS[self] : undefined);
  if (!topics) return [];
  const weight = (t: Topic) => {
    const i = topics.indexOf(t);
    return i < 0 ? 0 : topics.length - i;
  };
  // A post's own topics weigh by position too (first = 1, last = 1/n), so its lead topic counts most.
  const score = (own: Topic[]) => own.reduce((s, t, j) => s + (weight(t) * (own.length - j)) / own.length, 0);
  const links = listPosts(false)
    .filter((p) => p.status === "approved" && POST_TOPICS[p.slug] && p.slug !== self && sharesRealTopic(topics, POST_TOPICS[p.slug], Boolean(self)))
    .map((p, order) => ({ p, order, score: score(POST_TOPICS[p.slug]) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, Math.min(max, RELATED_MAX))
    .map(({ p }) => ({ title: p.title, href: blogPostPath(p.slug) }));
  return links.length >= RELATED_MIN ? links : [];
}
