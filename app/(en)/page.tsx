import type { Metadata } from "next";
import Link from "next/link";
import { SearchPageClient } from "@/components/search/SearchPageClient";
import { RelatedArticles } from "@/components/blog/RelatedArticles";
import { getSiteUrl, jsonLdString, ogBase, SITE_DESCRIPTION, SITE_NAME, WEBSITE_ID } from "@/lib/site";
import { withLanguageAlternates } from "@/lib/i18n/metadata";
import { addWorkTranslations } from "@/lib/i18n/jsonld";

const TITLE = `Domain Name Scoring and Comparison | ${SITE_NAME}`;

export const metadata: Metadata = withLanguageAlternates("/", {
  alternates: { canonical: `${getSiteUrl()}/` },
  // The root title template doesn't apply to the root segment, so set the full title here.
  title: { absolute: TITLE },
  description: SITE_DESCRIPTION,
  openGraph: {
    ...ogBase(),
    title: TITLE,
    description: SITE_DESCRIPTION,
    type: "website",
    url: `${getSiteUrl()}/`,
  },
});

/** The home page as a WebPage node (its language versions link to it with translationOfWork). */
function homeJsonLd() {
  const site = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${site}/#webpage`,
        url: `${site}/`,
        name: TITLE,
        description: SITE_DESCRIPTION,
        isPartOf: { "@id": WEBSITE_ID() },
        inLanguage: "en",
      },
    ],
  };
}

const link = "font-medium text-[var(--theme-primary)] underline";

/** Maps the common naming situations to the guide that answers them. */
const DECISION_GUIDES = [
  {
    situation: "Naming a new company",
    href: "/guides/how-to-shortlist-domain-names-for-a-new-company",
    label: "Go from 40 ideas to one domain in seven steps",
  },
  {
    situation: "Choosing how much brand vs SEO matters",
    href: "/guides/how-to-score-a-domain-name-for-branding",
    label: "Set scorecard weights before you look at names",
  },
  {
    situation: "Paying a premium price",
    href: "/guides/what-signals-make-a-domain-name-valuable",
    label: "Separate use value from resale value",
  },
  {
    situation: "Buying a domain someone used before",
    href: "/guides/how-to-check-a-used-domains-history-before-buying",
    label: "Audit its history, links and blocklist status",
  },
  {
    situation: "Your first choice is taken",
    href: "/guides/alternatives-when-the-domain-name-you-want-is-taken",
    label: "Buy it, backorder it or pick an alternative",
  },
  {
    situation: "Wanting AI assistants to name you",
    href: "/guides/how-do-ai-assistants-choose-which-brand-to-recommend",
    label: "See how small a part the domain plays, and what matters more",
  },
];

/**
 * Buying from or selling to another owner: links from the home page to the marketplace answers and the broker,
 * selling and owner-contact posts (indexing fix 2026-12-14: these were "Discovered - currently not indexed" or unknown
 * to Google). Each label is the target page's own question, shortened.
 */
