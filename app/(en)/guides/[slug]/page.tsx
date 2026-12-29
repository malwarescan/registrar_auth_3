import { blankCell } from "@/lib/blank-cell";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { GUIDES, getGuide } from "@/lib/guides/guides";
import { SIGNAL_MODEL } from "@/lib/guides/signal-model";
import { guideJsonLd } from "@/lib/guides/schema";
import type { Guide, MicroTable } from "@/lib/guides/guides";
import { REGISTRARS, REGISTRAR_ORDER, fmtDate, registrarRows } from "@/lib/guides/facts";
import { hasCopyPageButton } from "@/lib/guides/markdown";
import { markdownUrlFor } from "@/lib/ai/paths";
import { CopyPageButton } from "@/components/ui/CopyPageButton";
import { RelatedArticles } from "@/components/blog/RelatedArticles";
import { AnswersBlock } from "@/components/answers/AnswersBlock";
import { getSiteUrl, jsonLdString, ogBase, searchTitle, SITE_NAME } from "@/lib/site";
import { withLanguageAlternates } from "@/lib/i18n/metadata";
import { addWorkTranslations } from "@/lib/i18n/jsonld";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  const url = `${getSiteUrl()}/guides/${guide.slug}`;
  return withLanguageAlternates(`/guides/${guide.slug}`, {
    title: searchTitle(guide.metaTitle),
    description: guide.metaDescription,
    alternates: {
      canonical: url,
      types: { "text/markdown": `${getSiteUrl()}${markdownUrlFor(`/guides/${guide.slug}`)}` },
    },
    openGraph: {
      ...ogBase(),
      title: guide.metaTitle,
      description: guide.metaDescription,
      type: "article",
      url,
      publishedTime: guide.datePublished,
      modifiedTime: guide.dateModified,
    },
  });
}

const h2 = "text-xl font-bold text-[var(--on-surface)]";
const muted = "text-[var(--on-surface-variant)]";
const card = "rounded-[var(--radius-lg)] border border-[var(--outline-variant)] bg-white p-4";
const link = "font-medium text-[var(--theme-primary)] underline";

