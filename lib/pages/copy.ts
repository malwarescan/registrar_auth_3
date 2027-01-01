/**
 * Copy of the site's non-article pages (home, about, methodology, compare, the guides/blog/answers indexes, /appraisal).
 * The HTML pages and their Markdown copies (lib/pages/markdown.ts, served at <url>.md) both read from here, so the two
 * never drift. Inline text supports [label](href) and **bold** (components/ui/InlineText.tsx renders it on the page).
 */
import { OPERATOR, SITE_NAME } from "@/lib/site";

export type LinkItem = { href: string; label: string };
export type Situation = { situation: string; href: string; label: string };
export type Section = { heading: string; paragraphs: string[] };

/* ------------------------------------------------------------------ home */

export const HOME_TITLE = `Domain Name Scoring and Comparison | ${SITE_NAME}`;
export const HOME_H1 = `${SITE_NAME}: score and compare domain names for brand, SEO and AI clarity`;
export const HOME_INTRO =
  `Describe what you are building and why you are buying a domain. ${SITE_NAME} generates candidate names, checks which ones you can actually register or buy, and scores each one 0–100 on brand strength, search relevance, AI/entity clarity, extension trust, resale potential and value for money. The weights follow your buying intent, so a local plumber and a SaaS startup get different rankings from the same list. Scores come from the name itself, not traffic data: [see how each score is calculated](/methodology), or read the [domain name decision guides](/guides) first.`;

export const HOME_GUIDES_HEADING = "Guides for the decision you are making";
/** Maps the common naming situations to the guide that answers them. */
export const DECISION_GUIDES: Situation[] = [
  { situation: "Naming a new company", href: "/guides/how-to-shortlist-domain-names-for-a-new-company", label: "Go from 40 ideas to one domain in seven steps" },
  { situation: "Choosing how much brand vs SEO matters", href: "/guides/how-to-score-a-domain-name-for-branding", label: "Set scorecard weights before you look at names" },
  { situation: "Paying a premium price", href: "/guides/what-signals-make-a-domain-name-valuable", label: "Separate use value from resale value" },
  { situation: "Buying a domain someone used before", href: "/guides/how-to-check-a-used-domains-history-before-buying", label: "Audit its history, links and blocklist status" },
  { situation: "Your first choice is taken", href: "/guides/alternatives-when-the-domain-name-you-want-is-taken", label: "Buy it, backorder it or pick an alternative" },
  { situation: "Wanting AI assistants to name you", href: "/guides/how-do-ai-assistants-choose-which-brand-to-recommend", label: "See how small a part the domain plays, and what matters more" },
];
export const HOME_GUIDES_LINKS: LinkItem[] = [
  { href: "/guides", label: "Browse all domain name guides" },
  { href: "/compare", label: "Compare a shortlist side by side" },
  { href: "/blog", label: "Read the blog" },
];

export const HOME_MARKET_HEADING = "Buying or selling a domain someone already owns";
/**
 * Buying from or selling to another owner: links from the home page to the marketplace answers and the broker,
 * selling and owner-contact posts (indexing fix 2026-12-14: these were "Discovered - currently not indexed" or unknown
 * to Google). Each label is the target page's own question, shortened.
 */
