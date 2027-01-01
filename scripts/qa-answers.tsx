/**
 * /answers gates (SPEC: citations/tld_hubs/analysis/answer-hubs-2026-12-09/SPEC.md). Run: npm run qa:answers
 * After `npm run build` it also checks the built HTML (.next/server/app/answers/*.html).
 *
 * Blocking gates: data-prose parity, no "best", counter-interest (NameSilo rows keep their Not-verified cells),
 * FAQ 25-65 words, every source official and fetched within 30 days (bot-challenged pages support no value),
 * blog posts unchanged, JSON-LD (Article + FAQPage + BreadcrumbList), Markdown twin, sitemap, llms.txt,
 * /answers index grouped by pillar, "Answers" block on every pillar.
 */
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { AnswersBlock } from "../components/answers/AnswersBlock";
import { ANSWERS, PILLARS, SKIPPED, answerPath, answerSources, answersForPillar, getAnswer, type Answer } from "../lib/answers/answers";
import { ANSWERS_CHECKED, N, NOT_VERIFIED, SRC, T, fmtDate, type SrcId } from "../lib/answers/facts";
import { answerJsonLd, answerToMarkdown } from "../lib/answers/render";
import { SAW_AHEAD_LINKS, aheadLinks } from "../lib/answers/cross-links";
import { LACK_WORDING } from "../lib/blank-cell";
import { META_DESCRIPTION_RANGE, TITLE_MAX, fullSearchTitle } from "../lib/site";
import { buildLlmsTxt } from "../lib/llms";
import sitemap from "../app/sitemap";

let passed = 0;
let failed = 0;
function assert(name: string, condition: boolean, detail?: string) {
  if (condition) passed += 1;
  else {
    console.error(`FAIL: ${name}${detail ? ` — ${detail}` : ""}`);
    failed += 1;
  }
}

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const DATE_TEXT = fmtDate(ANSWERS_CHECKED);
/** Numbers in prose, with the check date, "HTTP nnn" codes and ".md" removed. "$4,250" -> 4250, "7.5%" -> 7.5. */
function numbers(text: string, dateText = DATE_TEXT): number[] {
  const t = text
    .replaceAll(DATE_TEXT, " ")
    .replaceAll(dateText, " ")
    .replace(/\bHTTP \d{3}\b/g, " ")
    .replace(/\b(?:in|from) 2026\b/g, " ");
  return [...t.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, "")));
}
const allNums = new Set<number>(Object.values(N).map((x) => x.n));
const textNums = new Set<number>(Object.values(T).flatMap((f) => numbers(f.value)));
const has = (set: Set<number>, n: number) => set.has(n);
const pageText = (a: Answer) =>
  [a.question, a.metaTitle, a.metaDescription, a.answer, a.tableHeading, a.tableCaption, ...a.columns, ...a.rows.flatMap((r) => [r.name, ...r.cells]), ...(a.extraTables ?? []).flatMap((x) => [x.heading, x.caption, ...x.columns, ...x.rows.flatMap((r) => [r.name, ...r.cells])]), ...a.notes, ...(a.steps?.items ?? []), ...a.faqs.flatMap((f) => [f.q, f.a]), a.scoreboard ?? "", ...(a.ahead?.items ?? []), ...(a.paysFor?.items ?? [])].join("\n");
const BEST = /\bbest\b/i;
const noBest = (s: string) => !BEST.test(s.replace(/\.best\b/gi, ""));

/* ------------------------------------------------------------------ prompt coverage */
const PROMPT_IDS = [182, 183, 184, 185, 188, 189, 192, 194, 195, 196, 197, 198, 199, 200];
{
  const built = ANSWERS.flatMap((a) => a.promptIds);
  const skipped = SKIPPED.map((s) => s.id);
  for (const id of PROMPT_IDS) assert(`prompt ${id} is built or skipped with a reason`, built.includes(id) !== skipped.includes(id));
  assert("no prompt is on two pages", new Set(built).size === built.length);
  for (const s of SKIPPED) assert(`skip ${s.id} has a reason`, s.reason.length > 20);
  assert("slugs unique", new Set(ANSWERS.map((a) => a.slug)).size === ANSWERS.length);
}

