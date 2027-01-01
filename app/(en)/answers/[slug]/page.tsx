import { blankCell } from "@/lib/blank-cell";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { CopyPageButton } from "@/components/ui/CopyPageButton";
import { TagBadges, tagRowAttrs } from "@/components/tags/TagBadges";
import { TAG_PLACEMENT_NOTE, cellBadge, tagDef } from "@/lib/tags/tags";
import { AHEAD_FEES_HEADING, ANSWERS, ANSWERS_PATH, answerBadges, answerPath, answerRowTags, answerSources, answerTagSummaries, getAnswer, pillar } from "@/lib/answers/answers";
import { SRC, fmtDate } from "@/lib/answers/facts";
import { aheadLinks, postsForAnswer } from "@/lib/answers/cross-links";
import { checkedText, answerJsonLd, answerTagMethod, relatedAnswers, rowChecked } from "@/lib/answers/render";
import { getSiteUrl, jsonLdString, ogBase, searchTitle, SITE_NAME } from "@/lib/site";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return ANSWERS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const a = getAnswer(slug);
  if (!a) return {};
  const url = `${getSiteUrl()}${answerPath(a.slug)}`;
  return {
    title: searchTitle(a.metaTitle),
    description: a.metaDescription,
    alternates: { canonical: url, types: { "text/markdown": `${url}.md` } },
    openGraph: { ...ogBase(), title: a.metaTitle, description: a.metaDescription, type: "article", url, publishedTime: a.datePublished, modifiedTime: a.dateModified },
  };
}

const h2 = "text-xl font-bold text-[var(--on-surface)]";
const muted = "text-[var(--on-surface-variant)]";
const link = "font-medium text-[var(--theme-primary)] underline";