export const MARKET_LINKS: Situation[] = [
  { situation: "Selling a domain you own", href: "/answers/where-can-i-sell-my-domain-name", label: "Where can I sell my domain name?" },
  { situation: "Comparing seller fees", href: "/answers/which-marketplace-has-the-lowest-commission-for-selling-domains", label: "Which marketplace has the lowest commission for selling domains?" },
  { situation: "Choosing between the large marketplaces", href: "/answers/sedo-vs-dynadot-vs-afternic", label: "Sedo vs Dynadot vs Afternic: where should I sell?" },
  { situation: "Moving off Sedo", href: "/answers/sedo-alternatives", label: "What are the alternatives to Sedo?" },
  { situation: "Your Dan.com listings moved to Afternic", href: "/answers/afternic-and-dan-com-alternatives", label: "What are the alternatives to Afternic and Dan.com?" },
  { situation: "You already have a buyer", href: "/answers/domain-payment-services-for-a-private-sale", label: "How do I take payment for a domain when I already have a buyer?" },
  { situation: "Selling at $500, $5,000 or $50,000", href: "/blog/where-to-sell-a-domain-commissions-and-payouts", label: "Where to sell a domain: commissions and what you keep" },
  { situation: "Hiring a broker", href: "/blog/premium-domain-brokers-compared", label: "Premium domain brokers compared: fees, minimums and escrow" },
  { situation: "Paying or receiving a broker fee", href: "/blog/domain-broker-fees-buyer-and-seller", label: "Domain broker fees: what a buyer or a seller pays" },
  { situation: "The name you want is registered", href: "/answers/how-do-i-buy-a-domain-that-is-already-registered", label: "How do I buy a domain that is already registered?" },
  { situation: "Paying through escrow", href: "/answers/domain-escrow-services-compared", label: "Which domain escrow service costs least, and who holds the money?" },
  { situation: "Paying in installments", href: "/answers/domain-lease-to-own-and-payment-plans-compared", label: "Which domain lease-to-own and payment plans are there, and who holds the domain?" },
  { situation: "Adding up a payment plan's cost", href: "/answers/how-domain-payment-plans-work-and-what-they-cost", label: "How do domain payment plans work, and what do they cost the buyer?" },
  { situation: "Deciding whether a broker pays off", href: "/answers/is-a-domain-buyer-broker-worth-it", label: "Is a domain buyer broker worth it?" },
  { situation: "Pricing a taken name by its type", href: "/answers/taken-domain-price-ranges-by-name-type", label: "How much does a taken domain cost? Price ranges by name type" },
  { situation: "Adding up the full cost of a taken name", href: "/answers/cost-to-buy-a-domain-someone-already-owns", label: "What does it cost to buy a domain someone already owns?" },
  { situation: "Timing a purchase from offer to transfer", href: "/answers/how-long-does-it-take-to-buy-a-taken-domain", label: "How long does it take to buy a taken domain?" },
  { situation: "Negotiating with the owner", href: "/answers/how-to-negotiate-to-buy-a-domain", label: "How do you negotiate to buy a domain name?" },
  { situation: "Keeping your name out of the deal", href: "/answers/buy-a-domain-anonymously", label: "How do you buy a domain anonymously?" },
  { situation: "Selling a name you own, step by step", href: "/answers/how-to-sell-a-domain-name", label: "How do you sell a domain name?" },
  { situation: "Estimating what your name would sell for", href: "/answers/how-much-is-my-domain-worth", label: "How much is my domain worth?" },
  { situation: "Finding a broker for a purchase or sale", href: "/answers/list-of-domain-brokers", label: "List of domain brokers: who they work for, fees and how to engage" },
  { situation: "Working out what you keep after a sale", href: "/seller-proceeds", label: "Domain sale proceeds calculator" },
  { situation: "Comparing Afternic with Saw.com as a seller", href: "/answers/afternic-fees-vs-saw-com", label: "Afternic fees vs Saw.com: what a seller keeps" },
  { situation: "Checking an appraisal against real sales", href: "/answers/how-accurate-are-domain-appraisals", label: "How accurate are domain appraisals? 50 reported sales tested" },
  { situation: "Checking the seller really owns it", href: "/answers/how-brokers-verify-domain-ownership", label: "How does a domain broker check that the seller owns the domain?" },
  { situation: "Reading a broker's terms", href: "/answers/domain-buyer-broker-agreement-terms", label: "What's in a domain buyer-broker agreement?" },
  { situation: "Comparing Saw.com with Sedo", href: "/answers/saw-com-vs-sedo-buyer-broker-fees", label: "Saw.com vs Sedo: buyer broker fees compared" },
  { situation: "Comparing Saw.com with Brannans", href: "/answers/saw-com-vs-brannans-buyer-broker-fees", label: "Saw.com vs Brannans: buyer broker fees compared" },
  { situation: "Comparing Saw.com with MediaOptions", href: "/answers/saw-com-vs-mediaoptions-buyer-broker-fees", label: "Saw.com vs MediaOptions: buyer broker fees compared" },
  { situation: "Comparing Saw.com with GoDaddy", href: "/answers/saw-com-vs-godaddy-domain-broker-fees", label: "Saw.com vs GoDaddy: buyer broker fees compared" },
  { situation: "Comparing broker and marketplace fees", href: "/answers/domain-broker-and-marketplace-fees-compared", label: "How do domain broker and marketplace fees compare?" },
  { situation: "Shopping listed names", href: "/answers/which-marketplaces-sell-domain-names", label: "Which marketplaces sell domain names?" },
  { situation: "Buying an expired or aged name", href: "/answers/where-can-i-buy-expired-or-aged-domains", label: "Where can I buy expired or aged domains?" },
  { situation: "The owner is hidden in WHOIS", href: "/blog/reach-a-domain-owner-when-whois-is-redacted", label: "How to reach a domain owner when WHOIS is redacted" },
  { situation: "The name shows a parked page", href: "/blog/parked-domain-meaning-for-sale-parking-revenue", label: "What a parked domain means and whether it's for sale" },
];
export const HOME_MARKET_LINK: LinkItem = { href: "/answers", label: "All domain marketplace answers" };

