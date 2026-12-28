import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { appraise, parseInput, TIERS, type Appraisal } from "@/lib/appraisal/appraise";
import { APPRAISAL_TITLE, APPRAISAL_DESCRIPTION } from "@/lib/appraisal/meta";
import { registryRecord, type RegistryRecord } from "@/lib/appraisal/rdap";
import { getSiteUrl, jsonLdString, ogBase, ORG_ID, searchTitle, WEBSITE_ID } from "@/lib/site";
import { FACTS, fmtDate } from "@/lib/blog/facts";

// /appraisal (2026-12-27): free domain appraisal score. Searches such as "godaddy domain appraisal" (3,600/mo, difficulty
// 28-41) and "domain appraisal" (2,900/mo) look for a free value check; this page gives a transparent rule-based score
// (lib/appraisal/appraise.ts) instead of a dollar estimate. ?d=<name> results are noindexed; /appraisal itself is indexed.
const TITLE = APPRAISAL_TITLE;
const DESCRIPTION = APPRAISAL_DESCRIPTION;
// Saw.com's free appraisal, described only from its recorded appraisal page (data/blog-facts.json sources.sawAppraisals,
// Saw.com site source commit 67e3e18). Searches: "saw.com appraisal", "saw.com domain appraisal".
const SAW = FACTS.sources.sawAppraisals;
const SAW_CHECKED = fmtDate(SAW.checked);
const SAW_FACTORS = FACTS.valuation.sawAppraisalMethod.value.replace(/^its own valuation model: /, "");
const EXAMPLES = ["pizza.com", "cloud.io", "greenhome.net", "quantumleap.co", "blue-widgets-online.store", "xq7z.ai"];

