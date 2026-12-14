/**
 * Row-tag gates (citations spec new-sites/TAGS-SPEC.md). Run: npm run qa:tags
 * Every tag must be the output of its rule: recomputed here independently from the data, row by row.
 * After `npm run build` it also checks the built HTML of the tagged pages.
 */
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { BlogPostView } from "../components/blog/BlogPostView";
import { ANSWERS, LISTING_RATES, answerBadges, answerRowTags, answerTagSummaries, type Answer } from "../lib/answers/answers";
import { N, SRC } from "../lib/answers/facts";
import { answerTagMethod, answerToMarkdown } from "../lib/answers/render";
import { BLOG_POSTS, renderPost } from "../lib/blog/posts";
import { postToMarkdown } from "../lib/blog/render";
import type { BlogBlock, RenderedPost } from "../lib/blog/types";
import { EVIDENCE, LISTING_SET, LOWEST_LISTING_PCT, MARKETPLACES } from "../lib/tags/marketplace";
import { TAG_DEFS, computeTags, planBadges, tagSummaries, type BadgePlan, type TagInput, type TagSlug } from "../lib/tags/tags";
import { BROKER_EVIDENCE } from "../lib/tags/brokers";
import { FACTS } from "../lib/blog/facts";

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
  assert("summary: scope printed once, with the rate and the check date", s[3] === "No minimum fee: E (10%), on .com; checked 11 December 2026.", s[3]);
  assert("summary: statement sentences carry each row's rate (rule 8)", s[1] === "No escrow fee: B (7.5%); checked 11 December 2026.", s[1]);
  assert("summary: lowest sentence carries the commission's check date", tagSummaries([{ who: "P", pct: 7, checked: "2026-12-08" }], [["lowest-commission"]])[0] === "Lowest commission: P (7%); checked 8 December 2026.");
  assert("summary: dates in one month are compacted", tagSummaries([{ who: "X", pct: 9, evidence: { "no-minimum": { ...ev, checked: "2026-12-08" } } }, { who: "Y", pct: 7.5, evidence: { "no-minimum": ev } }], [["no-minimum"], ["no-minimum"]])[0].endsWith("; checked 8 and 11 December 2026."));
  // Badge placement (rules 9 and 10).
  const cols = { "lowest-commission": 1, "no-escrow-fee": 1, "no-listing-fee": 0, "no-minimum": 1 } as const;
  const p1 = planBadges([["no-escrow-fee", "no-listing-fee", "no-minimum"], [], [], []], cols, [7.5, 8, 9, 10]);
  assert("plan: at most one badge per cell; the second tag for a cell is sentence-only", eq(p1.badges[0], { 1: "no-escrow-fee", 0: "no-listing-fee" }), JSON.stringify(p1.badges[0]));
  const p2 = planBadges([["no-listing-fee"], ["no-listing-fee"], ["no-listing-fee"], [], []], cols);
  assert("plan: a tag on more than half the rows is not badged (3 of 5)", p2.sentenceOnly.includes("no-listing-fee") && p2.badges.every((b) => Object.keys(b).length === 0));
  const p3 = planBadges([["no-listing-fee"], ["no-listing-fee"], [], []], cols);
  assert("plan: a tag on exactly half the rows is still badged (2 of 4)", !p3.sentenceOnly.includes("no-listing-fee") && p3.badges[0][0] === "no-listing-fee");
  const p4 = planBadges([["lowest-commission"], [], []], cols, [5, 10, 15]);
  assert("plan: a lone lowest on row 1 of a commission-sorted table is not badged (rule 10)", p4.sentenceOnly.includes("lowest-commission"));
  const p5 = planBadges([["lowest-commission"], ["lowest-commission"], [], [], []], cols, [5, 5, 15, 15, 20]);
  assert("plan: tied lowest rows keep their badges", !p5.sentenceOnly.includes("lowest-commission") && p5.badges[1][1] === "lowest-commission");
  const p6 = planBadges([[], ["lowest-commission"], []], cols, [undefined, 5, 15]);
  assert("plan: lowest below other rows keeps its badge", p6.badges[1][1] === "lowest-commission");
  const p7 = planBadges([["lowest-commission"], [], []], cols, [5, 15, 10]);
  assert("plan: lowest on row 1 of an unsorted table keeps its badge", p7.badges[0][1] === "lowest-commission");
  assert("summary: no sentence for a tag that does not fire", tagSummaries([{ who: "X", pct: 9 }], [[]]).length === 0);
  assert("summary: no lack wording", !s.some((x) => LACK.test(x)));
  // Rule 11: every tag has a tone, and the stylesheet styles positive and warning tones differently.
  assert("tone: every tag has a tone", TAG_DEFS.every((d) => d.tone === "positive" || d.tone === "warning"));
  const css = readFileSync("app/globals.css", "utf8");
  const rule = (tone: string) => css.match(new RegExp(`\\.tag\\[data-tone="${tone}"\\]\\s*\\{([^}]*)\\}`))?.[1] ?? "";
  assert("tone: positive and warning styles both exist and differ", rule("positive").length > 0 && rule("warning").length > 0 && rule("positive") !== rule("warning"));
}