/* ------------------------------------------------------------------ data store */
const OFFICIAL_HOSTS =
  /(^|\.)(afternic\.com|brannans\.com|dan\.com|sedo\.com|porkbun\.com|saw\.com|namecheap\.com|atom\.com|squadhelp\.com|dynadot\.com|namesilo\.com|escrow\.com|flippa\.com|godaddy\.com|google\.com|icann\.org|mediaoptions\.com|spaceship\.com|dnjournal\.com|domainnamewire\.com|dsad\.com|domainagents\.com|gritbrokerage\.com|lumis\.com)$/;
// dnjournal.com, domainnamewire.com and dsad.com (answers batch 3, 30 December 2026): the publishers of the reported sale prices they list.
// domainagents.com, gritbrokerage.com and lumis.com (answers batch 5, 1 January 2027): each broker's own service and fee pages.
const ageDays = (iso: string) => (Date.now() - Date.parse(`${iso}T00:00:00+08:00`)) / 86400000;
for (const [id, s] of Object.entries(SRC)) {
  assert(`source ${id}: official host`, OFFICIAL_HOSTS.test(new URL(s.url).hostname), s.url);
  assert(`source ${id}: https`, s.url.startsWith("https://"));
  assert(`source ${id}: fetched within 30 days`, ageDays(s.checked) <= 30 && ageDays(s.checked) >= -1, s.checked);
  assert(`source ${id}: not a namesilo.com/saw.com homepage`, !/^https:\/\/(www\.)?(namesilo|saw)\.com\/?$/.test(s.url));
  // Rendered-page captures (29 December 2026): the method says how the page was read; never a namesilo.com/saw.com page.
  if ("method" in s && s.method) {
    assert(`source ${id}: rendered capture method describes a rendered-page capture`, /rendered-page capture/i.test(s.method), s.method);
    assert(`source ${id}: rendered capture is HTTP 200`, s.status === 200);
    assert(`source ${id}: no rendered capture of namesilo.com or saw.com`, !/(^|\.)(namesilo|saw)\.com$/.test(new URL(s.url).hostname));
  }
}
const ok = (id: SrcId) => SRC[id].status === 200;
for (const [k, f] of Object.entries(N)) {
  assert(`N.${k}: source returned 200`, ok(f.src), `${f.src} ${SRC[f.src].status}`);
  const forms = [String(f.n), f.n.toLocaleString("en-US"), f.n.toFixed(1), f.n.toLocaleString("en-US", { minimumFractionDigits: 2 })];
  assert(`N.${k}: the page's words state ${f.n}`, forms.some((x) => f.quote.includes(x)), f.quote.slice(0, 80));
}
for (const [k, f] of Object.entries(T) as [string, { value: string; src?: SrcId; quote?: string }][]) {
  const verified = !f.value.startsWith(NOT_VERIFIED);
  if (verified) {
    assert(`T.${k}: a verified value has a quote`, Boolean(f.quote && f.src));
    assert(`T.${k}: a verified value comes from a 200 page (or the recorded dan.com redirect)`, f.src === "danCom" || ok(f.src!), f.src);
  }
}