/** Renders [label](https://url) links inside guide prose; everything else stays plain text. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)\s]+\))/g);
  return (
    <>
      {parts.map((part, i) => {
        const m = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
        if (!m) return part;
        const [, label, href] = m;
        return href.startsWith("/") ? (
          <Link key={i} href={href} className={link}>{label}</Link>
        ) : (
          <a key={i} href={href} rel="noopener" className={link}>{label}</a>
        );
      })}
    </>
  );
}

function SimpleTable({ columns, rows, caption }: { columns: string[]; rows: string[][]; caption?: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-sm">
        {caption && <caption className={`mb-2 text-left text-xs ${muted}`}>{caption}</caption>}
        <thead>
          <tr className="border-b border-[var(--outline-variant)] text-left">
            {columns.map((col) => (
              <th key={col} scope="col" className="py-2 pr-3 font-semibold">{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-b border-[var(--outline-variant)] align-top">
              {row.map((c, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="py-2 pr-3 text-left font-medium">{c}</th>
                ) : (
                  <td key={i} className="py-2 pr-3">{blankCell(c)}</td>
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** ✓/✗ micro-table: the capability cell is "Capability — one-line caption". */
function Micro({ table }: { table: MicroTable }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] border-collapse text-sm">
        <caption className={`mb-2 text-left text-xs ${muted}`}>{table.caption}</caption>
        <thead>
          <tr className="border-b border-[var(--outline-variant)] text-left">
            {table.columns.map((col) => (
              <th key={col} scope="col" className="py-2 pr-3 font-semibold">{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => {
            const [cap, ...cells] = row;
            const [name, note] = cap.split(" — ");
            return (
              <tr key={cap} className="border-b border-[var(--outline-variant)] align-top">
                <th scope="row" className="py-2 pr-3 text-left font-medium">
                  {name}
                  {note && <span className={`block text-xs font-normal ${muted}`}>{note}</span>}
                </th>
                {cells.map((c, i) => (
                  <td key={i} className="py-2 pr-3">{blankCell(c)}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function RegistrarTable({ guide }: { guide: Guide }) {
  const rt = guide.registrarTable!;
  const { rows, sources } = registrarRows(rt.columns);
  return (
    <section className="space-y-3" id="registrars">
      <h2 className={h2}>{rt.heading}</h2>
      <p className="leading-relaxed">{rt.intro}</p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <caption className={`mb-2 text-left text-xs ${muted}`}>{rt.caption}</caption>
          <thead>
            <tr className="border-b border-[var(--outline-variant)] text-left align-bottom">
              <th scope="col" className="py-2 pr-3 font-semibold">Registrar</th>
              {rt.columns.map((c) => (
                <th key={c.label} scope="col" className="py-2 pr-3 font-semibold">
                  {c.label}
                  <span className={`block text-xs font-normal ${muted}`}>{c.caption}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]} className="border-b border-[var(--outline-variant)] align-top">
                {row.map((c, i) =>
                  i === 0 ? (
                    <th key={i} scope="row" className="py-2 pr-3 text-left font-medium">{c}</th>
                  ) : (
                    <td key={i} className="py-2 pr-3">{blankCell(c)}</td>
                  )
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3 className="font-semibold">Who each registrar is for</h3>
      <ul className="list-disc space-y-2 pl-6">
        {REGISTRAR_ORDER.map((k) => {
          const r = REGISTRARS[k];
          return (
            <li key={k}>
              <strong>{r.name}</strong> (IANA ID {r.ianaId}). <em>Who it&apos;s for:</em> {r.whoFor}{" "}
              <em>Who it isn&apos;t for:</em> {r.whoNotFor}
            </li>
          );
        })}
      </ul>
      <details className={`text-sm ${muted}`}>
        <summary className="cursor-pointer">Sources for this table</summary>
        <ul className="mt-2 list-disc space-y-1 pl-6">
          {sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} rel="noopener" className="underline">{s.label}</a>, checked {fmtDate(s.checked)}
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}

export default async function GuidePage({ params }: PageProps) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const related = guide.related
    .map((s) => getGuide(s))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));

  return (
    <PageShell headerTitle="Guides" showSearch={false} backHref="/guides">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(addWorkTranslations(guideJsonLd(guide), `/guides/${guide.slug}`)) }}
      />
      <article className={`mx-auto max-w-3xl space-y-8 text-[var(--on-surface)]${["alternatives-when-the-domain-name-you-want-is-taken", "how-to-find-out-who-owns-a-domain"].includes(guide.slug) ? " citation-guide" : ""}`}>
        <nav aria-label="Breadcrumb" className={`text-sm ${muted}`}>
          <Link href="/" className="hover:underline">Home</Link>
          <span aria-hidden> / </span>
          <Link href="/guides" className="hover:underline">Guides</Link>
        </nav>

        <header className="space-y-3">
          <h1 className="text-2xl font-bold md:text-3xl">{guide.question}</h1>
          {(Array.isArray(guide.answer) ? guide.answer : [guide.answer]).map((para) => (
            <p key={para} className="citation-answer text-lg leading-relaxed"><Inline text={para} /></p>
          ))}
          <p className={`text-xs ${muted}`}>
            Updated <time dateTime={guide.dateModified}>{guide.dateModified}</time> · {SITE_NAME}
          </p>
          {hasCopyPageButton(guide) && (
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <CopyPageButton mdHref={`/guides/${guide.slug}.md`} />
              <a href={`/guides/${guide.slug}.md`} className={link}>View as Markdown</a>
            </div>
          )}
        </header>

        {guide.howTo && (
          <section className="space-y-3" id="how-to">
            <h2 className={h2}>{guide.howTo.heading}</h2>
            <ol className="list-decimal space-y-2 pl-6">
              {guide.howTo.steps.map((s) => (
                <li key={s} className="leading-relaxed"><Inline text={s} /></li>
              ))}
            </ol>
          </section>
        )}

        {guide.shortVersion && (
          <section className="space-y-3" id="short-version">
            <h2 className={h2}>{guide.shortVersion.heading}</h2>
            <SimpleTable columns={guide.shortVersion.columns} rows={guide.shortVersion.rows} caption={guide.shortVersion.caption} />
            <ul className="list-disc space-y-1 pl-6">
              {guide.shortVersion.picks.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </section>
        )}

        {guide.options && guide.options.length > 0 && (
          <section className="space-y-4" id="options">
            <h2 className={h2}>{guide.optionsHeading}</h2>
            {guide.optionsIntro && <p className={muted}>{guide.optionsIntro}</p>}
            {guide.options.map((o) => (
              <article key={o.id} id={o.id} className={`${card} space-y-3`}>
                <h3 className="text-lg font-bold">{o.name}</h3>
                <dl className="grid gap-2 text-sm sm:grid-cols-2">
                  {o.chips.map((c) => (
                    <div key={c.label} className="rounded-[var(--radius-md)] bg-[var(--surface-container-low)] px-3 py-2">
                      <dt className="font-semibold">{c.label}</dt>
                      <dd>{c.value}</dd>
                    </div>
                  ))}
                  <div className="rounded-[var(--radius-md)] bg-[var(--surface-container-low)] px-3 py-2">
                    <dt className="font-semibold">Who it&apos;s for</dt>
                    <dd>{o.whoFor}</dd>
                  </div>
                  <div className="rounded-[var(--radius-md)] bg-[var(--surface-container-low)] px-3 py-2">
                    <dt className="font-semibold">Who it isn&apos;t for</dt>
                    <dd>{o.whoNotFor}</dd>
                  </div>
                </dl>
                <h4 className="font-semibold">What is it?</h4>
                <p className="leading-relaxed"><Inline text={o.what} /></p>
                <h4 className="font-semibold">Key capabilities</h4>
                <ul className="list-disc space-y-1 pl-6">
                  {o.capabilities.map((c) => (
                    <li key={c.lead}><strong>{c.lead}</strong> <Inline text={c.text} /></li>
                  ))}
                </ul>
                <h4 className="font-semibold">{o.compareHeading}</h4>
                <Micro table={o.compare} />
                <h4 className="font-semibold">Main differences</h4>
                <ul className="list-disc space-y-1 pl-6">
                  {o.differences.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                {o.similarities && o.similarities.length > 0 && (
                  <>
                    <h4 className="font-semibold">Main similarities</h4>
                    <ul className="list-disc space-y-1 pl-6">
                      {o.similarities.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </>
                )}
                <p><strong>Bottom line:</strong> {o.bottomLine}</p>
              </article>
            ))}
          </section>
        )}

        {guide.registrarTable?.placement === "afterOptions" && <RegistrarTable guide={guide} />}

        {guide.sections?.map((sec) => (
          <section key={sec.heading} className="space-y-3">
            <h2 className={h2}>{sec.heading}</h2>
            {sec.paragraphs.map((para) => (
              <p key={para} className="leading-relaxed"><Inline text={para} /></p>
            ))}
            {sec.steps && (
              <ol className="list-decimal space-y-2 pl-6">
                {sec.steps.map((s) => (
                  <li key={s} className="leading-relaxed"><Inline text={s} /></li>
                ))}
              </ol>
            )}
            {sec.table && <SimpleTable columns={sec.table.columns} rows={sec.table.rows} caption={sec.table.caption} />}
          </section>
        ))}

        {guide.conditions && (
          <section className="space-y-3">
            <h2 className={h2}>{guide.conditions.heading}</h2>
            {guide.conditions.paragraphs.map((para) => (
              <p key={para} className="leading-relaxed"><Inline text={para} /></p>
            ))}
          </section>
        )}

        {guide.framework && (
        <section className="space-y-3">
          <h2 className={h2}>{guide.framework.heading}</h2>
          <p className={muted}>{guide.framework.intro}</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--outline-variant)] text-left">
                  <th className="py-2 pr-3 font-semibold">Criterion</th>
                  <th className="py-2 pr-3 font-semibold">What to check</th>
                  <th className="py-2 font-semibold">What the scores cover</th>
                </tr>
              </thead>
              <tbody>
                {guide.framework.criteria.map((c) => (
                  <tr key={c.name} className="border-b border-[var(--outline-variant)] align-top">
                    <td className="py-2 pr-3 font-medium">{c.name}</td>
                    <td className="py-2 pr-3">{c.check}</td>
                    <td className={`py-2 ${muted}`}>{c.inApp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        )}

        {guide.steps && (
          <section className="space-y-3">
            <h2 className={h2}>{guide.steps.heading}</h2>
            <ol className="list-decimal space-y-2 pl-6">
              {guide.steps.items.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </section>
        )}

        {guide.table && (
          <section className="space-y-3">
            <h2 className={h2}>{guide.table.heading}</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-sm">
                <caption className={`mb-2 text-left text-xs ${muted}`}>{guide.table.caption}</caption>
                <thead>
                  <tr className="border-b border-[var(--outline-variant)] text-left">
                    {guide.table.columns.map((col) => (
                      <th key={col} scope="col" className="py-2 pr-3 font-semibold">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {guide.table.rows.map((row) => (
                    <tr key={row[0]} className="border-b border-[var(--outline-variant)] align-top">
                      {row.map((cell, i) =>
                        i === 0 ? (
                          <th key={i} scope="row" className="py-2 pr-3 text-left font-medium">{cell}</th>
                        ) : (
                          <td key={i} className="py-2 pr-3">{blankCell(cell)}</td>
                        )
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {guide.example && (
          <section className="space-y-3">
            <h2 className={h2}>{guide.example.heading}</h2>
            <p>{guide.example.intro}</p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-sm">
                <caption className={`mb-2 text-left text-xs ${muted}`}>{guide.example.table.caption}</caption>
                <thead>
                  <tr className="border-b border-[var(--outline-variant)] text-left">
                    {guide.example.table.columns.map((col) => (
                      <th key={col} scope="col" className="py-2 pr-3 font-semibold">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {guide.example.table.rows.map((row) => (
                    <tr key={row[0]} className="border-b border-[var(--outline-variant)] align-top">
                      {row.map((cell, i) =>
                        i === 0 ? (
                          <th key={i} scope="row" className="py-2 pr-3 text-left font-medium">{cell}</th>
                        ) : (
                          <td key={i} className="py-2 pr-3">{blankCell(cell)}</td>
                        )
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="font-medium">{guide.example.verdict}</p>
          </section>
        )}

        {guide.registrarTable?.placement === "afterExample" && <RegistrarTable guide={guide} />}

        {guide.closing?.map((sec) => (
          <section key={sec.heading} className="space-y-3">
            <h2 className={h2}>{sec.heading}</h2>
            {sec.paragraphs.map((para) => (
              <p key={para} className="leading-relaxed"><Inline text={para} /></p>
            ))}
          </section>
        ))}

        {guide.signalNotes && guide.signalNotes.length > 0 && (
        <section className="space-y-3">
          <h2 className={h2}>{guide.signalsHeading}</h2>
          <ul className="list-disc space-y-2 pl-6">
            {guide.signalNotes.map(({ key, note }) => (
              <li key={key}>
                <Link href={`/methodology#${key}`} className="font-semibold hover:underline">
                  {SIGNAL_MODEL[key].label}
                </Link>
                : {note}
              </li>
            ))}
          </ul>
          <p className={`text-sm ${muted}`}>
            Scores are 0–100 heuristics computed from the name and your search words, not traffic or ranking data.{" "}
            <Link href="/methodology" className={link}>Full definitions of every score</Link>.
          </p>
        </section>
        )}

        {guide.whenNot && guide.whenNot.length > 0 && (
        <section className="space-y-3">
          <h2 className={h2}>{guide.whenNotHeading}</h2>
          <ul className="list-disc space-y-2 pl-6">
            {guide.whenNot.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </section>
        )}

        {guide.mistakes && guide.mistakes.length > 0 && (
        <section className="space-y-3">
          <h2 className={h2}>{guide.mistakesHeading}</h2>
          <ul className="list-disc space-y-2 pl-6">
            {guide.mistakes.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </section>
        )}

        <section className={`${card} space-y-3 bg-[var(--surface-container-low)]`}>
          <h2 className={h2}>Next step</h2>
          <p><Inline text={guide.nextStep.text} /></p>
          <div className="flex flex-wrap gap-3">
            {guide.nextStep.links.map((l, i) => (
              <Link
                key={l.href}
                href={l.href}
                className={
                  i === 0
                    ? "rounded-[var(--radius-md)] bg-[var(--theme-primary)] px-4 py-2 text-sm font-semibold text-white"
                    : "rounded-[var(--radius-md)] border border-[var(--outline-variant)] bg-white px-4 py-2 text-sm font-semibold text-[var(--theme-primary)]"
                }
              >
                {l.label}
              </Link>
            ))}
          </div>
        </section>

        {guide.faqs.length > 0 && (
        <section className="space-y-3">
          <h2 className={h2}>Frequently asked questions</h2>
          <div className="space-y-4">
            {guide.faqs.map((f) => (
              <div key={f.q}>
                <h3 className="font-semibold">{f.q}</h3>
                <p className="mt-1">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
        )}

        {guide.sources.length > 0 && (
          <section className="space-y-2">
            <h2 className={h2}>Sources</h2>
            <ul className={`list-disc space-y-1 pl-6 text-sm ${muted}`}>
              {guide.sources.map((s) => (
                <li key={s.href}>
                  <a href={s.href} rel="noopener" className="underline">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <AnswersBlock path={`/guides/${guide.slug}`} />

        <RelatedArticles path={`/guides/${guide.slug}`} />

        {related.length > 0 && (
          <section className="space-y-2">
            <h2 className={h2}>Related guides</h2>
            <ul className="list-disc space-y-1 pl-6">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/guides/${r.slug}`} className={link}>
                    {r.question}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="text-sm">
              <Link href="/guides" className={link}>All guides</Link>
            </p>
          </section>
        )}
      </article>
    </PageShell>
  );
}
