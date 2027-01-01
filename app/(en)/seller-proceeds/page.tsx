import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { InlineText } from "@/components/ui/InlineText";
import { SRC, fmtDate, type SrcId } from "@/lib/answers/facts";
import { markdownUrlFor } from "@/lib/ai/paths";
import { getSiteUrl, jsonLdString, ogBase, ORG_ID, searchTitle, WEBSITE_ID } from "@/lib/site";
import { FEES_CHECKED, PRESET_PRICES, TERMS, TERM_LABEL, hasParams, money, parseCalcInput, type Proceeds, type SaleRoute } from "@/lib/seller-proceeds/venues";
import {
  ANSWER_LINK,
  CUSTOM_COLUMNS,
  FAQS,
  FAQ_HEADING,
  INTRO,
  METHOD,
  METHOD_HEADING,
  PAYS,
  PLAN_NOTE,
  PRESET_HEADING,
  ROUTE_LABEL,
  SELLER_PROCEEDS_DESCRIPTION,
  SELLER_PROCEEDS_H1,
  SELLER_PROCEEDS_PATH,
  SELLER_PROCEEDS_TITLE,
  SOURCES,
  customCaption,
  customRows,
  planCaption,
  planRows,
  presetCaption,
  presetRows,
} from "@/lib/seller-proceeds/page-copy";

// /seller-proceeds (1 January 2027): what a domain seller keeps at each venue. The preset table is server-rendered HTML;
// ?price=&via=&term= results are server-rendered too (a plain GET form, no script needed), noindexed, canonical to the clean URL.
type PageProps = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const q = await searchParams;
  const url = `${getSiteUrl()}${SELLER_PROCEEDS_PATH}`;
  return {
    title: searchTitle(SELLER_PROCEEDS_TITLE),
    description: SELLER_PROCEEDS_DESCRIPTION,
    alternates: { canonical: url, types: { "text/markdown": `${getSiteUrl()}${markdownUrlFor(SELLER_PROCEEDS_PATH)}` } },
    ...(hasParams(q) ? { robots: { index: false, follow: true } } : {}),
    openGraph: { ...ogBase(), title: SELLER_PROCEEDS_TITLE, description: SELLER_PROCEEDS_DESCRIPTION, type: "website", url },
  };
}

const card = "rounded-[var(--radius-lg)] border border-[var(--outline-variant)] bg-white p-4";
const muted = "text-[var(--on-surface-variant)]";
const link = "font-medium text-[var(--theme-primary)] underline";
const th = "border-b border-[var(--outline-variant)] px-2 py-2 text-left align-bottom font-semibold";
const td = "border-b border-[var(--outline-variant)] px-2 py-2 align-top";
const host = (id: SrcId) => new URL(SRC[id].url).hostname.replace(/^www\./, "");

function OptionCell({ venue, option, rule, sources }: { venue: string; option: string; rule: string; sources: SrcId[] }) {
  return (
    <th scope="row" className={`${td} text-left font-normal`}>
      <span className="font-semibold">{venue}</span> {option}
      <span className={`block text-xs ${muted}`}>{rule}</span>
      <span className={`block text-xs ${muted}`}>
        {sources.map((s, i) => (
          <span key={s}>
            {i > 0 && "; "}
            <a href={SRC[s].url} rel="noopener" className="underline" title={SRC[s].label}>{host(s)}</a>, checked {fmtDate(SRC[s].checked)}
          </span>
        ))}
      </span>
    </th>
  );
}

