import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { GUIDES } from "@/lib/guides/guides";
import { BLOG_POSTS, blogPostPath } from "@/lib/blog/posts";
import { guidesIndexJsonLd } from "@/lib/guides/schema";
import { getSiteUrl, jsonLdString, ogBase } from "@/lib/site";
import { InlineText } from "@/components/ui/InlineText";
import { markdownUrlFor } from "@/lib/ai/paths";
import {
  GUIDES_INDEX_BROKERS_SLUG,
  GUIDES_INDEX_COMPARISONS,
  GUIDES_INDEX_DESCRIPTION,
  GUIDES_INDEX_H1,
  GUIDES_INDEX_INTRO,
  GUIDES_INDEX_OUTRO,
  GUIDES_INDEX_TITLE,
} from "@/lib/pages/copy";

const BROKERS_POST = BLOG_POSTS.find((p) => p.slug === GUIDES_INDEX_BROKERS_SLUG)!;
const DESCRIPTION = GUIDES_INDEX_DESCRIPTION;

export function generateMetadata(): Metadata {
  const url = `${getSiteUrl()}/guides`;
  return {
    title: GUIDES_INDEX_TITLE,
    description: DESCRIPTION,
    alternates: { canonical: url, types: { "text/markdown": `${getSiteUrl()}${markdownUrlFor("/guides")}` } },
    openGraph: { ...ogBase(), title: GUIDES_INDEX_TITLE, description: DESCRIPTION, type: "website", url },
  };
}

export default function GuidesIndexPage() {
  return (
    <PageShell headerTitle="Guides" showSearch={false}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(guidesIndexJsonLd(GUIDES)) }}
      />
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold text-[var(--on-surface)] md:text-3xl">
            {GUIDES_INDEX_H1}
          </h1>
          <p className="text-[var(--on-surface-variant)]">
            <InlineText text={GUIDES_INDEX_INTRO} />
          </p>
        </header>
        <ul className="grid gap-3">
          {GUIDES.map((g) => (
            <li key={g.slug}>
              <Link
                href={`/guides/${g.slug}`}
                className="block rounded-[var(--radius-lg)] border border-[var(--outline-variant)] bg-white p-4 transition-colors hover:bg-[var(--surface-container-low)]"
              >
                <h2 className="font-semibold text-[var(--theme-primary)]">{g.question}</h2>
                <p className="mt-1 text-sm text-[var(--on-surface-variant)]">{g.metaDescription}</p>
              </Link>
            </li>
          ))}
        </ul>
        <section aria-labelledby="comparisons" className="space-y-2">
          <h2 id="comparisons" className="text-lg font-semibold text-[var(--on-surface)]">
            {GUIDES_INDEX_COMPARISONS}
          </h2>
          <Link
            href={blogPostPath(BROKERS_POST.slug)}
            className="block rounded-[var(--radius-lg)] border border-[var(--outline-variant)] bg-white p-4 transition-colors hover:bg-[var(--surface-container-low)]"
          >
            <span className="font-semibold text-[var(--theme-primary)]">{BROKERS_POST.title}</span>
            <span className="mt-1 block text-sm text-[var(--on-surface-variant)]">{BROKERS_POST.description}</span>
          </Link>
        </section>
        <p className="text-sm text-[var(--on-surface-variant)]">
          <InlineText text={GUIDES_INDEX_OUTRO} />
        </p>
      </div>
    </PageShell>
  );
}