const MARKET_LINKS = [
  { situation: "Selling a domain you own", href: "/answers/where-can-i-sell-my-domain-name", label: "Where can I sell my domain name?" },
  { situation: "Comparing seller fees", href: "/answers/which-marketplace-has-the-lowest-commission-for-selling-domains", label: "Which marketplace has the lowest commission for selling domains?" },
  { situation: "Choosing between the large marketplaces", href: "/answers/sedo-vs-dynadot-vs-afternic", label: "Sedo vs Dynadot vs Afternic: where should I sell?" },
  { situation: "Selling at $500, $5,000 or $50,000", href: "/blog/where-to-sell-a-domain-commissions-and-payouts", label: "Where to sell a domain: commissions and what you keep" },
  { situation: "Hiring a broker", href: "/blog/premium-domain-brokers-compared", label: "Premium domain brokers compared: fees, minimums and escrow" },
  { situation: "Paying or receiving a broker fee", href: "/blog/domain-broker-fees-buyer-and-seller", label: "Domain broker fees: what a buyer or a seller pays" },
  { situation: "The name you want is registered", href: "/answers/how-do-i-buy-a-domain-that-is-already-registered", label: "How do I buy a domain that is already registered?" },
  { situation: "Paying through escrow", href: "/answers/domain-escrow-services-compared", label: "Which domain escrow service costs least, and who holds the money?" },
  { situation: "Paying in installments", href: "/answers/domain-lease-to-own-and-payment-plans-compared", label: "Which domain lease-to-own and payment plans are there, and who holds the domain?" },
  { situation: "Deciding whether a broker pays off", href: "/answers/is-a-domain-buyer-broker-worth-it", label: "Is a domain buyer broker worth it?" },
  { situation: "Adding up the full cost of a taken name", href: "/answers/cost-to-buy-a-domain-someone-already-owns", label: "What does it cost to buy a domain someone already owns?" },
  { situation: "Checking the seller really owns it", href: "/answers/how-brokers-verify-domain-ownership", label: "How does a domain broker check that the seller owns the domain?" },
  { situation: "Reading a broker's terms", href: "/answers/domain-buyer-broker-agreement-terms", label: "What's in a domain buyer-broker agreement?" },
  { situation: "Comparing Saw.com with Sedo", href: "/answers/saw-com-vs-sedo-buyer-broker-fees", label: "Saw.com vs Sedo: buyer broker fees compared" },
  { situation: "Comparing Saw.com with Brannans", href: "/answers/saw-com-vs-brannans-buyer-broker-fees", label: "Saw.com vs Brannans: buyer broker fees compared" },
  { situation: "Comparing Saw.com with MediaOptions", href: "/answers/saw-com-vs-mediaoptions-buyer-broker-fees", label: "Saw.com vs MediaOptions: buyer broker fees compared" },
  { situation: "Shopping listed names", href: "/answers/which-marketplaces-sell-domain-names", label: "Which marketplaces sell domain names?" },
  { situation: "Buying an expired or aged name", href: "/answers/where-can-i-buy-expired-or-aged-domains", label: "Where can I buy expired or aged domains?" },
  { situation: "The owner is hidden in WHOIS", href: "/blog/reach-a-domain-owner-when-whois-is-redacted", label: "How to reach a domain owner when WHOIS is redacted" },
  { situation: "The name shows a parked page", href: "/blog/parked-domain-meaning-for-sale-parking-revenue", label: "What a parked domain means and whether it's for sale" },
];

function HomeIntro() {
  return (
    <header className="mb-6 max-w-3xl space-y-3">
      <h1 className="text-2xl font-bold tracking-tight text-[var(--on-surface)] md:text-3xl">
        {SITE_NAME}: score and compare domain names for brand, SEO and AI clarity
      </h1>
      <p className="leading-relaxed text-[var(--on-surface-variant)]">
        Describe what you are building and why you are buying a domain. {SITE_NAME} generates candidate
        names, checks which ones you can actually register or buy, and scores each one 0–100 on brand
        strength, search relevance, AI/entity clarity, extension trust, resale potential and value for
        money. The weights follow your buying intent, so a local plumber and a SaaS startup get different
        rankings from the same list. Scores come from the name itself, not traffic data:{" "}
        <Link href="/methodology" className={link}>see how each score is calculated</Link>, or read the{" "}
        <Link href="/guides" className={link}>domain name decision guides</Link> first.
      </p>
    </header>
  );
}

function HomeGuides() {
  return (
    <section aria-labelledby="home-guides" className="space-y-3">
      <h2 id="home-guides" className="text-base font-semibold text-[var(--on-surface)]">
        Guides for the decision you are making
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {DECISION_GUIDES.map((g) => (
          <li
            key={g.href}
            className="rounded-[var(--radius-lg)] border border-[var(--outline-variant)] bg-white p-4"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--on-surface-variant)]">
              {g.situation}
            </p>
            <Link href={g.href} className={`mt-1 block text-sm ${link}`}>
              {g.label}
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-sm">
        <Link href="/guides" className={link}>Browse all domain name guides</Link>
        {" · "}
        <Link href="/compare" className={link}>Compare a shortlist side by side</Link>
        {" · "}
        <Link href="/blog" className={link}>Read the blog</Link>
      </p>
      <RelatedArticles path="/" className="space-y-2 pt-4" />
    </section>
  );
}

function HomeMarket() {
  return (
    <section aria-labelledby="home-market" className="space-y-3 pt-4">
      <h2 id="home-market" className="text-base font-semibold text-[var(--on-surface)]">
        Buying or selling a domain someone already owns
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {MARKET_LINKS.map((g) => (
          <li
            key={g.href}
            className="rounded-[var(--radius-lg)] border border-[var(--outline-variant)] bg-white p-4"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--on-surface-variant)]">
              {g.situation}
            </p>
            <Link href={g.href} className={`mt-1 block text-sm ${link}`}>
              {g.label}
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-sm">
        <Link href="/answers" className={link}>All domain marketplace answers</Link>
      </p>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(addWorkTranslations(homeJsonLd(), "/")) }} />
      <SearchPageClient intro={<HomeIntro />} guides={<><HomeGuides /><HomeMarket /></>} />
    </>
  );
}