function PresetTable({ route }: { route: SaleRoute }) {
  const rows = presetRows(route);
  return (
    <section className="space-y-2" aria-labelledby={`preset-${route}`}>
      <h2 id={`preset-${route}`} className="text-xl font-bold">{PRESET_HEADING[route]}</h2>
      <div className="overflow-x-auto">
        <table className="w-full table-fixed border-collapse text-sm" data-preset={route}>
          <caption className={`mb-2 text-left text-xs ${muted}`}>{presetCaption(route)}</caption>
          <colgroup>
            <col className="w-[36%]" />
            {PRESET_PRICES.map((p) => <col key={p} className="w-[16%]" />)}
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className={th}>Venue and option</th>
              {PRESET_PRICES.map((p) => <th key={p} scope="col" className={`${th} text-right`}>{money(p)} sale</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.option.id} data-option={r.option.id}>
                <OptionCell venue={r.option.venue} option={r.option.option} rule={r.option.rule} sources={r.option.sources} />
                {r.cells.map((c, i) => (
                  <td key={i} className={`${td} text-right tabular-nums`} {...(c.most ? { "data-most": "" } : {})}>
                    <span className={c.most ? "font-bold" : "font-medium"}>{money(c.keeps)}</span>
                    <span className={`block text-xs ${muted}`}>fee {money(c.fee)} ({c.rateText})</span>
                    {c.most && <span className="block text-xs font-semibold text-[#1f7a4d]">most kept</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ResultTable({ caption, rows, id, extraNote }: { caption: string; rows: Proceeds[]; id: string; extraNote?: string }) {
  const top = Math.max(...rows.map((r) => r.keeps));
  return (
    <div className="overflow-x-auto">
      <table className="w-full table-fixed border-collapse text-sm" data-result={id}>
        <caption className={`mb-2 text-left text-xs ${muted}`}>{caption}</caption>
        <colgroup>
          <col className="w-[40%]" />
          <col className="w-[12%]" />
          <col className="w-[14%]" />
          <col className="w-[16%]" />
          <col className="w-[18%]" />
        </colgroup>
        <thead>
          <tr>
            {CUSTOM_COLUMNS.map((c, i) => <th key={c} scope="col" className={`${th} ${i ? "text-right" : ""}`}>{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.option.id + r.option.option} data-option={r.option.id}>
              <OptionCell venue={r.option.venue} option={r.option.option} rule={r.option.rule} sources={r.option.sources} />
              <td className={`${td} text-right tabular-nums`}>{r.rateText}</td>
              <td className={`${td} text-right tabular-nums`}>{r.minText}</td>
              <td className={`${td} text-right tabular-nums`}>
                {money(r.fee)}
                {r.extra && <span className={`block text-xs ${muted}`}>{r.extra}</span>}
              </td>
              <td className={`${td} text-right tabular-nums`} {...(r.keeps === top ? { "data-most": "" } : {})}>
                <span className={r.keeps === top ? "font-bold" : "font-medium"}>{money(r.keeps)}</span>
                {r.keeps === top && <span className="block text-xs font-semibold text-[#1f7a4d]">most kept</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {extraNote && <p className={`mt-2 text-sm ${muted}`}>{extraNote}</p>}
    </div>
  );
}

export default async function SellerProceedsPage({ searchParams }: PageProps) {
  const q = await searchParams;
  const input = parseCalcInput(q);
  const rawPrice = typeof q.price === "string" ? q.price.slice(0, 30) : "";
  const url = `${getSiteUrl()}${SELLER_PROCEEDS_PATH}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "@id": `${url}#app`,
      name: "Domain seller proceeds calculator",
      url,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: SELLER_PROCEEDS_DESCRIPTION,
      dateModified: FEES_CHECKED,
      isPartOf: { "@id": WEBSITE_ID() },
      publisher: { "@id": ORG_ID() },
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  const routes: SaleRoute[] = input.route === "all" ? ["marketplace", "broker"] : [input.route];
  return (
    <PageShell headerTitle="Seller proceeds" showSearch={false}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <article className="mx-auto min-w-0 max-w-3xl space-y-6 text-[var(--on-surface)]">
        <header className="space-y-3">
          <h1 className="text-2xl font-bold md:text-3xl">{SELLER_PROCEEDS_H1}</h1>
          <p className="text-lg leading-relaxed" data-answer>{INTRO}</p>
          <p className={`text-xs ${muted}`}>
            Fees checked <time dateTime={FEES_CHECKED}>{fmtDate(FEES_CHECKED)}</time>; each row shows its own check date.
          </p>
          <p className="text-sm"><InlineText text={ANSWER_LINK} /></p>
        </header>

        <form method="get" action={SELLER_PROCEEDS_PATH} className={`${card} grid gap-3 sm:grid-cols-2 sm:items-end`} data-calc-form>
          <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
            Sale price (USD)
            <input name="price" type="text" inputMode="decimal" defaultValue={rawPrice} placeholder="20000" autoComplete="off"
              className="w-full min-w-0 rounded-[var(--radius-md)] border border-[var(--outline-variant)] px-3 py-2 font-mono" />
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
            How it sells
            <select name="via" defaultValue={input.route} className="w-full min-w-0 rounded-[var(--radius-md)] border border-[var(--outline-variant)] bg-white px-3 py-2">
              <option value="all">All venues</option>
              <option value="marketplace">{ROUTE_LABEL.marketplace}</option>
              <option value="broker">{ROUTE_LABEL.broker}</option>
            </select>
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
            Lease to own or payment plan
            <select name="term" defaultValue={String(input.term)} className="w-full min-w-0 rounded-[var(--radius-md)] border border-[var(--outline-variant)] bg-white px-3 py-2">
              {TERMS.map((t) => <option key={t} value={t}>{TERM_LABEL[t]}</option>)}
            </select>
          </label>
          <button type="submit" className="rounded-[var(--radius-md)] bg-[var(--theme-primary)] px-5 py-2 font-semibold text-white">Calculate</button>
        </form>

        {rawPrice && input.price === null && (
          <p className={card}>&ldquo;{rawPrice}&rdquo; isn&apos;t a sale price. Enter an amount in US dollars, such as 20000.</p>
        )}

        {input.price !== null && (
          <section className="space-y-3" aria-live="polite" data-calc-result>
            <h2 className="text-xl font-bold">What you keep on a {money(input.price)} sale</h2>
            {input.term > 0 ? (
              <ResultTable id="plan" caption={planCaption(input.price, input.term)} rows={planRows(input.price, input.term)} extraNote={PLAN_NOTE} />
            ) : (
              <ResultTable id="custom" caption={customCaption(input.price, input.route)} rows={customRows(input.price, input.route)} />
            )}
            <p className="text-sm">
              Share this result: <a href={`${SELLER_PROCEEDS_PATH}?price=${input.price}${input.route !== "all" ? `&via=${input.route}` : ""}${input.term ? `&term=${input.term}` : ""}`} className={link}>link to these numbers</a>
            </p>
          </section>
        )}

        {input.price === null && input.term > 0 && (
          <section className="space-y-3" data-calc-result>
            <h2 className="text-xl font-bold">Paid over {TERM_LABEL[input.term].toLowerCase()}, at four prices</h2>
            {PRESET_PRICES.map((p) => (
              <ResultTable key={p} id={`plan-${p}`} caption={planCaption(p, input.term)} rows={planRows(p, input.term)} />
            ))}
            <p className={`text-sm ${muted}`}>{PLAN_NOTE}</p>
          </section>
        )}

        {routes.map((r) => <PresetTable key={r} route={r} />)}

        <section className="space-y-2 rounded border border-[#1f7a4d] bg-[#e8f5ee] p-4 text-[#0f3d26]" aria-labelledby="saw-pays" data-saw-pays>
          <h2 id="saw-pays" className="text-lg font-bold">{PAYS.heading}</h2>
          <ul className="list-disc space-y-1 pl-6">
            {PAYS.items.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold">{METHOD_HEADING}</h2>
          {METHOD.map((m) => <p key={m} className="leading-relaxed">{m}</p>)}
          <ul className={`list-disc space-y-1 pl-6 text-sm ${muted}`}>
            {SOURCES.map((s) => (
              <li key={s}>
                <a href={SRC[s].url} rel="noopener" className="underline">{SRC[s].label}</a>, checked {fmtDate(SRC[s].checked)}
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold">{FAQ_HEADING}</h2>
          {FAQS.map((f) => (<div key={f.q} className={card}><h3 className="font-semibold">{f.q}</h3><p className="mt-1">{f.a}</p></div>))}
        </section>

        <p className="text-sm">
          More on selling: <Link href="/answers/how-to-sell-a-domain-name" className={link}>How do you sell a domain name?</Link>
        </p>
      </article>
    </PageShell>
  );
}
