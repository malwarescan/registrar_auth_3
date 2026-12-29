import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { appraise, parseInput, type Appraisal } from "@/lib/appraisal/appraise";
import { APPRAISAL_TITLE, APPRAISAL_DESCRIPTION } from "@/lib/appraisal/meta";
import { registryRecord, type RegistryRecord } from "@/lib/appraisal/rdap";
import { getSiteUrl, jsonLdString, ogBase, ORG_ID, searchTitle, WEBSITE_ID } from "@/lib/site";
import { InlineText } from "@/components/ui/InlineText";
import { markdownUrlFor } from "@/lib/ai/paths";
import {
  APPRAISAL_FAQS,
  APPRAISAL_H1,
  EXAMPLES_COLUMNS,
  EXAMPLES_HEADING,
  EXAMPLES_NOTE,
  FAQ_HEADING,
  OTHER_HEADING,
  OTHER_SOURCE,
  OTHER_TEXT,
  RULES,
  RULES_HEADING,
  RULES_NOTE,
  TIERS_TEXT,
  appraisalIntro,
  exampleAppraisals,
  exampleWords,
} from "@/lib/appraisal/page-copy";

// /appraisal (2026-12-27): free domain appraisal score. Searches such as "godaddy domain appraisal" (3,600/mo, difficulty
// 28-41) and "domain appraisal" (2,900/mo) look for a free value check; this page gives a transparent rule-based score
// (lib/appraisal/appraise.ts) instead of a dollar estimate. ?d=<name> results are noindexed; /appraisal itself is indexed.
const TITLE = APPRAISAL_TITLE;
const DESCRIPTION = APPRAISAL_DESCRIPTION;
type PageProps = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const d = (await searchParams).d;
  const url = `${getSiteUrl()}/appraisal`;
  return {
    title: searchTitle(TITLE),
    description: DESCRIPTION,
    alternates: { canonical: url, types: { "text/markdown": `${getSiteUrl()}${markdownUrlFor("/appraisal")}` } },
    ...(d ? { robots: { index: false, follow: true } } : {}),
    openGraph: { ...ogBase(), title: TITLE, description: DESCRIPTION, type: "website", url },
  };
}

const card = "rounded-[var(--radius-lg)] border border-[var(--outline-variant)] bg-white p-4";
const muted = "text-[var(--on-surface-variant)]";
const link = "font-medium text-[var(--theme-primary)] underline";
const th = "border-b border-[var(--outline-variant)] px-2 py-2 text-left font-semibold";
const td = "border-b border-[var(--outline-variant)] px-2 py-2 align-top";