/* ------------------------------------------------------------------ pages */
for (const a of ANSWERS) {
  const id = a.slug;
  const text = pageText(a);
  // Data-prose parity: every number in the answer sentence is one the page's data provides.
  const pageDate = fmtDate(a.checked ?? ANSWERS_CHECKED);
  const allowed = new Set<number>([...a.uses.map((k) => N[k].n), ...(a.derived ?? [])]);
  for (const n of numbers(a.answer, pageDate)) assert(`${id}: answer number ${n} comes from its data`, allowed.has(n));
  for (const k of a.uses) assert(`${id}: answer prints ${k}`, numbers(a.answer, pageDate).includes(N[k].n));
  for (const d of a.derived ?? []) assert(`${id}: derived ${d} is printed`, numbers(a.answer, pageDate).includes(d));
  const anyNum = new Set<number>([...allNums, ...textNums, ...(a.derived ?? []), ...(a.tableDerived ?? [])]);
  // Computed tables (broker answers, 29 December 2026): every number is a computed value or a stored fact; one cell per column.
  for (const x of a.extraTables ?? []) for (const r of x.rows) assert(`${id}/${x.heading}/${r.name}: one cell per column`, r.cells.length === x.columns.length);
  for (const s of [...a.notes, ...a.faqs.map((f) => f.a), ...a.rows.flatMap((r) => r.cells), a.scoreboard ?? "", ...(a.ahead?.items ?? []), ...(a.paysFor?.items ?? []), ...(a.steps?.items ?? []), ...(a.extraTables ?? []).flatMap((x) => [...x.columns, ...x.rows.flatMap((r) => r.cells)])])
    for (const n of numbers(s, pageDate)) assert(`${id}: number ${n} in prose/cells is in the data store`, has(anyNum, n), s.slice(0, 90));
  // Review 2026-12-13: a commission range or "who publishes" list in prose starts at the lowest listing commission in the data.
  const lowestPct = Math.min(N.porkbunMarketplace.n, N.nsCommission.n, N.dynadotListing.n, N.sedoStandard.n, N.namecheapBuyNow.n, N.sawSelf.n);
  for (const s of [...a.notes, ...a.faqs.map((f) => f.a)]) {
    const m = s.match(/(\d+(?:\.\d+)?)% to 30% (?:on these marketplaces|here\))/);
    if (m) assert(`${id}: marketplace commission range starts at the lowest listing rate (${lowestPct}%)`, Number(m[1]) === lowestPct, s.slice(0, 90));
  }
  for (const f of a.faqs.filter((f) => /publish their seller commissions/.test(f.a))) assert(`${id}: seller-commission FAQ names the lowest rate`, f.a.includes(`${lowestPct}%`), f.a.slice(0, 90));
  assert(`${id}: answer states the check date`, a.answer.includes(pageDate));
  assert(`${id}: answer is 40-60 words`, words(a.answer) >= 40 && words(a.answer) <= 60, String(words(a.answer)));

  // No "best".
  assert(`${id}: no "best" in slug`, noBest(a.slug.replace(/-/g, " ")));
  assert(`${id}: no "best" anywhere on the page`, noBest(text), text.match(BEST)?.[0]);

  // FAQs: 3-5, 25-65 words, unique questions.
  assert(`${id}: 3-5 FAQs`, a.faqs.length >= 3 && a.faqs.length <= 5);
  for (const f of a.faqs) assert(`${id}: FAQ "${f.q}" is 25-65 words`, words(f.a) >= 25 && words(f.a) <= 65, String(words(f.a)));

  // Evidence table: alphabetical rows, cell count, sources, Not verified for challenged pages.
  const names = a.rows.map((r) => r.name.toLowerCase());
  if (a.rowOrder) {
    // Comparison pages (14 December 2026): rows ordered by the computed number each row carries, ties alphabetical; the caption states the rule.
    assert(`${id}: every row carries its sort number`, a.rows.every((r) => typeof r.sortValue === "number"));
    const sorted = [...a.rows].sort((x, y) => x.sortValue! - y.sortValue! || x.name.localeCompare(y.name));
    assert(`${id}: rows in computed order`, JSON.stringify(sorted.map((r) => r.name)) === JSON.stringify(a.rows.map((r) => r.name)), names.join(", "));
    assert(`${id}: caption states the order rule`, /sorted by/i.test(a.tableCaption));
  } else assert(`${id}: rows alphabetical`, JSON.stringify(names) === JSON.stringify([...names].sort()), names.join(", "));
  for (const r of a.rows) {
    assert(`${id}/${r.name}: one cell per column`, r.cells.length === a.columns.length);
    assert(`${id}/${r.name}: has a source`, r.sources.length > 0 && r.sources.every((s) => SRC[s]));
    if (r.sources.every((s) => !ok(s) && s !== "danCom"))
      assert(`${id}/${r.name}: a challenged page supports no value`, r.cells.every((c) => c.startsWith(NOT_VERIFIED)), r.cells.join(" | "));
  }

  // Counter-interest: NameSilo's row keeps its limitations; the page is not an ad.
  const nsRows = a.rows.filter((r) => /NameSilo/.test(r.name));
  const ns = nsRows.length > 0;
  // Exception (owner-approved NameSilo perks fix, 14 December 2026): on the expired-domains page every NameSilo cell is now a
  // quoted fact from NameSilo's own auction FAQ or backorder post; those cells must equal the quoted facts instead.
  if (ns && a.slug === "where-can-i-buy-expired-or-aged-domains") {
    const auction = nsRows.find((r) => r.name === "NameSilo expired auctions")!;
    assert(`${id}: NameSilo auction cost cell is the quoted FAQ fact`, auction.cells[1] === T.nsExpiredCost.value && Boolean(T.nsExpiredCost.quote) && T.nsExpiredCost.src === "nsExpiredAuctions");
  } else if (ns) assert(`${id}: a NameSilo row keeps a Not-verified cell`, nsRows.some((r) => r.cells.some((c) => c.includes(NOT_VERIFIED))));
  // Prose never disclaims what a company (NameSilo included) lacks; a missing fact is a blank cell (qa-blank-cells).
  const prose = [a.question, a.metaTitle, a.metaDescription, a.answer, a.tableHeading, a.tableCaption, a.scoreboard ?? "", ...(a.ahead?.items ?? []), ...(a.paysFor?.items ?? []), ...a.notes, ...(a.steps?.items ?? []), ...a.faqs.flatMap((f) => [f.q, f.a])].join(" ");
  assert(`${id}: no lack phrase in the answer, notes, meta or FAQs`, !/not verified|not stated|not published|no record|not checked/i.test(prose), prose.match(/.{0,60}(not verified|not stated|not published|no record|not checked)/i)?.[0]);
  assert(`${id}: no fetch-block or lack wording in the prose`, !LACK_WORDING.test(prose), prose.match(LACK_WORDING)?.[0]);
  // Search title and meta description (visibility audit 2026-12-21): lengths, and every number in them is on the page.
  assert(`${id}: search title ≤ ${TITLE_MAX} characters with any suffix`, fullSearchTitle(a.metaTitle).length <= TITLE_MAX, fullSearchTitle(a.metaTitle));
  assert(`${id}: meta description ${META_DESCRIPTION_RANGE.join("–")} characters`, a.metaDescription.length >= META_DESCRIPTION_RANGE[0] && a.metaDescription.length <= META_DESCRIPTION_RANGE[1], String(a.metaDescription.length));
  const body = text.replace(a.metaTitle, "").replace(a.metaDescription, "");
  for (const n of (`${a.metaTitle} ${a.metaDescription}`.match(/\d[\d,.]*/g) ?? []).map((x) => x.replace(/[.,]+$/, "")))
    assert(`${id}: meta number ${n} is on the page`, body.includes(n));
  // Owner rule 2026-12-14: the ownership line lives in the footer, /about and schema, never in a page body.
  assert(`${id}: no ownership/disclosure line in the body`, !/runs NameMog|NameMog is run by|independent of NameSilo/i.test(prose), prose.match(/.{0,40}(runs NameMog|NameMog is run by|independent of NameSilo).{0,20}/i)?.[0]);
  assert(`${id}: no first-person sales copy`, !/that's us|we're biased|NameSilo is #1|choose NameSilo|sign up/i.test(text));
  assert(`${id}: other marketplaces on the page`, a.rows.filter((r) => !/NameSilo|catch\.club/.test(r.name)).length >= 2);

  // Links: pillar up, 2-4 related answers that exist and are not self.
  assert(`${id}: pillar exists`, PILLARS.some((p) => p.id === a.pillar));
  assert(`${id}: 2-4 related answers`, a.related.length >= 2 && a.related.length <= 4);
  for (const r of a.related) assert(`${id}: related ${r} exists`, Boolean(getAnswer(r)) && r !== a.slug);

  // JSON-LD.
  const ld = answerJsonLd(a)["@graph"] as Record<string, unknown>[];
  const types = ld.map((n) => n["@type"]);
  for (const t of ["Article", "FAQPage", "BreadcrumbList"]) assert(`${id}: JSON-LD has ${t}`, types.includes(t));
  assert(`${id}: Article is the first node`, types[0] === "Article");
  const faq = ld.find((n) => n["@type"] === "FAQPage") as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
  assert(`${id}: FAQPage = visible FAQs`, JSON.stringify(faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text])) === JSON.stringify(a.faqs.map((f) => [f.q, f.a])));
  const art = ld[0] as { citation: string[] };
  assert(`${id}: Article citation = row sources`, JSON.stringify(art.citation) === JSON.stringify(answerSources(a).map((s) => SRC[s].url)));

  // Markdown twin.
  const md = answerToMarkdown(a);
  assert(`${id}: markdown has the answer`, md.includes(a.answer));
  assert(`${id}: markdown has no disclosure line`, !/Disclosure:/.test(md));
  assert(`${id}: markdown has every FAQ`, a.faqs.every((f) => md.includes(f.a)));
  assert(`${id}: markdown has every source URL`, answerSources(a).every((s) => md.includes(SRC[s].url)));
  assert(`${id}: markdown links the pillar`, md.includes(PILLARS.find((p) => p.id === a.pillar)!.href));
  assert(`${id}: no "best" in markdown`, noBest(md));

  // Saw.com head-to-heads (29 December 2026): the lower fee is named in a text column, not only highlighted; the scoreboard
  // counts the rows; Saw.com leads the H1 and the answer; nobody is called the cheapest overall.
  if (a.rows.some((r) => r.lower)) {
    const other = a.columns[1].replace(/ fee$/, "");
    assert(`${id}: H1 names Saw.com first`, a.question.startsWith(`Saw.com vs ${other}:`));
    assert(`${id}: answer leads with Saw.com's fee on $10,000`, a.answer.startsWith("On a $10,000 domain Saw.com's buyer fee is"));
    assert(`${id}: last column is "Lower fee"`, a.columns.at(-1) === "Lower fee");
    for (const r of a.rows) {
      assert(`${id}/${r.name}: every row names its lower fee`, Boolean(r.lower) && r.cells.at(-1) === r.lower!.name);
      const sawN = Number(r.cells[0].replace(/[$,]/g, ""));
      const othN = Number(r.cells[1].replace(/[$,]/g, ""));
      assert(`${id}/${r.name}: the named broker's fee is the lower one`, r.lower!.name === (sawN < othN ? "Saw.com" : other) && r.lower!.cells.includes(sawN < othN ? 0 : 1));
    }
    const wins = a.rows.filter((r) => r.lower!.name === "Saw.com").length;
    assert(`${id}: scoreboard counts the rows`, Boolean(a.scoreboard?.startsWith(`Saw.com lower at ${wins} of ${a.rows.length} prices`)), a.scoreboard);
    assert(`${id}: markdown has the scoreboard`, md.includes(a.scoreboard!));
    assert(`${id}: never calls Saw.com cheapest or lowest overall`, !/\b(cheapest|lowest)\b(?! first)/i.test(text));
  }
  if (a.ahead) {
    assert(`${id}: "comes out ahead" block links the head-to-heads`, aheadLinks(a).length === (SAW_AHEAD_LINKS[a.slug] ?? []).length && aheadLinks(a).length > 0);
    assert(`${id}: markdown has the "comes out ahead" block`, md.includes(`## ${a.ahead.heading}`) && a.ahead.items.every((t) => md.includes(t)));
    assert(`${id}: "comes out ahead" never says cheapest or lowest`, !/\b(cheapest|lowest)\b/i.test(a.ahead.items.join(" ")));
    assert(`${id}: "comes out ahead" leads with what Saw.com's fee pays for`, Boolean(a.paysFor));
  }
  // What Saw.com's fee pays for (29 December 2026): every point is attributed to Saw.com, its sources are on the page, no puffery.
  if (a.paysFor) {
    assert(`${id}: "pays for" points are attributed to Saw.com`, a.paysFor.items.every((t) => /Saw\.com (says|lists|reports|assigns)/.test(t)), a.paysFor.items.find((t) => !/Saw\.com (says|lists|reports|assigns)/.test(t)));
    assert(`${id}: "pays for" sources are in the page's sources`, a.paysFor.sources.every((x) => answerSources(a).includes(x)));
    assert(`${id}: markdown has "pays for"`, md.includes(`${a.paysFor.heading}`) && a.paysFor.items.every((t) => md.includes(t)));
    assert(`${id}: no puffery`, !/stone-cold|brightest minds|killers/i.test(text));
    assert(`${id}: "pays for" never says cheapest or lowest`, !/\b(cheapest|lowest)\b/i.test(a.paysFor.items.join(" ")));
  }
  // Every sentence that says Atom's or Dynadot's fee is lower than Saw.com's also says what Saw.com's fee covers.
  for (const sentence of text.split(/(?<=\.)\s+(?=[A-Z])/))
    if (/(Atom|Dynadot)/.test(sentence) && /(less than (Saw\.com's|both)|lower than (both )?Saw\.com's)/.test(sentence))
      assert(`${id}: lower Atom/Dynadot fee is paired with what Saw.com's fee covers`, /Saw\.com's 15% covers a dedicated broker/.test(sentence), sentence.slice(0, 120));
}

/* ------------------------------------------------------------------ disclosure, index, pillars, sitemap, llms */
// Owner rule (2026-12-15): no disclosure lines on answer pages; the ownership statement stays on /about and in the footer.
for (const p of PILLARS) {
  assert(`pillar ${p.id} has answers`, answersForPillar(p.id).length > 0);
  const html = renderToStaticMarkup(<AnswersBlock path={p.href} />);
  assert(`pillar ${p.id}: Answers block links every answer`, html.includes(">Answers</h2>") && answersForPillar(p.id).every((a) => html.includes(`href="${answerPath(a.slug)}"`)));
  assert(`pillar ${p.id}: Answers block links /answers`, html.includes('href="/answers"'));
}
assert("guide template renders the Answers block", readFileSync("app/(en)/guides/[slug]/page.tsx", "utf8").includes("<AnswersBlock path={`/guides/${guide.slug}`}"));
assert("blog template renders the Answers block outside the post", /<BlogPostView post=\{post\} \/>[\s\S]*<AnswersBlock/.test(readFileSync("app/(en)/blog/[slug]/page.tsx", "utf8")));
assert("a non-pillar page gets no Answers block", renderToStaticMarkup(<AnswersBlock path="/guides/how-to-score-a-domain-name-for-branding" />) === "");
const urls = sitemap().map((e) => e.url);
assert("sitemap lists /answers", urls.some((u) => u.endsWith("/answers")));
for (const a of ANSWERS) assert(`sitemap lists ${a.slug}`, urls.some((u) => u.endsWith(answerPath(a.slug))));
const llms = buildLlmsTxt(false);
assert("llms.txt has an Answers section", llms.includes("## Answers"));
for (const a of ANSWERS) assert(`llms.txt lists ${a.slug}.md`, llms.includes(`${answerPath(a.slug)}.md`));
assert("rewrite serves /answers/<slug>.md", readFileSync("next.config.ts", "utf8").includes('{ source: "/answers/:slug.md", destination: "/answers-md/:slug" }'));

/* ------------------------------------------------------------------ NameSilo Marketplace facts (NameSilo perks fix, 14 December 2026) */
{
  const all = JSON.stringify(ANSWERS);
  for (const bad of ["lowest stated rate", "a stated payout time", "Not-verified cells", "Fees, Payouts and Gaps", "do not state", "states partner distribution or payout timing"]) {
    assert(`no answer says "${bad}"`, !all.includes(bad));
  }
  const mp = ANSWERS.find((a) => a.slug === "is-the-namesilo-marketplace-any-good")!;
  assert("marketplace answer names NameSilo's payout timing", mp.answer.includes("immediately or 7 days after payment"));
  assert("marketplace answer names Porkbun's 7% as the lowest commission", mp.answer.includes("Porkbun's 7% is the lowest commission"));
  assert("marketplace table has a Porkbun row", mp.rows.some((r) => r.name === "Porkbun"));
}

/* ------------------------------------------------------------------ blog posts unchanged */
// Guard for answers-only branches (ANSWERS_ONLY=1); branches that deliberately change blog posts run qa:blog instead.
if (process.env.ANSWERS_ONLY === "1") try {
  const base = execSync("git merge-base HEAD origin/main", { encoding: "utf8" }).trim();
  const diff = execSync(`git diff --name-only ${base} -- lib/blog data/blog-facts.json components/blog app/blog-md public/reports`, { encoding: "utf8" }).trim();
  assert("blog posts, their facts, view and reports unchanged", diff === "", diff);
} catch {
  console.warn("WARN: git not available; blog-unchanged gate skipped");
}

/* ------------------------------------------------------------------ built HTML (after npm run build) */
const ROOT = ".next/server/app";
if (existsSync(join(ROOT, "answers.html"))) {
  const index = readFileSync(join(ROOT, "answers.html"), "utf8");
  for (const p of PILLARS) assert(`built index: group ${p.id} headed by its pillar link`, index.includes(`href="${p.href}"`) && index.includes(p.heading));
  for (const a of ANSWERS) assert(`built index links ${a.slug}`, index.includes(`href="${answerPath(a.slug)}"`));
  for (const a of ANSWERS) {
    const file = join(ROOT, "answers", `${a.slug}.html`);
    assert(`built ${a.slug} exists`, existsSync(file));
    if (!existsSync(file)) continue;
    const html = readFileSync(file, "utf8");
    const at = Buffer.byteLength(html.slice(0, html.indexOf('"@type":"Article"')));
    assert(`built ${a.slug}: Article JSON-LD within the first 32KB`, html.includes('"@type":"Article"') && at < 32768, String(at));
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
    assert(`built ${a.slug}: answer sentence in the HTML`, html.includes(esc(a.answer)));
    assert(`built ${a.slug}: no disclosure line`, !html.includes("Disclosure:"));
    if (a.rows.some((r) => r.lower)) assert(`built ${a.slug}: lower fees highlighted (data-lower) and the scoreboard printed`, html.includes("data-lower") && html.includes("data-scoreboard"));
    if (a.ahead) assert(`built ${a.slug}: "comes out ahead" block with links to the head-to-heads`, html.includes("data-saw-ahead") && aheadLinks(a).every((x) => html.includes(`href="${answerPath(x.slug)}"`)));
    if (a.paysFor) assert(`built ${a.slug}: "What Saw.com's fee pays for" printed`, html.includes("data-saw-pays") && html.includes(esc(a.paysFor.heading)));
    assert(`built ${a.slug}: pillar link`, html.includes(`href="${PILLARS.find((p) => p.id === a.pillar)!.href}"`));
    assert(`built ${a.slug}: markdown alternate`, html.includes(`type="text/markdown"`) && html.includes(`${answerPath(a.slug)}.md`));
    const body = html.slice(html.indexOf("<article"), html.indexOf("</article>")).replace(/<[^>]+>/g, " ");
    assert(`built ${a.slug}: no "best" in the article`, noBest(body), body.match(BEST)?.[0]);
  }
  for (const p of PILLARS) {
    const file = join(ROOT, `${p.href.slice(1)}.html`);
    if (!existsSync(file)) {
      assert(`built pillar ${p.href} exists`, false);
      continue;
    }
    const html = readFileSync(file, "utf8");
    assert(`built pillar ${p.href}: Answers block with real links`, answersForPillar(p.id).every((a) => html.includes(`href="${answerPath(a.slug)}"`)));
  }
} else console.warn("WARN: no build output; built-HTML gates skipped (run after npm run build)");

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
