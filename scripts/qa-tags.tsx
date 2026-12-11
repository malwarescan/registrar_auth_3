/**
 * Row-tag gates (citations spec new-sites/TAGS-SPEC.md). Run: npm run qa:tags
 * Every tag must be the output of its rule: recomputed here independently from the data, row by row.
 * After `npm run build` it also checks the built HTML of the tagged pages.
 */
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { BlogPostView } from "../components/blog/BlogPostView";
import { ANSWERS, LISTING_RATES, answerRowTags, answerTagSummaries, type Answer } from "../lib/answers/answers";
import { N, SRC } from "../lib/answers/facts";
import { answerTagMethod, answerToMarkdown } from "../lib/answers/render";
import { BLOG_POSTS, renderPost } from "../lib/blog/posts";
import { postToMarkdown } from "../lib/blog/render";
import type { BlogBlock, RenderedPost } from "../lib/blog/types";
import { EVIDENCE, LISTING_SET, LOWEST_LISTING_PCT, MARKETPLACES } from "../lib/tags/marketplace";
import { TAG_DEFS, computeTags, tagSummaries, type TagInput, type TagSlug } from "../lib/tags/tags";

let passed = 0;
let failed = 0;
function assert(name: string, condition: boolean, detail?: string) {
  if (condition) passed += 1;
  else {
    console.error(`FAIL: ${name}${detail ? ` — ${detail}` : ""}`);
    failed += 1;
  }
}
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** Lack/disclaimer wording that must never appear in tag output (TAGS-SPEC rule 4). */
const LACK = /not verified|doesn['’]t|does not|lacks?\b|not available|loses|no data|unknown/i;
const ev = { url: "https://example.com/", quote: "q", checked: "2026-12-11" };

/* ------------------------------------------------------------------ rule unit tests */
{
  const rows: TagInput[] = [
    { who: "A", pct: 7 },
    { who: "B", pct: 7.5, evidence: { "no-escrow-fee": ev } },
    { who: "C", pct: 7 },
    { who: "D" },
    { who: "E", pct: 10, evidence: { "no-listing-fee": ev, "no-minimum": ev }, scope: { "no-minimum": ".com" } },
  ];
  const t = computeTags(rows);
  assert("rule: lowest-commission goes to every row at the minimum (ties all named)", t[0].includes("lowest-commission") && t[2].includes("lowest-commission"));
  assert("rule: a higher rate is never lowest", !t[1].includes("lowest-commission") && !t[4].includes("lowest-commission"));
  assert("rule: a row without a commission is never lowest", t[3].length === 0);
  assert("rule: no-escrow-fee only with a stated source", t[1].includes("no-escrow-fee") && t.filter((x) => x.includes("no-escrow-fee")).length === 1);
  assert("rule: no-listing-fee only with a stated source", eq(t.map((x) => x.includes("no-listing-fee")), [false, false, false, false, true]));
  assert("rule: no-minimum only with a stated source", eq(t.map((x) => x.includes("no-minimum")), [false, false, false, false, true]));
  const wider = computeTags(rows.filter((r) => r.who !== "A" && r.who !== "C"), 7);
  assert("rule: a table missing the cheapest marketplace tags nobody lowest against the wider floor", wider.every((x) => !x.includes("lowest-commission")));
  const own = computeTags(rows.filter((r) => r.who !== "A" && r.who !== "C"));
  assert("rule: without a wider floor the table's own minimum is used", own[0].includes("lowest-commission"));
  const s = tagSummaries(rows, t);
  assert("summary: one sentence per tag that fires", s.length === 4, s.join(" | "));
  assert("summary: lowest names every tied row with its rate", s[0] === "Lowest commission: A (7%) and C (7%).", s[0]);
  assert("summary: scope printed once", s[3] === "No minimum fee: E, on .com.", s[3]);
  assert("summary: no sentence for a tag that does not fire", tagSummaries([{ who: "X", pct: 9 }], [[]]).length === 0);
  assert("summary: no lack wording", !s.some((x) => LACK.test(x)));
}

/* ------------------------------------------------------------------ data store */
{
  const answersPct: Record<string, number> = {
    porkbun: N.porkbunMarketplace.n,
    namesilo: N.nsCommission.n,
    atomStandard: N.atomStandard.n,
    atomPlus: N.atomPlus.n,
    sawSelf: N.sawSelf.n,
    dynadot: N.dynadotListing.n,
    namecheap: N.namecheapBuyNow.n,
    sedo: N.sedoStandard.n,
    sedoMls: N.sedoMls.n,
    sedoParked: N.sedoParkedBuyNow.n,
    afternicBasicNs: N.afternicBasicNs.n,
    afternicBasic: N.afternicBasic.n,
    afternicBoost: N.afternicBoost.n,
    afternicBoostNs: N.afternicBoostNs.n,
  };
  for (const [k, n] of Object.entries(answersPct)) assert(`store: ${k} commission = answers store`, (MARKETPLACES as Record<string, TagInput>)[k].pct === n, `${(MARKETPLACES as Record<string, TagInput>)[k].pct} vs ${n}`);
  const answersLowest = Math.min(...LISTING_RATES.map((r) => N[r.key].n));
  assert("store: lowest listing rate = the answers store's lowest", LOWEST_LISTING_PCT === answersLowest, `${LOWEST_LISTING_PCT} vs ${answersLowest}`);
  assert("store: comparison set = the answers page's listing set", LISTING_SET.length === LISTING_RATES.length);
  assert("store: Porkbun's 7% is the lowest listing rate", LOWEST_LISTING_PCT === 7 && MARKETPLACES.porkbun.pct === 7);
  assert("store: NameSilo's 7.5% is not the lowest", MARKETPLACES.namesilo.pct > LOWEST_LISTING_PCT);
  const ageDays = (iso: string) => (Date.now() - Date.parse(`${iso}T00:00:00Z`)) / 86400000;
  for (const [k, e] of Object.entries(EVIDENCE)) {
    assert(`evidence ${k}: https`, e.url.startsWith("https://"));
    assert(`evidence ${k}: quote`, e.quote.length > 15);
    assert(`evidence ${k}: read within 30 days`, ageDays(e.checked) <= 30 && ageDays(e.checked) >= -1, e.checked);
    assert(`evidence ${k}: never the bot-challenged NameSilo Marketplace support page`, !e.url.includes("/support/v2/articles/account-options/marketplace"));
    assert(`evidence ${k}: the answers store has the page`, Object.values(SRC).some((s) => s.url === e.url && s.status === 200));
  }
  // The captures (outside the repo) hold each quote; checked when the citations workspace is present.
  const base = join(homedir(), "gsc_joelnrlc/citations/tld_hubs/analysis");
  const caps: Array<{ dir: string; url: string; file: string; http: number }> = [];
  const t1 = join(base, "namemog-tags-2026-12-11/manifest.jsonl");
  if (existsSync(t1)) for (const l of readFileSync(t1, "utf8").trim().split("\n")) { const r = JSON.parse(l); caps.push({ dir: join(base, "namemog-tags-2026-12-11"), url: r.final_url, file: r.file, http: r.http }); }
  const t2 = join(base, "namemog-compare-2026-12-08/manifest.json");
  if (existsSync(t2)) for (const r of JSON.parse(readFileSync(t2, "utf8"))) caps.push({ dir: join(base, "namemog-compare-2026-12-08"), url: r.url, file: `raw/${r.file}`, http: Number(r.http) });
  if (caps.length) {
    const text = (f: string) => readFileSync(f, "utf8").replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;|&#39;|&rsquo;|’/g, "'").replace(/\s+/g, " ");
    for (const [k, e] of Object.entries(EVIDENCE)) {
      const norm = e.quote.replace(/\s+/g, " ");
      const hit = caps.filter((c) => c.url === e.url && c.http === 200 && existsSync(join(c.dir, c.file))).some((c) => text(join(c.dir, c.file)).includes(norm));
      assert(`evidence ${k}: quote found in a 200 capture of its page`, hit, e.url);
    }
  } else console.warn("WARN: citations captures not found; quote-in-capture gates skipped");
}

/* ------------------------------------------------------------------ blog posts */
const tagged = (post: RenderedPost) => post.blocks.flatMap((b, i) => (b.type === "table" && b.tags ? [{ table: b, i }] : []));
const POSTS = ["where-to-sell-a-domain-commissions-and-payouts", "domain-broker-fees-buyer-and-seller"];
for (const slug of POSTS) {
  const post = renderPost(BLOG_POSTS.find((p) => p.slug === slug)!);
  const tables = tagged(post);
  assert(`${slug}: has a tagged table`, tables.length === 1);
  const html = renderToStaticMarkup(<BlogPostView post={post} />);
  const md = postToMarkdown(post);
  for (const { table, i } of tables) {
    const t = table as Extract<BlogBlock, { type: "table" }>;
    assert(`${slug}: one tag list per row`, t.tags!.rows.length === t.rows.length);
    const pctOf = (cell: string) => Number(cell.match(/^(\d+(?:\.\d+)?)%/)?.[1] ?? NaN);
    // Independent recomputation of lowest-commission from the commission cells.
    const listing = t.rows.map((r, j) => ({ r, j, p: pctOf(r[t.tags!.col]) })).filter((x) => !/buyer already found/.test(x.r[0]) && !Number.isNaN(x.p) && !/ to \$/.test(x.r[t.tags!.col]));
    const floor = slug.startsWith("where-to-sell") ? LOWEST_LISTING_PCT : Math.min(...listing.map((x) => x.p));
    for (const { r, j, p } of listing) {
      const has = t.tags!.rows[j].includes("lowest-commission");
      assert(`${slug}: lowest-commission by rule on "${r[0]}"`, has === (p === floor), `${p}% vs floor ${floor}%`);
    }
    assert(`${slug}: every row at the minimum is tagged`, listing.filter((x) => x.p === floor).every((x) => t.tags!.rows[x.j].includes("lowest-commission")));
    assert(`${slug}: buyer-found routes carry no tag`, t.rows.every((r, j) => !/buyer already found/.test(r[0]) || t.tags!.rows[j].length === 0));
    // Statement tags only on rows whose marketplace has a sourced statement.
    t.rows.forEach((r, j) => {
      const tags = t.tags!.rows[j];
      if (/NameSilo/.test(r[0])) assert(`${slug}: NameSilo row tags = no-escrow-fee only`, eq(tags, ["no-escrow-fee"]), tags.join(","));
      if (tags.includes("no-listing-fee")) assert(`${slug}: no-listing-fee only on Atom Standard/Plus or Dynadot rows ("${r[0]}")`, /^Atom (Standard|Plus)|^Dynadot user listing/.test(r[0]));
      if (tags.includes("no-minimum")) assert(`${slug}: no-minimum only on Sedo rows ("${r[0]}")`, /Sedo/.test(r[0]));
      if (tags.includes("no-escrow-fee")) assert(`${slug}: no-escrow-fee only on NameSilo ("${r[0]}")`, /NameSilo/.test(r[0]));
      if (/Afternic|Porkbun|Namecheap|Saw\.com|MediaOptions/.test(r[0])) assert(`${slug}: "${r[0]}" carries no statement tag`, tags.every((x) => x === "lowest-commission"));
    });
    // Summary sentences right under the table.
    const next = post.blocks[i + 1];
    assert(`${slug}: summary paragraph right after the tagged table`, next?.type === "p" && next.text.startsWith(TAG_DEFS.find((d) => t.tags!.rows.flat().includes(d.slug))!.summary));
    if (next?.type === "p") {
      for (const d of TAG_DEFS) {
        const fires = t.tags!.rows.some((x) => x.includes(d.slug));
        assert(`${slug}: summary has "${d.summary}" iff it fires`, next.text.includes(`${d.summary}:`) === fires);
      }
      assert(`${slug}: summary names the lowest with its rate`, /Lowest commission: [^.]+ \(\d+(\.\d+)?%\)/.test(next.text), next.text);
      assert(`${slug}: summary has no lack wording`, !LACK.test(next.text), next.text);
    }
    // Badges in the HTML and in the Markdown twin.
    t.rows.forEach((r, j) => {
      for (const tag of t.tags!.rows[j]) assert(`${slug}: badge ${tag} rendered`, html.includes(`data-tag="${tag}"`));
    });
    const rowsWithTags = t.tags!.rows.filter((x) => x.length).length;
    assert(`${slug}: one data-tags row attribute per tagged row`, (html.match(/data-tags="/g) ?? []).length === rowsWithTags);
    assert(`${slug}: markdown carries the badges`, md.includes("· lowest commission"));
  }
  // "How tags are assigned": one line per fired tag, each with a source link, no lack wording.
  const at = post.blocks.findIndex((b) => b.type === "h2" && b.id === "how-tags-are-assigned");
  assert(`${slug}: "How tags are assigned" section`, at > 0);
  const list = post.blocks.slice(at).find((b) => b.type === "list") as Extract<BlogBlock, { type: "list" }> | undefined;
  const fired = new Set(tables.flatMap(({ table }) => (table as Extract<BlogBlock, { type: "table" }>).tags!.rows.flat()));
  for (const d of TAG_DEFS.filter((x) => fired.has(x.slug))) {
    const line = list?.items.find((x) => x.startsWith(`**${d.label}**`));
    assert(`${slug}: rule line for ${d.slug}`, Boolean(line));
    assert(`${slug}: rule line for ${d.slug} links its data`, /\]\(https:\/\//.test(line ?? ""));
    assert(`${slug}: rule line for ${d.slug} has no lack wording`, !LACK.test(line ?? ""), line);
  }
  assert(`${slug}: HTML has the method section`, html.includes('id="how-tags-are-assigned"'));
}
{
  const post = renderPost(BLOG_POSTS.find((p) => p.slug === POSTS[0])!);
  const lead = post.blocks[0];
  assert("where-to-sell: answer-first lead names NameSilo with 7.5% and no escrow fee", lead.type === "p" && /NameSilo Marketplace\]\([^)]+\) 7\.5% with no separate escrow fee/.test(lead.text));
  assert("where-to-sell: lead quotes NameSilo's source", lead.type === "p" && lead.text.includes('"NameSilo Marketplace charges sellers 7.5% with no escrow fees"'));
  assert("where-to-sell: lead names Porkbun's 7% first", lead.type === "p" && /lowest: \[Porkbun\]\([^)]+\) takes 7%/.test(lead.text));
}

/* ------------------------------------------------------------------ /answers pages */
const SELL_PAGES = ["where-can-i-sell-my-domain-name", "which-marketplace-has-the-lowest-commission-for-selling-domains", "sedo-vs-dynadot-vs-afternic", "is-the-namesilo-marketplace-any-good", "which-marketplaces-sell-domain-names"];
for (const slug of SELL_PAGES) {
  const a = ANSWERS.find((x) => x.slug === slug) as Answer;
  assert(`${slug}: tag column set`, a.tagCol !== undefined);
  const tags = answerRowTags(a);
  const lowestKeys = LISTING_RATES.filter((r) => N[r.key].n === LOWEST_LISTING_PCT).map((r) => r.name.split(" (")[0]);
  a.rows.forEach((r, i) => {
    const isLowest = lowestKeys.some((n) => r.name.startsWith(n));
    assert(`${slug}/${r.name}: lowest-commission by rule`, tags[i].includes("lowest-commission") === isLowest);
    if (/NameSilo/.test(r.name)) assert(`${slug}/${r.name}: NameSilo tags = no-escrow-fee only`, eq(tags[i], ["no-escrow-fee"]), tags[i].join(","));
    if (/^Atom/.test(r.name)) assert(`${slug}/${r.name}: Atom = no-listing-fee`, eq(tags[i], ["no-listing-fee"]));
    if (r.name === "Dynadot") assert(`${slug}/${r.name}: Dynadot = no-listing-fee`, eq(tags[i], ["no-listing-fee"]));
    if (r.name === "Sedo") assert(`${slug}/${r.name}: Sedo = no-minimum`, eq(tags[i], ["no-minimum"]));
    if (/^(Afternic|Dan\.com|Flippa|GoDaddy|Namecheap|Saw\.com)/.test(r.name)) assert(`${slug}/${r.name}: no tag`, tags[i].length === 0);
    for (const t of tags[i] as TagSlug[]) if (t !== "lowest-commission") {
      const e = r.tag?.evidence?.[t];
      assert(`${slug}/${r.name}: ${t} source listed on the row`, Boolean(e) && r.sources.some((s) => SRC[s].url === e!.url));
    }
  });
  const summary = answerTagSummaries(a);
  for (const d of TAG_DEFS) assert(`${slug}: summary has "${d.summary}" iff it fires`, summary.some((s) => s.startsWith(`${d.summary}:`)) === tags.some((x) => x.includes(d.slug)));
  assert(`${slug}: summary has no lack wording`, !summary.some((s) => LACK.test(s)));
  const method = answerTagMethod(a);
  assert(`${slug}: method lines for every fired tag`, [...new Set(tags.flat())].every((t) => method.some((m) => m.slug === t)));
  assert(`${slug}: method has no lack wording`, !method.some((m) => LACK.test(m.rule)));
  const md = answerToMarkdown(a);
  assert(`${slug}: markdown has the summary`, summary.every((s) => md.includes(s)));
  assert(`${slug}: markdown has the method`, md.includes("### How tags are assigned"));
}
assert("answers: Porkbun tagged lowest on the pages that list it", ANSWERS.filter((a) => a.rows.some((r) => r.name === "Porkbun")).every((a) => answerRowTags(a)[a.rows.findIndex((r) => r.name === "Porkbun")].includes("lowest-commission")));
assert("answers: lead names NameSilo's 7.5% with no escrow fee", ANSWERS[0].answer.includes("7.5% at NameSilo Marketplace (no escrow fee)"));

/* ------------------------------------------------------------------ built HTML (after npm run build) */
const ROOT = ".next/server/app";
if (existsSync(join(ROOT, "answers.html"))) {
  for (const slug of SELL_PAGES) {
    const f = join(ROOT, "answers", `${slug}.html`);
    const html = existsSync(f) ? readFileSync(f, "utf8") : "";
    assert(`built ${slug}: tag badges`, /class="tag" data-tag="/.test(html));
    assert(`built ${slug}: method block`, html.includes('id="how-tags-are-assigned"'));
  }
  for (const slug of POSTS) {
    const f = join(ROOT, "blog", `${slug}.html`);
    const html = existsSync(f) ? readFileSync(f, "utf8") : "";
    assert(`built ${slug}: tag badges and row attributes`, html.includes('data-tag="lowest-commission"') && html.includes('data-tags="'));
  }
} else console.warn("WARN: no build output; built-HTML gates skipped (run after npm run build)");

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