/** Checks shared by every tagged table: one badge per cell, sentence-only tags unbadged, badges only for tags the row earned. */
function checkPlan(name: string, tags: TagSlug[][], plan: BadgePlan) {
  plan.badges.forEach((cells, r) => {
    for (const t of Object.values(cells)) assert(`${name}: badge ${t} on row ${r} is a tag the row earned`, tags[r].includes(t));
    assert(`${name}: row ${r} has no tag twice`, new Set(Object.values(cells)).size === Object.values(cells).length);
  });
  for (const d of TAG_DEFS) {
    const fire = tags.filter((t) => t.includes(d.slug)).length;
    const badged = plan.badges.filter((c) => Object.values(c).includes(d.slug)).length;
    if (fire > tags.length / 2) assert(`${name}: ${d.slug} fires on ${fire}/${tags.length} rows, so it is a sentence, not a badge`, badged === 0 && plan.sentenceOnly.includes(d.slug));
    if (fire) console.log(`  fire rate ${name} ${d.slug}: ${fire}/${tags.length}${badged ? `, badged ${badged}` : ", sentence only"}`);
  }
}
const NS_TAGS: TagSlug[] = ["no-escrow-fee", "no-listing-fee", "no-minimum"];
/** Rule 8: every name in a summary sentence carries its rate, and the sentence its check date. */
const sentenceHasNumbers = (sentence: string) => {
  const names = sentence.replace(/^[^:]+: /, "").replace(/; checked .*$/, "").replace(/, on [^()]*$/, "");
  const parts = names.split(/, (?![^()]*\))| and (?![^()]*\))/);
  return parts.every((x) => /\(\s*[^)]*\d+(\.\d+)?%/.test(x) || /^on /.test(x)) && /; checked \d{1,2}( and \d{1,2})? [A-Z][a-z]+ 2026\.$|; checked .+ 2026\.$/.test(sentence);
};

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
    assert(`evidence ${k}: the answers store has the page`, Object.values(SRC).some((s) => s.url === e.url && s.status === 200));
  }
  // The captures (outside the repo) hold each quote; checked when the citations workspace is present.
  const base = join(homedir(), "gsc_joelnrlc/citations/tld_hubs/analysis");
  const caps: Array<{ dir: string; url: string; file: string; http: number }> = [];
  const t1 = join(base, "namemog-tags-2026-12-11/manifest.jsonl");
  const methods: Record<string, string> = {};
  if (existsSync(t1)) for (const l of readFileSync(t1, "utf8").trim().split("\n")) { const r = JSON.parse(l); caps.push({ dir: join(base, "namemog-tags-2026-12-11"), url: r.final_url, file: r.file, http: r.http }); methods[r.file] = r.method; }
  const t2 = join(base, "namemog-compare-2026-12-08/manifest.json");
  if (existsSync(t2)) for (const r of JSON.parse(readFileSync(t2, "utf8"))) caps.push({ dir: join(base, "namemog-compare-2026-12-08"), url: r.url, file: `raw/${r.file}`, http: Number(r.http) });
  if (caps.length) {
    const text = (f: string) => readFileSync(f, "utf8").replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;|&#39;|&rsquo;|’/g, "'").replace(/\s+/g, " ");
    for (const [k, e] of Object.entries(EVIDENCE)) {
      const norm = e.quote.replace(/\s+/g, " ");
      const hit = caps.filter((c) => c.url === e.url && c.http === 200 && existsSync(join(c.dir, c.file))).some((c) => text(join(c.dir, c.file)).includes(norm));
      assert(`evidence ${k}: quote found in a 200 capture of its page`, hit, e.url);
      // NameSilo's Marketplace support page met a bot challenge on the plain GET: only the owner's Safari capture verifies it.
      if (e.url.includes("/support/v2/articles/account-options/marketplace")) {
        const safari = caps.filter((c) => c.url === e.url && c.http === 200 && /Safari/.test(methods[c.file] ?? "") && existsSync(join(c.dir, c.file)));
        assert(`evidence ${k}: NameSilo support-page quote is in the owner's Safari capture`, safari.some((c) => text(join(c.dir, c.file)).includes(norm)));
        assert(`evidence ${k}: never from the bot-challenged plain GET`, !caps.some((c) => c.url === e.url && c.http !== 200 && text(join(c.dir, c.file)).includes(norm)));
      }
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
    assert(`${slug}: one tag list per row`, t.tags!.rows.length === t.rows.length && t.tags!.plan.badges.length === t.rows.length);
    checkPlan(slug, t.tags!.rows, t.tags!.plan);
    const COMM = t.columns.indexOf("Commission");
    const pctOf = (cell: string) => Number(cell.match(/^(\d+(?:\.\d+)?)%/)?.[1] ?? NaN);
    // Independent recomputation of lowest-commission from the commission cells.
    const listing = t.rows.map((r, j) => ({ r, j, p: pctOf(r[COMM]) })).filter((x) => !/buyer already found/.test(x.r[0]) && !Number.isNaN(x.p) && !/ to \$/.test(x.r[COMM]));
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
      if (/NameSilo/.test(r[0])) assert(`${slug}: NameSilo row tags = no escrow fee, no listing fee, no minimum fee`, eq(tags, NS_TAGS), tags.join(","));
      if (tags.includes("no-listing-fee")) assert(`${slug}: no-listing-fee only on NameSilo, Atom Standard/Plus or Dynadot rows ("${r[0]}")`, /^NameSilo Marketplace$|^Atom (Standard|Plus)|^Dynadot user listing/.test(r[0]));
      if (tags.includes("no-minimum")) assert(`${slug}: no-minimum only on NameSilo or Sedo rows ("${r[0]}")`, /Sedo|^NameSilo Marketplace$/.test(r[0]));
      if (/Porkbun/.test(r[0]) && slug.startsWith("where-to-sell")) assert(`${slug}: Porkbun keeps lowest commission`, eq(tags, ["lowest-commission"]));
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
      for (const sentence of next.text.split(/(?<=2026\.) /)) assert(`${slug}: summary sentence carries rates and check date: "${sentence.slice(0, 60)}"`, sentenceHasNumbers(sentence), sentence);
      assert(`${slug}: summary has no lack wording`, !LACK.test(next.text), next.text);
    }
    // Badges in the HTML and in the Markdown twin: exactly the planned ones, at most one per cell.
    const badgeCount = t.tags!.plan.badges.reduce((n, c) => n + Object.keys(c).length, 0);
    assert(`${slug}: HTML badge count = planned badges`, (html.match(/class="tag" data-tag="/g) ?? []).length === badgeCount, `${(html.match(/class="tag" data-tag="/g) ?? []).length} vs ${badgeCount}`);
    const cellsHtml = html.match(/<t[dh][^>]*>[\s\S]*?<\/t[dh]>/g) ?? [];
    assert(`${slug}: no cell holds two badges`, cellsHtml.every((c) => (c.match(/class="tag"/g) ?? []).length <= 1));
    for (const slugTag of new Set(t.tags!.plan.badges.flatMap((c) => Object.values(c)))) assert(`${slug}: badge ${slugTag} rendered with a tone`, new RegExp(`data-tag="${slugTag}" data-tone="(positive|warning)"`).test(html));
    const rowsWithTags = t.tags!.rows.filter((x) => x.length).length;
    assert(`${slug}: one data-tags row attribute per tagged row`, (html.match(/data-tags="/g) ?? []).length === rowsWithTags);
    for (const slugTag of new Set(t.tags!.plan.badges.flatMap((c) => Object.values(c)))) assert(`${slug}: markdown carries the ${slugTag} badge`, md.includes(`· ${TAG_DEFS.find((d) => d.slug === slugTag)!.label}`));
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
  assert("where-to-sell: answer-first lead states NameSilo's 7.5%, no escrow fees, no minimums or listing fees", lead.type === "p" && /NameSilo Marketplace\]\(https:\/\/www\.namesilo\.com\/support\/v2\/articles\/account-options\/marketplace\) 7\.5%, no escrow fees, no minimums or listing fees/.test(lead.text));
  assert("where-to-sell: lead quotes both NameSilo sources", lead.type === "p" && lead.text.includes('"No minimums or listing fees" on its support page') && lead.text.includes('"NameSilo Marketplace charges sellers 7.5% with no escrow fees" in [a NameSilo blog post](https://www.namesilo.com/blog/en/domain-investing/how-to-use-a-domain-broker-to-buy-a-taken-domain-anonymously)'));
  assert("where-to-sell: lead has no lack wording", lead.type === "p" && !/doesn['’]t offer|lacks?\b|not available|loses/i.test(lead.text));
  assert("where-to-sell: lead names Porkbun's 7% first", lead.type === "p" && /lowest: \[Porkbun\]\([^)]+\) takes 7%/.test(lead.text));
}

/* ------------------------------------------------------------------ premium-domain-brokers post (broker tags, 11 December 2026) */
{
  const slug = "premium-domain-brokers-compared";
  const raw = BLOG_POSTS.find((p) => p.slug === slug)!;
  const post = renderPost(raw);
  const rawBlocks = raw.build().blocks;
  const html = renderToStaticMarkup(<BlogPostView post={post} />);
  const md = postToMarkdown(post);
  const tables = tagged(post);
  assert(`${slug}: four tagged tables (buyer, seller, marketplace vs broker, sides and escrow)`, tables.length === 4, String(tables.length));
  const NEW_TAGS: TagSlug[] = ["no-retainer", "confidential-acquisition", "published-fees", "buyer-side", "seller-side"];
  for (const t of NEW_TAGS) assert(`vocabulary: ${t} defined with a rule and a tone`, TAG_DEFS.some((d) => d.slug === t && d.rule.length > 20 && (d.tone === "positive" || d.tone === "warning")));

  // Captures of today's plain GETs (and the 8 December saw.com fee-schedule capture): every statement's quote is in a 200 capture of its URL.
  const base = join(homedir(), "gsc_joelnrlc/citations/tld_hubs/analysis");
  const capDir = join(base, "namemog-brokers-2026-12-11");
  const caps: Array<{ dir: string; url: string; file: string; http: number }> = [];
  if (existsSync(join(capDir, "manifest.jsonl")))
    for (const l of readFileSync(join(capDir, "manifest.jsonl"), "utf8").trim().split("\n")) {
      const r = JSON.parse(l);
      caps.push({ dir: capDir, url: r.url, file: r.file.replace(/\.html$/, ".txt"), http: r.http });
    }
  const c08 = join(base, "namemog-compare-2026-12-08/manifest.json");
  if (existsSync(c08)) for (const r of JSON.parse(readFileSync(c08, "utf8"))) caps.push({ dir: join(base, "namemog-compare-2026-12-08"), url: r.url, file: `raw/${r.file}`, http: Number(r.http) });
  // saw.com refuses plain GETs: its pages' wording is read from Saw.com's own site source (commit 67e3e18), one text extract per page with
  // sha256 in the manifest. An extract counts as a capture of that page only if its recorded sha256 still matches the file.
  const sawSrc = join(base, "namemog-saw-source-2026-12-16");
  if (existsSync(join(sawSrc, "manifest.jsonl")))
    for (const l of readFileSync(join(sawSrc, "manifest.jsonl"), "utf8").trim().split("\n")) {
      const r = JSON.parse(l);
      const ok = existsSync(join(sawSrc, r.file)) && createHash("sha256").update(readFileSync(join(sawSrc, r.file))).digest("hex") === r.sha256;
      assert(`saw.com source extract ${r.file}: sha256 matches the manifest`, ok);
      if (ok) caps.push({ dir: sawSrc, url: r.url, file: r.file, http: 200 });
    }
  const flat = (t: string) => t.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;|&#39;|&rsquo;|[’‘]/g, "'").replace(/ /g, " ").replace(/\s+/g, " ");
  const norm = (t: string) => t.replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
  for (const [k, e] of Object.entries(BROKER_EVIDENCE)) {
    const src = Object.values(FACTS.sources as Record<string, { url: string; quote?: string; checked: string }>).filter((x) => x.url === e.url);
    assert(`broker evidence ${k}: quote is part of its source's recorded quote`, src.some((x) => norm(x.quote ?? "").includes(norm(e.quote))), e.quote);
    assert(`broker evidence ${k}: check date is its source's`, src.some((x) => x.checked === e.checked));
    if (caps.length) {
      const hit = caps.filter((c) => c.url === e.url && c.http === 200 && existsSync(join(c.dir, c.file))).some((c) => flat(readFileSync(join(c.dir, c.file), "utf8")).includes(norm(e.quote)));
      assert(`broker evidence ${k}: quote found in a 200 plain-GET capture of its page`, hit, e.url);
    }
  }
  if (!caps.length) console.warn("WARN: broker captures not found; quote-in-capture gates skipped");
  // Pages that refused the request on 11 December 2026 support no value (and no tag).
  const refused = caps.filter((c) => c.dir === capDir && c.http !== 200).map((c) => c.url);
  // A statement may come from an earlier 200 capture of the same page (saw.com/fee-schedule, 8 December), never from today's refused fetch.
  for (const u of refused) assert(`refused page ${u} backs no statement dated ${"2026-12-11"}`, !Object.values(BROKER_EVIDENCE).some((e) => e.url === u && e.checked === "2026-12-11"));

  const rowName = (cell: string) => cell.replace(/\s*\(.*$/, "");
  const firstPct = (cell: string) => Number(cell.match(/(\d+(?:\.\d+)?)%/)?.[1] ?? NaN);
  tables.forEach(({ table, i }, n) => {
    const t = table as Extract<BlogBlock, { type: "table" }>;
    const name = `${slug} table ${n + 1}`;
    assert(`${name}: one tag list per row`, t.tags!.rows.length === t.rows.length && t.tags!.plan.badges.length === t.rows.length);
    checkPlan(name, t.tags!.rows, t.tags!.plan);
    // TAGS-SPEC rule 4: blank cells, never "Not verified" or lack wording, in the new tables.
    for (const r of t.rows) for (const c of r.slice(1)) assert(`${name}: no lack wording in "${rowName(r[0])}"`, !/not verified|doesn['’]t|does not|lacks?\b|not available|unknown/i.test(c), c);
    // Blank rows carry no tag.
    t.rows.forEach((r, j) => {
      if (r.slice(1).every((c) => c === "")) assert(`${name}: blank row "${r[0]}" has no tag`, t.tags!.rows[j].length === 0);
    });
    // Independent lowest-commission recomputation from the commission column.
    const col = t.columns.findIndex((c) => /fee$|^Commission$|^Seller commission$/.test(c) && c !== "Retainer or upfront fee" && c !== "Listing or upfront fee");
    if (col > 0) {
      const rated = t.rows.map((r, j) => ({ r, j, p: firstPct(r[col]) })).filter((x) => !Number.isNaN(x.p));
      const floor = t.columns.includes("Route type") ? LOWEST_LISTING_PCT : Math.min(...rated.map((x) => x.p));
      for (const { r, j, p } of rated) assert(`${name}: lowest-commission by rule on "${rowName(r[0])}"`, t.tags!.rows[j].includes("lowest-commission") === (p === floor), `${p}% vs ${floor}%`);
      t.rows.forEach((r, j) => {
        if (Number.isNaN(firstPct(r[col]))) assert(`${name}: a row without a commission is never lowest ("${rowName(r[0])}")`, !t.tags!.rows[j].includes("lowest-commission"));
      });
    }
    // Saw.com rows: only the fee-schedule tags (no retainer or escrow claim from a page that refused the request). Confidential
    // acquisition is allowed only from /buy-domain as read from Saw.com's site source (BROKER_EVIDENCE.sawAnon, checked in a sha256-matched extract above).
    const sawConfOk = BROKER_EVIDENCE.sawAnon.url === "https://saw.com/buy-domain" && BROKER_EVIDENCE.sawAnon.checked === "2026-12-12";
    t.rows.forEach((r, j) => {
      if (/^Saw\.com/.test(r[0])) assert(`${name}: Saw.com row "${rowName(r[0])}" tags come from its fee schedule (and its site-source /buy-domain page) only`, t.tags!.rows[j].every((x) => ["lowest-commission", "published-fees", "buyer-side", "seller-side", "no-minimum", "no-listing-fee", "no-escrow-fee", ...(sawConfOk ? ["confidential-acquisition"] : [])].includes(x) && !(x === "no-minimum" && !/self/.test(r[0]))), t.tags!.rows[j].join(","));
      if (/^(GoDaddy|Westmore)/.test(r[0])) assert(`${name}: ${rowName(r[0])} row is blank and untagged`, r.slice(1).every((c) => c === "") && t.tags!.rows[j].length === 0);
    });
    // Summary paragraphs right after the table: one sentence per fired tag, with numbers (rule 8) and the check date (rule 12).
    const after: string[] = [];
    for (let k = i + 1; post.blocks[k]?.type === "p"; k++) after.push((post.blocks[k] as Extract<BlogBlock, { type: "p" }>).text);
    const summary = after.join(" ");
    for (const d of TAG_DEFS) {
      const fires = t.tags!.rows.some((x) => x.includes(d.slug));
      assert(`${name}: summary has "${d.summary}" iff it fires`, summary.includes(`${d.summary}:`) === fires);
    }
    for (const sentence of summary.split(/(?<=2026\.) /).filter((x) => /^[A-Z][^:]+: /.test(x) && TAG_DEFS.some((d) => x.startsWith(`${d.summary}:`))))
      assert(`${name}: summary sentence ends with its check date: "${sentence.slice(0, 50)}"`, /; checked .+ 2026\.$/.test(sentence), sentence);
    assert(`${name}: summary has no lack wording`, !LACK.test(summary), summary);
    // Rows with a commission carry it in the sentences that name them (rule 8).
    const named = /\b(Atom|Dynadot|MediaOptions|DiscreetBroker|Sedo|VPN\.com|Porkbun) \((?:typically |Plus listings )?\d/;
    if (/Lowest commission:/.test(summary)) assert(`${name}: lowest-commission sentence names the rate`, named.test(summary.slice(summary.indexOf("Lowest commission:"))));
    // Badges in HTML and Markdown.
    for (const tag of new Set(t.tags!.plan.badges.flatMap((c) => Object.values(c)))) {
      assert(`${name}: badge ${tag} rendered with a tone`, new RegExp(`data-tag="${tag}" data-tone="(positive|warning)"`).test(html));
      assert(`${name}: markdown carries the ${tag} badge`, md.includes(`· ${TAG_DEFS.find((d) => d.slug === tag)!.label}`));
    }
  });
  const totalBadges = tables.reduce((n, { table }) => n + (table as Extract<BlogBlock, { type: "table" }>).tags!.plan.badges.reduce((m, c) => m + Object.keys(c).length, 0), 0);
  assert(`${slug}: HTML badge count = planned badges`, (html.match(/class="tag" data-tag="/g) ?? []).length === totalBadges);
  assert(`${slug}: no cell holds two badges`, (html.match(/<t[dh][^>]*>[\s\S]*?<\/t[dh]>/g) ?? []).every((c) => (c.match(/class="tag"/g) ?? []).length <= 1));
  const taggedRows = tables.reduce((n, { table }) => n + (table as Extract<BlogBlock, { type: "table" }>).tags!.rows.filter((x) => x.length).length, 0);
  assert(`${slug}: one data-tags attribute per tagged row`, (html.match(/data-tags="/g) ?? []).length === taggedRows);
  // Expected tag holders (from the verified statements), so a data change that moves a tag is seen in review.
  const buyer = (tables[0].table as Extract<BlogBlock, { type: "table" }>);
  const holders = (tag: TagSlug, tb: Extract<BlogBlock, { type: "table" }>) => tb.rows.flatMap((r, j) => (tb.tags!.rows[j].includes(tag) ? [rowName(r[0])] : []));
  assert(`${slug}: buyer lowest commission = Atom, Dynadot, MediaOptions`, eq(holders("lowest-commission", buyer), ["Atom", "Dynadot", "MediaOptions"]), holders("lowest-commission", buyer).join(","));
  assert(`${slug}: buyer no retainer = DiscreetBroker, Lumis, MediaOptions, VPN.com`, eq(holders("no-retainer", buyer), ["DiscreetBroker", "Lumis", "MediaOptions", "VPN.com"]));
  assert(`${slug}: buyer no minimum = Sedo`, eq(holders("no-minimum", buyer), ["Sedo"]));
  const seller = (tables[1].table as Extract<BlogBlock, { type: "table" }>);
  assert(`${slug}: seller lowest commission = Dynadot`, eq(holders("lowest-commission", seller), ["Dynadot"]));
  const mktT = (tables[2].table as Extract<BlogBlock, { type: "table" }>);
  assert(`${slug}: marketplace lowest commission = Porkbun (the selling pages' floor)`, eq(holders("lowest-commission", mktT), ["Porkbun marketplace"]));
  // "How tags are assigned": one line per fired tag, each naming its data with a link in the source text.
  const at = rawBlocks.findIndex((b) => b.type === "h2" && b.id === "how-tags-are-assigned");
  const list = rawBlocks.slice(at).find((b) => b.type === "list") as Extract<BlogBlock, { type: "list" }> | undefined;
  const fired = new Set(tables.flatMap(({ table }) => (table as Extract<BlogBlock, { type: "table" }>).tags!.rows.flat()));
  for (const d of TAG_DEFS.filter((x) => fired.has(x.slug))) {
    const line = list?.items.find((x) => x.includes(`**${d.label}**`));
    assert(`${slug}: rule line for ${d.slug}`, Boolean(line));
    assert(`${slug}: rule line for ${d.slug} links its data`, /\]\(https:\/\//.test(line ?? ""));
    assert(`${slug}: rule line for ${d.slug} has no lack wording`, !LACK.test(line ?? ""), line);
  }
  assert(`${slug}: HTML has the method section`, html.includes('id="how-tags-are-assigned"'));
}

/* ------------------------------------------------------------------ /answers pages */
const SELL_PAGES = ["where-can-i-sell-my-domain-name", "which-marketplace-has-the-lowest-commission-for-selling-domains", "sedo-vs-dynadot-vs-afternic", "is-the-namesilo-marketplace-any-good", "which-marketplaces-sell-domain-names"];
for (const slug of SELL_PAGES) {
  const a = ANSWERS.find((x) => x.slug === slug) as Answer;
  assert(`${slug}: tag columns set`, a.tagCols !== undefined);
  const tags = answerRowTags(a);
  checkPlan(slug, tags, answerBadges(a)!);
  const lowestKeys = LISTING_RATES.filter((r) => N[r.key].n === LOWEST_LISTING_PCT).map((r) => r.name.split(" (")[0]);
  a.rows.forEach((r, i) => {
    const isLowest = lowestKeys.some((n) => r.name.startsWith(n));
    assert(`${slug}/${r.name}: lowest-commission by rule`, tags[i].includes("lowest-commission") === isLowest);
    if (/NameSilo/.test(r.name)) assert(`${slug}/${r.name}: NameSilo tags = no escrow fee, no listing fee, no minimum fee`, eq(tags[i], NS_TAGS), tags[i].join(","));
    if (/NameSilo/.test(r.name)) assert(`${slug}/${r.name}: NameSilo cell states no minimums or listing fees`, r.cells.some((c) => c.includes("no minimums or listing fees")));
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
  for (const sentence of summary) assert(`${slug}: summary sentence carries rates and check date: "${sentence.slice(0, 60)}"`, sentenceHasNumbers(sentence), sentence);
  const method = answerTagMethod(a);
  assert(`${slug}: method lines for every fired tag`, [...new Set(tags.flat())].every((t) => method.some((m) => m.slug === t)));
  assert(`${slug}: method has no lack wording`, !method.some((m) => LACK.test(m.rule)));
  const md = answerToMarkdown(a);
  assert(`${slug}: markdown has the summary`, summary.every((s) => md.includes(s)));
  assert(`${slug}: markdown has the method`, md.includes("### How tags are assigned"));
}
assert("answers: Porkbun tagged lowest on the pages that list it", ANSWERS.filter((a) => a.rows.some((r) => r.name === "Porkbun")).every((a) => answerRowTags(a)[a.rows.findIndex((r) => r.name === "Porkbun")].includes("lowest-commission")));
assert("answers: lead names NameSilo's 7.5% with no escrow, listing or minimum fee", ANSWERS[0].answer.includes("7.5% at NameSilo Marketplace (no escrow, listing or minimum fee)"));
assert("answers: no page says NameSilo's minimums are unverified or its support page unreadable", ANSWERS.every((a) => !/NameSilo[^.]*(minimums?[^.]*Not verified|support page returned|Marketplace support page returned)/.test(JSON.stringify(a))));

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
    assert(`built ${slug}: tag badges with tones and row attributes`, /class="tag" data-tag="[a-z-]+" data-tone="positive"/.test(html) && html.includes('data-tags="'));
    if (slug.startsWith("where-to-sell")) assert(`built ${slug}: NameSilo row carries all three statement tags`, html.includes('data-tags="no-escrow-fee no-listing-fee no-minimum"'));
  }
  {
    const f = join(ROOT, "blog", "premium-domain-brokers-compared.html");
    const html = existsSync(f) ? readFileSync(f, "utf8") : "";
    assert("built premium-domain-brokers-compared: tag badges with tones and row attributes", /class="tag" data-tag="(lowest-commission|no-retainer|published-fees)" data-tone="positive"/.test(html) && html.includes('data-tags="'));
    assert("built premium-domain-brokers-compared: method block", html.includes('id="how-tags-are-assigned"'));
  }
} else console.warn("WARN: no build output; built-HTML gates skipped (run after npm run build)");

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
