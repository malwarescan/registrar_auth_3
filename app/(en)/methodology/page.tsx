import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { InlineText } from "@/components/ui/InlineText";
import { SIGNAL_MODEL, OVERALL_SCORE_NOTE } from "@/lib/guides/signal-model";
import { BLANK_CELL_NOTE } from "@/lib/blank-cell";
import { markdownUrlFor } from "@/lib/ai/paths";
import {
  METHODOLOGY_CHECKS,
  METHODOLOGY_CHECKS_HEADING,
  METHODOLOGY_DESCRIPTION,
  METHODOLOGY_H1,
  METHODOLOGY_INTRO,
  METHODOLOGY_LIMITS_LABEL,
  METHODOLOGY_MODIFIED,
  METHODOLOGY_OVERALL_HEADING,
  METHODOLOGY_SCORES_HEADING,
  METHODOLOGY_TABLES_HEADING,
  METHODOLOGY_TABLES_TEXT,
  METHODOLOGY_TITLE,
  METHODOLOGY_WEIGHTS_NOTE,
} from "@/lib/pages/copy";
import { getSiteUrl, jsonLdString, ogBase, ORG_ID, WEBSITE_ID } from "@/lib/site";

const TITLE = METHODOLOGY_TITLE;
const DESCRIPTION = METHODOLOGY_DESCRIPTION;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${getSiteUrl()}/methodology`, types: { "text/markdown": `${getSiteUrl()}${markdownUrlFor("/methodology")}` } },
  openGraph: { ...ogBase(), title: TITLE, description: DESCRIPTION, type: "article", url: `${getSiteUrl()}/methodology` },
};

const card = "rounded-[var(--radius-lg)] border border-[var(--outline-variant)] bg-white p-4";
const muted = "text-[var(--on-surface-variant)]";

export default function MethodologyPage() {
  const url = `${getSiteUrl()}/methodology`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "@id": `${url}#article`,
    headline: TITLE,
    description: DESCRIPTION,
    url,
    mainEntityOfPage: { "@id": url },
    isPartOf: { "@id": WEBSITE_ID() },
    author: { "@id": ORG_ID() },
    publisher: { "@id": ORG_ID() },
    dateModified: METHODOLOGY_MODIFIED,
    inLanguage: "en",
  };
  return (
    <PageShell headerTitle="Methodology" showSearch={false}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <article className="mx-auto max-w-3xl space-y-6 text-[var(--on-surface)]">
        <header className="space-y-3">
          <h1 className="text-2xl font-bold md:text-3xl">{METHODOLOGY_H1}</h1>
          <p className="text-lg leading-relaxed">{METHODOLOGY_INTRO}</p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-bold">{METHODOLOGY_SCORES_HEADING}</h2>
          <dl className="space-y-3">
            {Object.values(SIGNAL_MODEL).map((s) => (
              <div key={s.key} id={s.key} className={card}>
                <dt className="font-semibold">{s.label}</dt>
                <dd className="mt-1 text-sm">{s.computedFrom}</dd>
                <dd className={`mt-1 text-sm ${muted}`}>
                  <span className="font-medium">{METHODOLOGY_LIMITS_LABEL}</span> {s.limits}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold">{METHODOLOGY_OVERALL_HEADING}</h2>
          <p>{OVERALL_SCORE_NOTE}</p>
          <p className={`text-sm ${muted}`}>
            <InlineText text={METHODOLOGY_WEIGHTS_NOTE} />
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold">{METHODOLOGY_CHECKS_HEADING}</h2>
          <ul className="list-disc space-y-1 pl-6">
            {METHODOLOGY_CHECKS.map((c) => (
              <li key={c}>
                <InlineText text={c} />
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-2" id="comparison-tables">
          <h2 className="text-xl font-bold">{METHODOLOGY_TABLES_HEADING}</h2>
          <p>
            {METHODOLOGY_TABLES_TEXT} {BLANK_CELL_NOTE}
          </p>
        </section>
      </article>
    </PageShell>
  );
}
