import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { InlineText } from "@/components/ui/InlineText";
import { markdownUrlFor } from "@/lib/ai/paths";
import { ABOUT_DESCRIPTION, ABOUT_H1, ABOUT_INTRO, ABOUT_SECTIONS, ABOUT_START, ABOUT_START_HEADING, ABOUT_TITLE } from "@/lib/pages/copy";
import { getSiteUrl, jsonLdString, ogBase, ORG_ID, SITE_NAME, WEBSITE_ID } from "@/lib/site";

const TITLE = ABOUT_TITLE;
const DESCRIPTION = ABOUT_DESCRIPTION;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${getSiteUrl()}/about`, types: { "text/markdown": `${getSiteUrl()}${markdownUrlFor("/about")}` } },
  openGraph: { ...ogBase(), title: TITLE, description: DESCRIPTION, type: "website", url: `${getSiteUrl()}/about` },
};

const link = "font-medium text-[var(--theme-primary)] underline";

export default function AboutPage() {
  const url = `${getSiteUrl()}/about`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": url,
    url,
    name: `About ${SITE_NAME}`,
    isPartOf: { "@id": WEBSITE_ID() },
    about: { "@id": ORG_ID() },
    inLanguage: "en",
  };
  return (
    <PageShell headerTitle="About" showSearch={false}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <article className="mx-auto max-w-3xl space-y-6 text-[var(--on-surface)]">
        <header className="space-y-3">
          <h1 className="text-2xl font-bold md:text-3xl">{ABOUT_H1}</h1>
          <p className="text-lg leading-relaxed">
            <InlineText text={ABOUT_INTRO} />
          </p>
        </header>

        {ABOUT_SECTIONS.map((s) => (
          <section key={s.heading} className="space-y-2">
            <h2 className="text-xl font-bold">{s.heading}</h2>
            {s.paragraphs.map((p) => (
              <p key={p}>
                <InlineText text={p} />
              </p>
            ))}
          </section>
        ))}

        <section className="space-y-2">
          <h2 className="text-xl font-bold">{ABOUT_START_HEADING}</h2>
          <ul className="list-disc space-y-1 pl-6">
            {ABOUT_START.map((l) => (
              <li key={l.href}><Link href={l.href} className={link}>{l.label}</Link></li>
            ))}
          </ul>
        </section>
      </article>
    </PageShell>
  );
}