export default async function AnswerPage({ params }: PageProps) {
  const { slug } = await params;
  const a = getAnswer(slug);
  if (!a) notFound();
  const up = pillar(a.pillar);
  const related = relatedAnswers(a);
  const posts = postsForAnswer(a);
  const ahead = aheadLinks(a);
  const rowTags = answerRowTags(a);
  const badges = answerBadges(a);
  const tagSummary = answerTagSummaries(a);
  const tagMethod = answerTagMethod(a);
  const fullComparison = (
    <p className="text-sm">
      Full comparison:{" "}
      <Link href={up.href} className={link}>
        {up.title}
      </Link>
    </p>
  );
  return (
    <PageShell headerTitle="Answers" showSearch={false} backHref={ANSWERS_PATH}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(answerJsonLd(a)) }} />
      <article className="mx-auto max-w-3xl space-y-8 text-[var(--on-surface)]">
        <nav aria-label="Breadcrumb" className={`text-sm ${muted}`}>
          <Link href="/" className="hover:underline">Home</Link>
          <span aria-hidden> / </span>
          <Link href={ANSWERS_PATH} className="hover:underline">Answers</Link>
        </nav>

        <header className="space-y-3">
          <h1 className="text-2xl font-bold md:text-3xl">{a.question}</h1>
          <p className="text-lg leading-relaxed" data-answer>{a.answer}</p>
          {a.scoreboard && (
            <p className="text-base font-semibold" data-scoreboard>{a.scoreboard}</p>
          )}
          <p className={`text-xs ${muted}`}>
            Checked <time dateTime={a.checked ?? a.dateModified}>{fmtDate(a.checked ?? a.dateModified)}</time> · {SITE_NAME}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <CopyPageButton mdHref={`${answerPath(a.slug)}.md`} />
            <a href={`${answerPath(a.slug)}.md`} className={link}>View as Markdown</a>
          </div>
          {fullComparison}
          {a.seeAlso && (
            <p className="text-sm">
              {a.seeAlso.lead ?? "Broker comparison"}:{" "}
              <Link href={a.seeAlso.href} className={link}>
                {a.seeAlso.label}
              </Link>
            </p>
          )}
        </header>

        {a.ahead && (
          <section className="space-y-2 rounded border border-[#1f7a4d] bg-[#e8f5ee] p-4 text-[#0f3d26]" aria-labelledby="saw-ahead" data-saw-ahead>
            <h2 id="saw-ahead" className="text-lg font-bold">{a.ahead.heading}</h2>
            {a.paysFor && (
              <>
                <h3 className="font-bold" data-saw-pays>{a.paysFor.heading}</h3>
                <ul className="list-disc space-y-1 pl-6">
                  {a.paysFor.items.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <h3 className="font-bold">{AHEAD_FEES_HEADING}</h3>
              </>
            )}
            <ul className="list-disc space-y-1 pl-6">
              {a.ahead.items.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            {ahead.length > 0 && (
              <p className="text-sm">
                Head to head:{" "}
                {ahead.map((x, i) => (
                  <span key={x.slug}>
                    {i > 0 && " · "}
                    <Link href={answerPath(x.slug)} className="font-medium underline">{x.question}</Link>
                  </span>
                ))}
              </p>
            )}
          </section>
        )}

        {a.paysFor && !a.ahead && (
          <section className="space-y-2 rounded border border-[#1f7a4d] bg-[#e8f5ee] p-4 text-[#0f3d26]" aria-labelledby="saw-pays" data-saw-pays>
            <h2 id="saw-pays" className="text-lg font-bold">{a.paysFor.heading}</h2>
            <ul className="list-disc space-y-1 pl-6">
              {a.paysFor.items.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
        )}

        <section className="space-y-3" aria-labelledby="evidence">
          <h2 id="evidence" className={h2}>{a.tableHeading}</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <caption className={`mb-2 text-left text-xs ${muted}`}>{a.tableCaption}</caption>
              <thead>
                <tr className="border-b border-[var(--outline-variant)] text-left align-bottom">
                  <th scope="col" className="py-2 pr-3 font-semibold">{a.rowHeader ?? "Marketplace"}</th>
                  {a.columns.map((c) => (
                    <th key={c} scope="col" className="py-2 pr-3 font-semibold">{c}</th>
                  ))}
                  <th scope="col" className="py-2 pr-3 font-semibold">Checked</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Source</th>
                </tr>
              </thead>
              <tbody>
                {a.rows.map((r, ri) => (
                  <tr key={r.name} className="border-b border-[var(--outline-variant)] align-top" {...tagRowAttrs(rowTags[ri])} {...(r.lower ? { "data-lower-fee": r.lower.name } : {})}>
                    <th scope="row" className="py-2 pr-3 text-left font-medium">
                      {r.name}
                      <TagBadges tags={cellBadge(badges, ri, -1)} />
                    </th>
                    {r.cells.map((c, i) => (
                      <td key={i} className="break-words py-2 pr-3" {...(r.lower?.cells.includes(i) ? { "data-lower": "" } : {})}>
                        {blankCell(c)}
                        <TagBadges tags={cellBadge(badges, ri, i)} />
                      </td>
                    ))}
                    <td className="whitespace-nowrap py-2 pr-3">
                      <time dateTime={rowChecked(r.sources)}>{rowChecked(r.sources)}</time>
                    </td>
                    <td className="py-2 pr-3">
                      {r.sources.map((s, i) => (
                        <span key={s}>
                          {i > 0 && ", "}
                          <a href={SRC[s].url} rel="noopener" className="underline" title={SRC[s].label}>
                            {new URL(SRC[s].url).hostname.replace(/^www\./, "")}
                          </a>
                        </span>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {a.extraTables?.map((x) => (
            <div key={x.heading} className="space-y-2 pt-2">
              <h3 className="font-semibold">{x.heading}</h3>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <caption className={`mb-2 text-left text-xs ${muted}`}>{x.caption}</caption>
                  <thead>
                    <tr className="border-b border-[var(--outline-variant)] text-left align-bottom">
                      <th scope="col" className="py-2 pr-3 font-semibold">{x.rowHeader}</th>
                      {x.columns.map((c) => (
                        <th key={c} scope="col" className="py-2 pr-3 font-semibold">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {x.rows.map((r) => (
                      <tr key={r.name} className="border-b border-[var(--outline-variant)] align-top">
                        <th scope="row" className="py-2 pr-3 text-left font-medium">{r.name}</th>
                        {r.cells.map((c, i) => (
                          <td key={i} className="break-words py-2 pr-3">{blankCell(c)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
          {tagSummary.length > 0 && (
            <p className="leading-relaxed" data-tag-summary>{tagSummary.join(" ")}</p>
          )}
          {a.notes.map((n) => (
            <p key={n} className="leading-relaxed">{n}</p>
          ))}
        </section>

        {a.steps && (
          <section className="space-y-3">
            <h2 className={h2}>{a.steps.heading}</h2>
            <ol className="list-decimal space-y-2 pl-6">
              {a.steps.items.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </section>
        )}

        <section className="space-y-3">
          <h2 className={h2}>Frequently asked questions</h2>
          <div className="space-y-4">
            {a.faqs.map((f) => (
              <div key={f.q}>
                <h3 className="font-semibold">{f.q}</h3>
                <p className="mt-1">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-2">
          <h2 className={h2}>How this was checked</h2>
          <p className="text-sm leading-relaxed">
            {checkedText(a)}
          </p>
          {tagMethod.length > 0 && (
            <div className="space-y-2" id="how-tags-are-assigned">
              <h3 className="font-semibold">How tags are assigned</h3>
              <p className="text-sm leading-relaxed">
                Each tag is the output of a rule over the sourced values, and the same rule runs on every row; a row gets a tag only from a value
                its own page states. {TAG_PLACEMENT_NOTE}
              </p>
              <ul className="list-disc space-y-1 pl-6 text-sm">
                {tagMethod.map((t) => (
                  <li key={t.slug}>
                    <span className="tag" data-tag={t.slug} data-tone={tagDef(t.slug).tone}>{t.label}</span>: {t.rule} Data:{" "}
                    {t.data.map((s, i) => (
                      <span key={s}>
                        {i > 0 && "; "}
                        <a href={SRC[s].url} rel="noopener" className="underline">{SRC[s].label}</a>
                      </span>
                    ))}
                    .
                  </li>
                ))}
              </ul>
            </div>
          )}
          <ul className={`list-disc space-y-1 pl-6 text-sm ${muted}`}>
            {answerSources(a).map((s) => (
              <li key={s}>
                <a href={SRC[s].url} rel="noopener" className="underline">{SRC[s].label}</a>, checked {fmtDate(SRC[s].checked)}
              </li>
            ))}
          </ul>
        </section>

        {related.length > 0 && (
          <section className="space-y-2">
            <h2 className={h2}>Related answers</h2>
            <ul className="list-disc space-y-1 pl-6">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={answerPath(r.slug)} className={link}>{r.question}</Link>
                </li>
              ))}
            </ul>
            <p className="text-sm">
              <Link href={ANSWERS_PATH} className={link}>All answers</Link>
            </p>
          </section>
        )}

        {posts.length > 0 && (
          <section className="space-y-2" aria-labelledby="related-articles">
            <h2 id="related-articles" className={h2}>Related articles</h2>
            <ul className="list-disc space-y-1 pl-6">
              {posts.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className={link}>{p.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {fullComparison}
      </article>
    </PageShell>
  );
}
