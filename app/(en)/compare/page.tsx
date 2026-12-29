import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { ComparePageClient } from "@/components/compare/ComparePageClient";
import { InlineText } from "@/components/ui/InlineText";
import { markdownUrlFor } from "@/lib/ai/paths";
import { COMPARE_DESCRIPTION, COMPARE_EXAMPLE, COMPARE_H1, COMPARE_INTRO, COMPARE_NOTE, COMPARE_TITLE, COMPARE_VIEWS } from "@/lib/pages/copy";
import { getSiteUrl, ogBase } from "@/lib/site";

const TITLE = COMPARE_TITLE;
const DESCRIPTION = COMPARE_DESCRIPTION;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${getSiteUrl()}/compare`, types: { "text/markdown": `${getSiteUrl()}${markdownUrlFor("/compare")}` } },
  openGraph: { ...ogBase(), title: TITLE, description: DESCRIPTION, type: "website", url: `${getSiteUrl()}/compare` },
};

const link = "font-medium text-[var(--theme-primary)] underline";
const muted = "text-[var(--on-surface-variant)]";

export default function ComparePage() {
  return (
    <PageShell headerTitle="Compare" backHref="/">
      <div className="space-y-6">
        <header className="max-w-3xl space-y-3">
          <h1 className="text-2xl font-bold text-[var(--on-surface)] md:text-3xl">
            {COMPARE_H1}
          </h1>
          <p className={`leading-relaxed ${muted}`}>{COMPARE_INTRO}</p>
          <ul className={`list-disc space-y-1 pl-6 text-sm ${muted}`}>
            {COMPARE_VIEWS.map((v) => (
              <li key={v}>
                <InlineText text={v} strongClassName="text-[var(--on-surface)]" />
              </li>
            ))}
          </ul>
          <p className={`text-sm ${muted}`}>
            <InlineText text={COMPARE_NOTE} />
          </p>
          <p className="text-sm">
            <Link href={COMPARE_EXAMPLE.href} className={link}>
              {COMPARE_EXAMPLE.label}
            </Link>
          </p>
        </header>

        <Suspense fallback={<p className={`text-sm ${muted}`}>Loading your comparison…</p>}>
          <ComparePageClient />
        </Suspense>
      </div>
    </PageShell>
  );
}