function FactorTable({ a }: { a: Appraisal }) {
  return (
    <table className="w-full text-sm">
      <thead><tr><th className={th}>Factor</th><th className={th}>What this name has</th><th className={`${th} text-right`}>Points</th></tr></thead>
      <tbody>
        {a.factors.map((f) => (
          <tr key={f.key} data-factor={f.key}><td className={`${td} font-medium`}>{f.label}</td><td className={td}>{f.found}</td><td className={`${td} text-right tabular-nums`}>{f.points} / {f.max}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

function Result({ a, rec }: { a: Appraisal; rec: RegistryRecord }) {
  return (
    <section className={`${card} space-y-3`} aria-live="polite" data-appraisal-result>
      <h2 className="text-xl font-bold">{a.domain}: {a.score} / 100, {a.tier}</h2>
      <p>
        {rec.status === "registered"
          ? <>Registered{rec.registrar ? <> with {rec.registrar}</> : null}{rec.created ? <> since {rec.created.slice(0, 10)}</> : null}, from the .{a.tld} registry&apos;s RDAP record ({rec.server}).</>
          : rec.status === "unregistered"
            ? <>The .{a.tld} registry has no record of this name, so it appears to be unregistered; age isn&apos;t scored and the other factors are scaled to 100.</>
            : <>The registry record couldn&apos;t be read just now, so age isn&apos;t scored and the other factors are scaled to 100.</>}
      </p>
      <FactorTable a={a} />
      {a.scaled && <p className={`text-sm ${muted}`}>Without an age, the five name factors (90 points) are scaled to 100.</p>}
    </section>
  );
}

export default async function AppraisalPage({ searchParams }: PageProps) {
  const raw = (await searchParams).d;
  const input = typeof raw === "string" ? raw.slice(0, 300) : "";
  const parsed = input ? parseInput(input) : null;
  let result: { a: Appraisal; rec: RegistryRecord } | null = null;
  if (parsed) {
    const rec = await registryRecord(parsed.domain, parsed.tld);
    const a = appraise(parsed.domain, rec.status === "registered" ? rec.created : null)!;
    result = { a, rec };
  }
  const examples = exampleAppraisals();
  const url = `${getSiteUrl()}/appraisal`;
  const faqs = APPRAISAL_FAQS;
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "WebApplication", "@id": `${url}#app`, name: "Free domain appraisal score", url, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", isAccessibleForFree: true, description: DESCRIPTION, isPartOf: { "@id": WEBSITE_ID() }, publisher: { "@id": ORG_ID() } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <PageShell headerTitle="Domain appraisal" showSearch={false}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <article className="mx-auto max-w-3xl space-y-6 text-[var(--on-surface)]">
        <header className="space-y-3">
          <h1 className="text-2xl font-bold md:text-3xl">{APPRAISAL_H1}</h1>
          <p className="text-lg leading-relaxed" data-answer>
            {appraisalIntro(examples)}
          </p>
        </header>

        <form method="get" action="/appraisal" className={`${card} flex flex-col gap-2 sm:flex-row`} role="search">
          <label htmlFor="d" className="sr-only">Domain name</label>
          <input id="d" name="d" type="text" defaultValue={input} placeholder="example.com" autoComplete="off" spellCheck={false} autoCapitalize="off"
            className="min-w-0 flex-1 rounded-[var(--radius-md)] border border-[var(--outline-variant)] px-3 py-2 font-mono" />
          <button type="submit" className="rounded-[var(--radius-md)] bg-[var(--theme-primary)] px-5 py-2 font-semibold text-white">Appraise</button>
        </form>

        {input && !parsed && <p className={card}>&ldquo;{input}&rdquo; isn&apos;t a domain name. Try a name such as example.com.</p>}
        {result && <Result a={result.a} rec={result.rec} />}

        <section className="space-y-3">
          <h2 className="text-xl font-bold">{EXAMPLES_HEADING}</h2>
          <p className={muted}>{EXAMPLES_NOTE}</p>
          <table className="w-full text-sm" data-examples>
            <thead><tr><th className={th}>{EXAMPLES_COLUMNS[0]}</th><th className={`${th} text-right`}>{EXAMPLES_COLUMNS[1]}</th><th className={th}>{EXAMPLES_COLUMNS[2]}</th><th className={th}>{EXAMPLES_COLUMNS[3]}</th></tr></thead>
            <tbody>{examples.map((a) => (
              <tr key={a.domain} data-example={a.domain} data-score={a.score}>
                <td className={td}><Link className={link} href={`/appraisal?d=${encodeURIComponent(a.domain)}`} prefetch={false}>{a.domain}</Link></td>
                <td className={`${td} text-right tabular-nums`}>{a.score}</td>
                <td className={td}>{a.tier}</td>
                <td className={td}>{exampleWords(a)}</td>
              </tr>))}</tbody>
          </table>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold">{RULES_HEADING}</h2>
          <ul className="list-disc space-y-1 pl-5">
            {RULES.map((r) => (
              <li key={r.lead}><strong>{r.lead}</strong> {r.text}</li>
            ))}
          </ul>
          <p>{TIERS_TEXT}</p>
          <p className={`text-sm ${muted}`}><InlineText text={RULES_NOTE} /></p>
        </section>

        <section className="space-y-3" data-other-appraisals>
          <h2 className="text-xl font-bold">{OTHER_HEADING}</h2>
          <p>
            <InlineText text={OTHER_TEXT} />
          </p>
          <p className={`text-sm ${muted}`}>
            <InlineText text={OTHER_SOURCE} />
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold">{FAQ_HEADING}</h2>
          {faqs.map((f) => (<div key={f.q} className={card}><h3 className="font-semibold">{f.q}</h3><p className="mt-1">{f.a}</p></div>))}
        </section>
      </article>
    </PageShell>
  );
}