/* ------------------------------------------------------------------ about */

export const ABOUT_TITLE = `About ${SITE_NAME}: Domain Name Scoring Run by ${OPERATOR.name}`;
export const ABOUT_DESCRIPTION = `${SITE_NAME} is a domain name scoring and comparison tool run by ${OPERATOR.name}. What it does, where its data comes from and what its scores can't tell you.`;
export const ABOUT_H1 = `About ${SITE_NAME}`;
export const ABOUT_INTRO = `${SITE_NAME} is run by [${OPERATOR.name}](${OPERATOR.url}), an ICANN-accredited domain registrar. It helps you choose a domain name: describe what you are building, and it generates candidates, checks which ones can be registered or bought, and scores each one for brand strength, search relevance, AI/entity clarity, trust, resale potential and value for money.`;
export const ABOUT_SECTIONS: Section[] = [
  {
    heading: "Where the data comes from",
    paragraphs: [
      `Availability and prices come from ${OPERATOR.name}, and buy links go to ${OPERATOR.name}'s registration or marketplace pages. The scores are calculated by ${SITE_NAME} from the name itself and the words in your search. They are not traffic, ranking or appraisal data.`,
    ],
  },
  {
    heading: "What the scores can't tell you",
    paragraphs: [
      "No score here listens to a name, searches trademark registers or reads a domain's history. The guides say plainly which checks you still have to do yourself, and the [methodology page](/methodology) lists every formula.",
    ],
  },
];
export const ABOUT_START_HEADING = "Start here";
export const ABOUT_START: LinkItem[] = [
  { href: "/", label: "Search and score domain names" },
  { href: "/compare", label: "Compare a shortlist side by side" },
  { href: "/guides", label: "Read the domain name decision guides" },
];

/* ------------------------------------------------------------------ methodology */

export const METHODOLOGY_TITLE = "How the Domain Scores Are Calculated";
export const METHODOLOGY_DESCRIPTION =
  "How each domain score is computed (Brand Strength, Marketing Clarity, Search Relevance, AI/Entity Clarity, Trust, Resale, Value) and what each measures.";
export const METHODOLOGY_MODIFIED = "2026-12-12";
export const METHODOLOGY_H1 = "How the domain scores are calculated";
export const METHODOLOGY_INTRO = `Every candidate gets seven 0–100 scores, computed from two inputs only: the domain name itself and the words in your search. ${SITE_NAME} doesn't use traffic, backlinks, search volume or sales data, so read the scores as consistent rules applied to every name, not as predictions.`;
export const METHODOLOGY_SCORES_HEADING = "The seven scores";
export const METHODOLOGY_LIMITS_LABEL = "Doesn't measure:";
export const METHODOLOGY_OVERALL_HEADING = "The overall score and risk";
export const METHODOLOGY_WEIGHTS_NOTE =
  "The starting weights for each buying intent are listed in the [branding scorecard guide](/guides/how-to-score-a-domain-name-for-branding).";
export const METHODOLOGY_CHECKS_HEADING = "What you still have to check yourself";
export const METHODOLOGY_CHECKS = [
  "How the name sounds: run the [radio test](/guides/how-to-pick-a-domain-name-that-is-easy-to-say).",
  "A used domain's past content, links and blocklist status: follow the [history audit](/guides/how-to-check-a-used-domains-history-before-buying).",
  "Trademark conflicts in your category: search your national trademark register.",
];
export const METHODOLOGY_TABLES_HEADING = "Comparison tables";
export const METHODOLOGY_TABLES_TEXT =
  "Fees, terms and capabilities in the guide, answer and blog tables come from each company's own pages, with the date we checked them.";

