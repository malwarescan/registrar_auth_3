import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SearchPageClient } from "@/components/search/SearchPageClient";
import { RelatedArticles } from "@/components/blog/RelatedArticles";
import { getSiteUrl, jsonLdString, ogBase, SITE_DESCRIPTION, WEBSITE_ID } from "@/lib/site";
import { withLanguageAlternates } from "@/lib/i18n/metadata";
import { addWorkTranslations } from "@/lib/i18n/jsonld";
import { markdownUrlFor } from "@/lib/ai/paths";
import { InlineText } from "@/components/ui/InlineText";
import {
  DECISION_GUIDES,
  HOME_GUIDES_HEADING,
  HOME_GUIDES_LINKS,
  HOME_H1,
  HOME_INTRO,
  HOME_MARKET_HEADING,
  HOME_MARKET_LINK,
  HOME_TITLE,
  MARKET_LINKS,
} from "@/lib/pages/copy";

const TITLE = HOME_TITLE;

export const metadata: Metadata = withLanguageAlternates("/", {
  alternates: { canonical: `${getSiteUrl()}/`, types: { "text/markdown": `${getSiteUrl()}${markdownUrlFor("/")}` } },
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

function HomeIntro() {
  return (
    <header className="mb-6 max-w-3xl space-y-3">
      <h1 className="text-2xl font-bold tracking-tight text-[var(--on-surface)] md:text-3xl">
        {HOME_H1}
      </h1>
      <p className="leading-relaxed text-[var(--on-surface-variant)]">
        <InlineText text={HOME_INTRO} />
      </p>
    </header>
  );
}

function HomeGuides() {
  return (
    <section aria-labelledby="home-guides" className="space-y-3">
      <h2 id="home-guides" className="text-base font-semibold text-[var(--on-surface)]">
        {HOME_GUIDES_HEADING}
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
        {HOME_GUIDES_LINKS.map((l, i) => (
          <Fragment key={l.href}>
            {i > 0 && " · "}
            <Link href={l.href} className={link}>{l.label}</Link>
          </Fragment>
        ))}
      </p>
      <RelatedArticles path="/" className="space-y-2 pt-4" />
    </section>
  );
}

function HomeMarket() {
  return (
    <section aria-labelledby="home-market" className="space-y-3 pt-4">
      <h2 id="home-market" className="text-base font-semibold text-[var(--on-surface)]">
        {HOME_MARKET_HEADING}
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
        <Link href={HOME_MARKET_LINK.href} className={link}>{HOME_MARKET_LINK.label}</Link>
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
