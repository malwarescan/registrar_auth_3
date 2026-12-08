import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { ANSWERS_DISCLOSURE, ANSWERS_PATH, PILLARS, answerPath, answersForPillar } from "@/lib/answers/answers";
import { answersIndexJsonLd } from "@/lib/answers/render";
import { getSiteUrl, jsonLdString, ogBase } from "@/lib/site";

const DESCRIPTION =
  "Short, sourced answers to domain marketplace questions: where to sell a domain, which marketplace charges the lowest commission, how to buy a registered or expired domain. Every fee is from the marketplace's own page, with the date we checked.";

export function generateMetadata(): Metadata {
  const url = `${getSiteUrl()}${ANSWERS_PATH}`;
  return {
    title: "Domain Marketplace Answers",
    description: DESCRIPTION,
    alternates: { canonical: url },
    openGraph: { ...ogBase(), title: "Domain Marketplace Answers", description: DESCRIPTION, type: "website", url },
  };
}

const link = "font-medium text-[var(--theme-primary)] underline";

export default function AnswersIndexPage() {
  return (
    <PageShell headerTitle="Answers" showSearch={false}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(answersIndexJsonLd()) }} />
      <div className="mx-auto max-w-3xl space-y-8 text-[var(--on-surface)]">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold md:text-3xl">Domain marketplace answers</h1>
          <p className="text-[var(--on-surface-variant)]">
            Each page answers one question in its first sentence, then shows the evidence: one row per marketplace, every value from
            that marketplace&apos;s own page with the date we checked it, and &quot;Not verified&quot; where no official page states it.
          </p>
          <p className="text-sm text-[var(--on-surface-variant)]">
            <strong>Disclosure:</strong> {ANSWERS_DISCLOSURE}
          </p>
        </header>
        {PILLARS.map((p) => (
          <section key={p.id} className="space-y-3" aria-labelledby={`pillar-${p.id}`}>
            <h2 id={`pillar-${p.id}`} className="text-xl font-bold">
              {p.heading}
            </h2>
            <p className="text-sm">
              Full comparison:{" "}
              <Link href={p.href} className={link}>
                {p.title}
              </Link>
            </p>
            <ul className="grid gap-3">
              {answersForPillar(p.id).map((a) => (
                <li key={a.slug}>
                  <Link
                    href={answerPath(a.slug)}
                    className="block rounded-[var(--radius-lg)] border border-[var(--outline-variant)] bg-white p-4 transition-colors hover:bg-[var(--surface-container-low)]"
                  >
                    <h3 className="font-semibold text-[var(--theme-primary)]">{a.question}</h3>
                    <p className="mt-1 text-sm text-[var(--on-surface-variant)]">{a.metaDescription}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PageShell>
  );
}