/* ------------------------------------------------------------------ compare */

export const COMPARE_TITLE = "Compare Domain Names Side by Side";
export const COMPARE_DESCRIPTION =
  "Put two or three domain names side by side and see which wins on brand strength, search relevance, AI clarity, trust, resale, value and what each costs.";
export const COMPARE_H1 = "Compare domain names side by side";
export const COMPARE_INTRO =
  "A comparison answers one question: of the two or three names you are still considering, which is the best trade-off for your business? Each name is scored against the same search words, so the numbers are directly comparable. The page shows three views of the same data.";
export const COMPARE_VIEWS = [
  "**Trade-off map**: plots Brand Strength against Search Relevance, so you can see whether each finalist is a brand-style name or a keyword-style one.",
  "**Comparison matrix**: ranks the names 1–3 on brand, SEO and AI/entity clarity, so a name that leads on one signal but trails on the others is easy to spot.",
  "**Decision summary**: three ways to choose (brand focus, search and value focus, or the best balance) and which name wins under each, with a buy link when the winner can be registered or bought now.",
];
export const COMPARE_NOTE =
  "Scores are heuristics computed from the name and your query, not traffic or appraisal data. [Read how each score is calculated](/methodology). Not sure which names belong in the comparison yet? Start with [how to shortlist domain names](/guides/how-to-shortlist-domain-names-for-a-new-company), set your priorities with the [branding scorecard weights](/guides/how-to-score-a-domain-name-for-branding), or, if a finalist was used before, run the [used-domain history audit](/guides/how-to-check-a-used-domains-history-before-buying) before you buy.";
export const EXAMPLE_HREF = "/compare?domains=brightnest-com,smartecohome-com,ecohometech-net&q=smart%20eco%20home";
export const COMPARE_EXAMPLE: LinkItem = { href: EXAMPLE_HREF, label: "Open the example: brightnest.com vs smartecohome.com vs ecohometech.net" };

/* ------------------------------------------------------------------ indexes */

export const GUIDES_INDEX_TITLE = "Domain Name Decision Guides";
export const GUIDES_INDEX_DESCRIPTION =
  "Guides to choosing a domain name: score names for branding, judge what makes a domain valuable, buy one that is taken, and audit a used domain's history.";
export const GUIDES_INDEX_H1 = "Domain name decision guides";
export const GUIDES_INDEX_INTRO =
  "Practical frameworks for choosing a domain: what to score, how to weigh trade-offs, and when to walk away. Each guide answers one question and says which checks the scores can't do for you. The formulas behind every score are on the [methodology page](/methodology).";
export const GUIDES_INDEX_COMPARISONS = "Comparisons";
/** The broker comparison is a blog post; the guides index links it under "Comparisons". */
export const GUIDES_INDEX_BROKERS_SLUG = "premium-domain-brokers-compared";
export const GUIDES_INDEX_OUTRO = "Ready to try it? [Search and score domain names](/) or [compare your shortlist](/compare).";

export const BLOG_INDEX_TITLE = "Blog: taken-domain decisions";
export const BLOG_INDEX_H1 = "Blog";
export const BLOG_INDEX_DESCRIPTION =
  "Decision walkthroughs for domains someone else already owns: which route fits, what escrow and transfers cost, and when a trademark complaint applies. Every figure comes from an official page with its check date.";
/** Meta description (135–155 characters); the page intro keeps BLOG_INDEX_DESCRIPTION. */
export const BLOG_INDEX_META_DESCRIPTION =
  "Decision walkthroughs for domains someone else owns: which route fits, what escrow, brokers and transfers cost, and when a trademark complaint applies.";

export const ANSWERS_INDEX_TITLE = "Domain Marketplace Answers";
export const ANSWERS_INDEX_DESCRIPTION =
  "Short, sourced answers to domain marketplace questions: where to sell, which marketplace charges the lowest commission, and how to buy a registered domain.";
export const ANSWERS_INDEX_H1 = "Domain marketplace answers";
export const ANSWERS_INDEX_INTRO =
  "Each page answers one question in its first sentence, then shows the evidence: one row per marketplace, every value from that marketplace's own page with the date we checked it.";
export const ANSWERS_INDEX_FULL = "Full comparison:";