type PageProps = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const d = (await searchParams).d;
  const url = `${getSiteUrl()}/appraisal`;
  return {
    title: searchTitle(TITLE),
    description: DESCRIPTION,
    alternates: { canonical: url },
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
  const examples = EXAMPLES.map((d) => appraise(d)!).sort((a, b) => b.score - a.score);
  const url = `${getSiteUrl()}/appraisal`;
  const faqs = [
    { q: "Why doesn't this appraisal give a dollar value?", a: "A dollar figure from an automated appraisal is an estimate from past sales of names that look similar; what a name actually sells for depends on a buyer who wants it. This score shows the factors such estimates weigh and how the name does on each, so you can see why it scores the way it does." },
    { q: "How is this different from GoDaddy's domain appraisal?", a: "GoDaddy's appraisal tool returns an estimated dollar value from a model trained on domain sales. This page scores the same kinds of signals (extension, length, real words, characters, age) with fixed published rules and shows the points for each, without a price." },
    { q: "What makes a domain name valuable?", a: "Names that are short, made of one or two common words, free of hyphens and digits, easy to say, and on .com score highest. Age adds points: a name registered for many years has usually been renewed by someone who valued it." },
    { q: "Does the age of a domain affect its value?", a: "In this score, yes: up to 10 points, from the registration date in the registry's RDAP record (20 years or more: 10 points; 10 to 19: 8; 5 to 9: 6; 1 to 4: 4; under a year: 2)." },
    { q: "How does Saw.com's domain appraisal work?", a: `Saw.com's free appraisal comes from its own valuation model, which looks at ${SAW_FACTORS}, and lists the reasons next to the value. Some results come from Estibot instead and carry the Estibot logo. That is how Saw.com's appraisal page describes it (checked ${SAW_CHECKED}).` },
    { q: "What does the score not measure?", a: "Traffic, backlinks, past sales, how much advertisers pay for the keyword, and trademarks. Check trademarks before buying or selling a name." },
  ];
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "WebApplication", "@id": `${url}#app`, name: "Free domain appraisal score", url, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", isAccessibleForFree: true, description: DESCRIPTION, isPartOf: { "@id": WEBSITE_ID() }, publisher: { "@id": ORG_ID() } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <PageShell headerTitle="Domain appraisal" showSearch={false}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <article className="mx-auto max-w-3xl space-y-6 text-[var(--on-surface)]">
        <header className="space-y-3">
          <h1 className="text-2xl font-bold md:text-3xl">Free domain appraisal: a value score you can check</h1>
          <p className="text-lg leading-relaxed" data-answer>
            Enter a domain name to get a 0–100 appraisal score. Every point comes from a published rule: the extension (up to 25
            points), length (20), real words (20), characters (15), how easy it is to say (10) and, for registered names, age from
            the registry record (10). For example, pizza.com scores {examples[0].score} before age is counted.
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
          <h2 className="text-xl font-bold">Example appraisals</h2>
          <p className={muted}>Name factors only (age not counted), scaled to 100.</p>
          <table className="w-full text-sm" data-examples>
            <thead><tr><th className={th}>Domain</th><th className={`${th} text-right`}>Score</th><th className={th}>Tier</th><th className={th}>Words found</th></tr></thead>
            <tbody>{examples.map((a) => (
              <tr key={a.domain} data-example={a.domain} data-score={a.score}>
                <td className={td}><Link className={link} href={`/appraisal?d=${encodeURIComponent(a.domain)}`} prefetch={false}>{a.domain}</Link></td>
                <td className={`${td} text-right tabular-nums`}>{a.score}</td>
                <td className={td}>{a.tier}</td>
                <td className={td}>{a.words ? a.words.join(" + ") : "none"}</td>
              </tr>))}</tbody>
          </table>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold">How the appraisal score is calculated</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li><strong>Extension, up to 25:</strong> .com 25; .net and .org 16; .io and .ai 15; .co 14; .app and .dev 12; .me 11; .tv 10; .xyz and .info 8; other country codes 7; other generic extensions 6.</li>
            <li><strong>Length, up to 20:</strong> 3 characters or fewer 20; 4: 18; 5: 16; 6–7: 13; 8–10: 9; 11–14: 5; 15 or more: 1. Half points when letters and digits are mixed.</li>
            <li><strong>Words, up to 20:</strong> one common English word 13–20 by how common it is; two words 9–15; three words 7; four or more 3; not made of English words 4; three letters or fewer 12; digits only 12 (4 or fewer) or 4.</li>
            <li><strong>Characters, up to 15:</strong> letters only 15; digits only 13 (4 or fewer) or 7; one or more hyphens 5; digits mixed with letters 4; both 1.</li>
            <li><strong>Pronounceability, up to 10:</strong> ordinary words 10 (6 for four or more words); short enough to spell out 8; alternating vowels and consonants 8; a run of 3 consonants 5; longer runs 1.</li>
            <li><strong>Age, up to 10:</strong> from the registration date in the registry&apos;s RDAP record; 20+ years 10, 10–19 8, 5–9 6, 1–4 4, under 1 year 2.</li>
          </ul>
          <p>Tiers: {TIERS.map(([min, t], i) => `${t} ${min}${i === 0 ? "+" : `–${TIERS[i - 1][0] - 1}`}`).join(", ")}.</p>
          <p className={`text-sm ${muted}`}>Word list: common English words from wordfreq (Robyn Speer, CC BY-SA 4.0). Registry records from the RDAP servers listed by IANA. The same rules run on every name. The other NameMog scores are explained on <Link className={link} href="/methodology">the methodology page</Link>.</p>
        </section>

        <section className="space-y-3" data-other-appraisals>
          <h2 className="text-xl font-bold">Other free domain appraisals and how they work</h2>
          <p>
            <strong>Saw.com&apos;s free appraisal</strong> gives a value from Saw.com&apos;s own valuation model. The model looks at {SAW_FACTORS},
            and Saw.com lists the reasons next to the value. Some results come from Estibot instead, and those carry the Estibot logo.
          </p>
          <p className={`text-sm ${muted}`}>
            Source: <a className={link} href={SAW.url} rel="noopener">Saw.com&apos;s free domain appraisal page</a>, checked {SAW_CHECKED}.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold">Questions</h2>
          {faqs.map((f) => (<div key={f.q} className={card}><h3 className="font-semibold">{f.q}</h3><p className="mt-1">{f.a}</p></div>))}
        </section>
      </article>
    </PageShell>
  );
}
