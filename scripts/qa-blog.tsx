/**
 * Blog QA gates (BLOG-HARNESS.md Layer 4 + the owner's decision layout of 3 December 2026).
 * Run: npm run qa:blog
 */
import { renderToStaticMarkup } from "react-dom/server";
import facts from "../data/blog-facts.json";
import { BlogPostView } from "../components/blog/BlogPostView";
import { conciergeFee, escrowFee, maxPriceUnder, minimumFeeCeiling } from "../lib/blog/escrow";
import { WEEKDAYS, ackLatestDay, answerLatestDay } from "../lib/blog/disclosure";
import { atomPremiumPct, commission, escrowMinBreakEven, escrowNetSellerPays, netPayout, priceToMatch, sawMarketplaceComputed, sellRates } from "../lib/blog/sell";
import { BLOG_POSTS, getPost, listPosts, renderPost } from "../lib/blog/posts";
import { adsensePublisherShare, premiumComputed } from "../lib/blog/premium";
import { flippingComputed } from "../lib/blog/flipping";
import priceSnapshot from "../data/namesilo-prices.json";
import { buyingComputed } from "../lib/blog/buying";
import { brokersComputed } from "../lib/blog/brokers";
import { premiumBrokersComputed } from "../lib/blog/premium-brokers";
import { datasetCsv, valuationComputed } from "../lib/blog/valuation";
import { premiumWhyComputed } from "../lib/blog/premium-why";
import { SOURCES_HEADING, inlineLinks, linkedUrls, plainText, postJsonLd, postToMarkdown } from "../lib/blog/render";
import { isOwnerHomepage, isOwnerUrl, source } from "../lib/blog/facts";
import type { BlogBlock, RenderedPost } from "../lib/blog/types";
import { buildLlmsTxt } from "../lib/llms";
import { PAGE_TOPICS, POST_TOPICS, RELATED_MAX, RELATED_MIN, relatedArticles, sharesRealTopic } from "../lib/blog/related";
import { RelatedArticles } from "../components/blog/RelatedArticles";
import { ANSWER_POSTS, PAGE_ANSWERS, answersForPage, postsForAnswer } from "../lib/answers/cross-links";
import { ANSWERS, PRUNED_ANSWERS, getAnswer, isPrunedAnswer } from "../lib/answers/answers";
import { SiteFooter } from "../components/layout/SiteFooter";
import { GUIDES } from "../lib/guides/guides";
import sitemap from "../app/sitemap";
import { readFileSync } from "node:fs";
import { META_DESCRIPTION_RANGE, TITLE_MAX, fullSearchTitle } from "../lib/site";

let passed = 0;
let failed = 0;
function assert(name: string, condition: boolean, detail?: string) {
  if (condition) passed += 1;
  else {
    console.error(`FAIL: ${name}${detail ? ` — ${detail}` : ""}`);
    failed += 1;
  }
}

const posts: RenderedPost[] = BLOG_POSTS.map(renderPost);
const words = (v: string) => v.split(/\s+/).filter(Boolean);
const sentences = (v: string) =>
  plainText(v)
    .replace(/\b(e\.g|i\.e|vs|Escrow\.com|PrivacyGuardian\.org|saw\.com|catch\.club|Saw\.com|Sedo\.com)\b\.?/gi, "X")
    .replace(/\.(com|net|io|co|org)\b/g, "X")
    .replace(/\d\.\d/g, "0")
    .split(/[.!?](?:\s|$)/)
    .filter((part) => part.trim().length > 1);
const blockText = (block: BlogBlock): string[] => {
  switch (block.type) {
    case "p":
    case "h2":
      return [plainText(block.text)];
    case "list":
      return block.items.map(plainText);
    case "table":
      return [plainText(block.caption), ...block.columns, ...block.rows.flat().map(plainText)];
    case "faq":
      return block.items.flatMap((item) => [item.question, plainText(item.answer)]);
  }
};
const prose = (post: RenderedPost) => [post.title, post.description, ...post.blocks.flatMap(blockText)].join("\n");
const h2s = (post: RenderedPost) => post.blocks.filter((b): b is Extract<BlogBlock, { type: "h2" }> => b.type === "h2");
const after = (post: RenderedPost, id: string) => {
  const at = post.blocks.findIndex((b) => b.type === "h2" && b.id === id);
  const next = post.blocks.findIndex((b, i) => i > at && b.type === "h2");
  return at === -1 ? [] : post.blocks.slice(at + 1, next === -1 ? undefined : next);
};

/* ------------------------------------------------ Layer 0: evidence pack */
for (const post of BLOG_POSTS) {
  assert(`${post.slug}: archetype`, Boolean(post.archetype));
  assert(`${post.slug}: trigger`, post.evidence.trigger.length > 40);
  assert(`${post.slug}: >=2 rejected alternatives`, post.evidence.rejectedAlternatives.length >= 2);
  assert(`${post.slug}: artifacts`, post.evidence.artifacts.length >= 1);
  for (const n of post.evidence.numbers) assert(`${post.slug}: evidence ${n.label}`, n.source.length > 10 && /^\d{4}-\d{2}-\d{2}$/.test(n.date));
}

/* ------------------------------------------------ decision layout */
const ORDER = ["answer-by-situation", "what-you-need-to-decide", "walkthrough", "what-would-change-this-answer", "questions"];
for (const post of posts) {
  const lead = post.blocks[0];
  assert(`${post.slug}: lead paragraph first`, lead?.type === "p");
  if (lead?.type === "p") {
    const n = sentences(lead.text).length;
    assert(`${post.slug}: lead is 2-3 sentences`, n >= 2 && n <= 3, `${n}`);
    assert(`${post.slug}: lead has numbers`, /\d/.test(lead.text));
  }
  const ids = h2s(post).map((h) => h.id);
  const positions = ORDER.map((id) => ids.indexOf(id));
  assert(`${post.slug}: required sections in order`, positions.every((p) => p >= 0) && positions.every((p, i) => i === 0 || p > positions[i - 1]), ids.join(","));
  assert(`${post.slug}: FAQ is the last section`, ids.at(-1) === "questions");

  const table = after(post, "answer-by-situation").find((b) => b.type === "table");
  // Before owner links become plain text: every "Why (sourced)" cell names a source (a live link, or an owner page in plain text).
  const raw = BLOG_POSTS.find((p) => p.slug === post.slug)!.build().blocks;
  const rawAt = raw.findIndex((b) => b.type === "h2" && b.id === "answer-by-situation");
  const rawTable = raw.slice(rawAt + 1).find((b) => b.type === "table");
  assert(`${post.slug}: situation table columns`, table?.type === "table" && table.columns.join("|") === "Your situation|What to do|Why (sourced)|Check first");
  if (table?.type === "table")
    for (const row of table.rows) {
      assert(`${post.slug}: situation row names a cost: ${row[0]}`, /Cost|\$|\d%/.test(row[1]), row[1]);
    }
  if (rawTable?.type === "table")
    for (const row of rawTable.rows) assert(`${post.slug}: situation row is sourced: ${row[0]}`, /\]\(https?:\/\//.test(row[2]), row[2]);
  assert(`${post.slug}: inputs list`, after(post, "what-you-need-to-decide").some((b) => b.type === "list"));
  const steps = after(post, "walkthrough").find((b) => b.type === "list");
  assert(`${post.slug}: ordered walkthrough`, steps?.type === "list" && Boolean(steps.ordered) && steps.items.length >= 4);
  if (steps?.type === "list") for (const item of steps.items) assert(`${post.slug}: step has cost or time in its lead`, /^\*\*[^*]*\(.+\)\.?\*\*/.test(item), item.slice(0, 80));
  // A computed threshold or cost comparison table sits between the walkthrough and "what would change".
  const between = post.blocks.slice(post.blocks.findIndex((b) => b.type === "h2" && b.id === "walkthrough") + 2, post.blocks.findIndex((b) => b.type === "h2" && b.id === "what-would-change-this-answer"));
  assert(`${post.slug}: threshold or cost table`, between.some((b) => b.type === "table"));
  const faq = post.blocks.find((b) => b.type === "faq");
  assert(`${post.slug}: 3-5 FAQ items`, faq?.type === "faq" && faq.items.length >= 3 && faq.items.length <= 5);
}

/* ------------------------------------------------ gates 1, 3, 4 and house mechanics */
const banned =
  /seamless|robust|cutting-edge|game-changer|best-in-class|unparalleled|holistic|synergy|supercharge|empower|unlock the power|leverage|utilize|thrilled to announce|excited to share|in today's fast-paced|let's dive in|delve|industry-leading|\bbest\b|#1\b|top pick|editor['’]s choice|\bwinner\b|★|\b\d(\.\d)?\s?\/\s?5\b|star rating|\brating\b/i;
const HUB_HOST = /(^|\.)(namemog\.com|tldeezy\.com|urlsnatcher\.com|snatch\.auction|tld\.reviews)$/i;
const hubMeta = /namemog|tldeezy|urlsnatcher|snatch\.auction|brandoph|namesnatcher|tld\.reviews|chatgpt|perplexity|\bLLMs?\b|(?<!\.)\bAI\b(?!\.[a-z])|citation|retriev|indexnow|\bGEO\b|\bAEO\b|answer engine|monitor/i;
const emoji = /\p{Extended_Pictographic}/u;
const PROPER = /^(ICANN|NameSilo|Escrow|Escrow\.com|WIPO|UDRP|RDAP|Sedo|Dynadot|DropCatch|Domain|Concierge|Defender|Marketplace|Transfer|Policy|Rules|Reverse|Name|Hijacking|Lookup|I|II|ERRP|Saw|WHOIS|RDRS|Afternic|Sedo|SedoMLS|Atom|Dan|Dan.com|Dynadot|Radix|Identity|Digital|Google|Registry|AdSense|Sedo|Bodis)$/;
for (const post of posts) {
  const text = prose(post);
  const hook = words(blockText(post.blocks[0]).join(" ")).slice(0, 80).join(" ");
  assert(`${post.slug}: gate 1 hook has a number`, /\d/.test(hook));
  assert(`${post.slug}: gate 1 no throat-clearing`, !/in today's|landscape|ever-changing|more than ever/i.test(hook));
  assert(`${post.slug}: gate 3 banned lexicon`, !banned.test(text), text.match(banned)?.[0]);
  assert(`${post.slug}: gate 3 hub-meta`, !hubMeta.test(text), text.match(hubMeta)?.[0]);
  assert(`${post.slug}: gate 3 emoji`, !emoji.test(text));
  assert(`${post.slug}: no unfilled template placeholder`, !text.includes("${"), text.slice(Math.max(0, text.indexOf("${") - 40), text.indexOf("${") + 40));
  assert(`${post.slug}: gate 3 participial spin`, !/,\s*(ensuring|enabling|allowing|empowering|streamlining|fostering)\b/i.test(text));
  for (const heading of [post.title, ...h2s(post).map((h) => h.text)]) {
    const caps = words(heading).slice(1).filter((w) => /^[A-Z][a-z]/.test(w) && !PROPER.test(w.replace(/[^\w.]/g, "")));
    assert(`gate 3 sentence case: ${heading}`, caps.length === 0, caps.join(" "));
  }
  assert(`${post.slug}: gate 4 >=5 descriptive H2s`, h2s(post).length >= 5);
  assert(`${post.slug}: gate 4 unique anchors`, new Set(h2s(post).map((h) => h.id)).size === h2s(post).length);
  for (const block of post.blocks) {
    if (block.type === "table") {
      assert(`${post.slug}: table caption`, block.caption.length > 10);
      for (const row of block.rows) assert(`${post.slug}: row width`, row.length === block.columns.length);
    }
    if (block.type === "p") assert(`${post.slug}: paragraph 1-4 sentences`, sentences(block.text).length <= 4, block.text.slice(0, 80));
    if (block.type === "faq")
      for (const item of block.items) {
        const n = words(plainText(item.answer)).length;
        assert(`${post.slug}: FAQ 25-65 words: ${item.question}`, n >= 25 && n <= 65, `${n}`);
      }
  }
}

/* ------------------------------------------------ gate 5: number parity with data/blog-facts.json */
const allowed = new Set<number>();
const addNumbers = (value: unknown) => {
  if (typeof value === "number") allowed.add(value);
  else if (typeof value === "string") for (const m of value.replace(/,(?=\d{3})/g, "").matchAll(/\d+(?:\.\d+)?/g)) allowed.add(Number(m[0]));
  else if (Array.isArray(value)) value.forEach(addNumbers);
  else if (value && typeof value === "object") Object.entries(value).forEach(([k, v]) => (k === "url" ? null : addNumbers(v)));
};
addNumbers(facts);
const dates = new Set<string>(Object.values(facts.sources).map((s) => s.checked));
for (const v of JSON.stringify(facts).matchAll(/\d{4}-\d{2}-\d{2}/g)) dates.add(v[0]);
// Values computed from the facts (recomputed here, not read from the posts).
const examplePrices = BLOG_POSTS.flatMap((p) => p.evidence.numbers.map((n) => Number(n.value.replace(/[$,]/g, "")))).filter((n) => !Number.isNaN(n));
for (const price of examplePrices) {
  allowed.add(price);
  const fee = escrowFee(price);
  [fee, conciergeFee(price), fee / 2, Number(((fee / price) * 100).toFixed(2))].forEach((n) => allowed.add(Math.round(n * 100) / 100));
}
for (const tier of facts.escrow.tiers.slice(0, 2)) allowed.add(minimumFeeCeiling(tier));
for (const tier of facts.escrow.tiers) allowed.add(Math.round((tier.upTo + 0.01) * 100) / 100); // first price of the next tier
for (const budget of [facts.udrp.wipoSingle1to5.value, facts.udrp.wipoThree1to5.value, facts.udrp.wipoExpedited.value]) {
  const p = maxPriceUnder(budget);
  [p, escrowFee(p)].forEach((n) => allowed.add(n));
}
allowed.add(45 + facts.icann.redemptionDays.value + facts.icann.pendingDeleteDays.value); // longest release, from autoRenewGraceDays "1 to 45"
allowed.add(facts.udrp.responseDays.value + facts.udrp.panelAppointDays.value + facts.udrp.decisionDays.value);
allowed.add(facts.udrp.responseDays.value + facts.udrp.responseDays.extensionDays + facts.udrp.panelAppointDays.value + facts.udrp.decisionDays.value);
allowed.add(100); // "100%" of the escrow fee (escrowWhoPays: buyer pays 100%)
allowed.add(50); // "50/50" split (escrowWhoPays)

// Selling post: commissions, net payouts and break-even prices, recomputed from the facts.
const sellPrices = [...facts.sell.saleSizes.value, facts.sell.atomRetailMinimum.value];
for (const price of sellPrices) {
  allowed.add(escrowNetSellerPays(price));
  allowed.add(atomPremiumPct(price));
  for (const rate of sellRates()) {
    [commission(price, rate), netPayout(price, rate), priceToMatch(price, facts.sell.namesiloCommissionPct.value, rate)].forEach((n) => allowed.add(n));
  }
}
for (const rate of sellRates()) allowed.add(escrowMinBreakEven(rate));
sawMarketplaceComputed().forEach((n) => allowed.add(n));
allowed.add(Math.round((facts.escrow.tiers[0].minFee / facts.sell.saleSizes.value[0]) * 10000) / 100); // escrow minimum as % of the small sale
// Disclosure post: deadline days by weekday of receipt.
for (const day of WEEKDAYS) [ackLatestDay(day), answerLatestDay(day)].forEach((n) => allowed.add(n));

// Premium post: 10-year costs and break-even prices; parking post: AdSense share per illustrative spend.
premiumComputed().forEach((n) => allowed.add(n));
for (const pctShare of [facts.parking.adsenseContentSharePct.value, facts.parking.adsenseContentSharePct.googleAdsBuyersPct])
  allowed.add(adsensePublisherShare(facts.parking.exampleAdSpend.value, pctShare));
// Standard renewals in the premium post must equal the repo's NameSilo price snapshot.
for (const [tld, value] of Object.entries(facts.premium.nsRenew).filter(([k]) => k !== "note" && k !== "source"))
  assert(`premium renewal .${tld} = data/namesilo-prices.json`, (priceSnapshot.prices as Record<string, { renew: string }>)[tld]?.renew === (value as number).toFixed(2));
for (const [tld, value] of Object.entries(facts.premium.nsRegister).filter(([k]) => k !== "source"))
  assert(`premium registration .${tld} = data/namesilo-prices.json`, (priceSnapshot.prices as Record<string, { register: string }>)[tld]?.register === (value as number).toFixed(2));
// Flipping post: break-even rates recomputed from the facts; its NameSilo renewals must equal the price snapshot.
flippingComputed().forEach((n) => allowed.add(n));
for (const [tld, value] of Object.entries(facts.flipping.nsRenew).filter(([k]) => k !== "note" && k !== "source"))
  assert(`flipping renewal .${tld} = data/namesilo-prices.json`, (priceSnapshot.prices as Record<string, { renew: string }>)[tld]?.renew === (value as number).toFixed(2));
assert("flipping .com floor = registry fee + ICANN fee", Math.round((facts.flipping.comRegistryFee.value + facts.flipping.icannTransactionFee.value) * 100) / 100 === facts.flipping.comCostFloor.value);
// Buying post: route totals, plan installments and the holding-vs-broker threshold, recomputed from the facts.
buyingComputed().forEach((n) => allowed.add(n));
// Broker post: totals at each example price, minimum ceilings and the prices where the cheaper broker changes.
brokersComputed().forEach((n) => allowed.add(n));
// Premium-brokers post: buyer and seller costs at each example price, recomputed from the facts.
premiumBrokersComputed().forEach((n) => allowed.add(n));
// Valuation post: commission nets, appraisal-fee shares and ratios, recomputed from the facts.
valuationComputed().forEach((n) => allowed.add(n));
// Why-premium post: feature medians as multiples of the .com median, Radix counts.
premiumWhyComputed().forEach((n) => allowed.add(n));
assert("snapshot date = nsPriceSnapshot source date", priceSnapshot.checked === facts.sources.nsPriceSnapshot.checked);

const MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December";
for (const post of posts) {
  let text = prose(post);
  for (const m of text.matchAll(new RegExp(`\\b(\\d{1,2}) (${MONTHS}) (\\d{4})\\b`, "g"))) {
    const iso = new Date(`${m[2]} ${m[1]}, ${m[3]} UTC`).toISOString().slice(0, 10);
    assert(`${post.slug}: date ${m[0]} is a source or fact date`, dates.has(iso) || iso === post.datePublished);
  }
  text = text.replace(new RegExp(`\\b\\d{1,2} (${MONTHS}) \\d{4}\\b`, "g"), "");
  for (const m of text.matchAll(/(?<![\w.])(\d[\d,]*(?:\.\d+)?)(?![\d])/g)) {
    const n = Number(m[1].replace(/,/g, ""));
    assert(`${post.slug}: number ${m[1]} traces to data`, allowed.has(n), text.slice(Math.max(0, m.index! - 50), m.index! + 20));
  }
}

/** Numbers as written in a search title or meta description ("$1,019.99", "5.33%", "2"), trailing punctuation dropped. */
function metaNumbers(text: string): string[] {
  return (text.match(/\d[\d,.]*/g) ?? []).map((n) => n.replace(/[.,]+$/, ""));
}

/* ------------------------------------------------ delivery shell */
for (const post of posts) {
  const html = renderToStaticMarkup(<BlogPostView post={post} />);
  const leadText = post.blocks[0]?.type === "p" ? post.blocks[0].text.split(/[[*]/)[0].slice(0, 30) : "";
  const h1 = html.indexOf("<h1");
  const leadAt = html.indexOf(leadText.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;"));
  assert(`${post.slug}: SSR has h1`, h1 >= 0);
  assert(`${post.slug}: lead right after the H1`, leadAt > h1 && html.slice(h1, leadAt).match(/<p/g)?.length === 1, `${h1} ${leadAt}`);
  assert(`${post.slug}: lead before byline and Jump to`, leadAt < html.indexOf("By NameMog research") && leadAt < html.indexOf("Jump to:"));
  // Owner rule (2026-12-14): no disclosure line on posts; ownership stays in the footer, on /about and in the Organization schema.
  assert(`${post.slug}: no disclosure line`, !/Disclosure:|Ownership disclosure|NameMog is run by NameSilo/.test(html));
  assert(`${post.slug}: .md link`, html.includes(`href="${post.path}.md"`));
  // Search title and meta description (visibility audit 2026-12-21): lengths, and every number in them is on the page.
  const src = getPost(post.slug)!;
  assert(`${post.slug}: search title ≤ ${TITLE_MAX} characters with any suffix`, fullSearchTitle(src.seoTitle).length <= TITLE_MAX, fullSearchTitle(src.seoTitle));
  assert(`${post.slug}: meta description ${META_DESCRIPTION_RANGE.join("–")} characters`, src.metaDescription.length >= META_DESCRIPTION_RANGE[0] && src.metaDescription.length <= META_DESCRIPTION_RANGE[1], String(src.metaDescription.length));
  const pageText = html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&");
  for (const n of metaNumbers(`${src.seoTitle} ${src.metaDescription}`)) assert(`${post.slug}: meta number ${n} is on the page`, pageText.includes(n));
  for (const h of h2s(post)) assert(`${post.slug}: anchor ${h.id}`, html.includes(`id="${h.id}"`));
  for (const s of post.sources)
    if (s.linked) assert(`${post.slug}: source listed ${s.id}`, html.includes(`href="${s.url.replace(/&/g, "&amp;")}"`));
    else {
      assert(`${post.slug}: unlinked owner source named ${s.id}`, html.includes(s.label.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;")));
      assert(`${post.slug}: unlinked owner source has no href ${s.id}`, !html.includes(`href="${s.url.replace(/&/g, "&amp;")}"`));
    }
  // Every link in the body points at a source listed under the post.
  for (const block of post.blocks)
    for (const t of blockText(block).length ? [JSON.stringify(block)] : [])
      for (const m of t.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)) assert(`${post.slug}: inline link is a listed, linked source ${m[1]}`, post.sources.some((s) => s.url === m[1] && s.linked));

  const md = postToMarkdown(post);
  assert(`${post.slug}: md title`, md.startsWith(`# ${post.title}`));
  assert(`${post.slug}: md dates`, md.includes(`Updated: ${post.dateModified}`));
  assert(`${post.slug}: md has sources`, md.includes(`## ${SOURCES_HEADING}`));
  assert(`${post.slug}: md has no disclosure line`, !/Disclosure:|NameMog is run by NameSilo/.test(md));
  for (const s of post.sources.filter((x) => !x.linked)) assert(`${post.slug}: md lists unlinked owner source as text ${s.id}`, !md.includes(`](${s.url})`) && md.includes(`- ${s.label}, checked`));

  const graph = postJsonLd(post)["@graph"] as Array<Record<string, unknown>>;
  const article = graph.find((n) => n["@type"] === "Article");
  assert(`${post.slug}: Article JSON-LD`, article?.headline === post.title && article?.dateModified === post.dateModified);
  assert(`${post.slug}: FAQPage JSON-LD`, graph.some((n) => n["@type"] === "FAQPage"));
  assert(`${post.slug}: BreadcrumbList JSON-LD`, graph.some((n) => n["@type"] === "BreadcrumbList"));
  assert(`${post.slug}: dateModified from data`, post.dateModified >= post.datePublished && dates.has(post.dateModified));

  // citation = exactly the external URLs the article links (inline links plus linked Sources entries).
  const hrefs = [...new Set([...html.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&")))];
  const citation = article?.citation as string[] | undefined;
  assert(`${post.slug}: JSON-LD citation present`, Array.isArray(citation) && citation.length > 0);
  assert(`${post.slug}: JSON-LD citation = linked external URLs`, JSON.stringify([...(citation ?? [])].sort()) === JSON.stringify(hrefs.sort()), `${citation?.length} vs ${hrefs.length}`);
  assert(`${post.slug}: JSON-LD citation never an unlinked owner URL`, !(citation ?? []).some((u) => isOwnerUrl(u) && !post.linkOwner));
  const mentions = article?.mentions as Array<Record<string, unknown>> | undefined;
  assert(`${post.slug}: JSON-LD mentions present`, Array.isArray(mentions) && mentions.length > 0);
  for (const m of mentions ?? []) assert(`${post.slug}: mention is an Organization with name and url ${String(m.name)}`, m["@type"] === "Organization" && typeof m.name === "string" && /^https:\/\//.test(String(m.url)));
  if (/\bNameSilo\b/.test(prose(post))) assert(`${post.slug}: NameSilo mention carries sameAs`, (mentions ?? []).some((m) => m.name === "NameSilo" && Array.isArray(m.sameAs) && (m.sameAs as string[]).length > 0));
  assert(`${post.slug}: JSON-LD under 16KB (Article @graph inside the first 32KB of HTML)`, JSON.stringify(postJsonLd(post)).length < 16384, String(JSON.stringify(postJsonLd(post)).length));

  // No namesilo.com/saw.com homepage link, and no other hub's domain, anywhere in the article.
  for (const href of hrefs) {
    assert(`${post.slug}: no owner homepage link ${href}`, !isOwnerHomepage(href));
    assert(`${post.slug}: no hub-domain link ${href}`, !HUB_HOST.test(new URL(href).hostname));
    if (!post.linkOwner) assert(`${post.slug}: owner link only on linkOwner posts ${href}`, !isOwnerUrl(href));
  }

  // A link inside **bold** would print as raw markup.
  for (const t of post.blocks.flatMap(blockText)) assert(`${post.slug}: no raw link markup in rendered text`, !/\]\(https?:/.test(t), t.slice(0, 80));
  // Every H2 section that states a number carries an inline external link inside the section.
  for (const h of h2s(post)) {
    const blocks = after(post, h.id);
    const states = blocks.some((b) => blockText(b).some((t) => /\d/.test(t)));
    if (states) assert(`${post.slug}: numeric section has an inline source link: ${h.id}`, inlineLinks(blocks).length > 0);
  }
}

/* ------------------------------------------------ published datasets (/data/<slug>.json and .csv) */
for (const post of posts.filter((p) => p.dataset)) {
  const file = post.dataset!.build(post.slug);
  const json = JSON.parse(JSON.stringify(file)) as typeof file;
  assert(`${post.slug}: dataset JSON round-trips`, JSON.stringify(json) === JSON.stringify(file));
  for (const key of ["title", "description", "dateModified", "method", "sampleFrame", "n", "columns", "rows", "sources", "license"] as const)
    assert(`${post.slug}: dataset has ${key}`, json[key] !== undefined && json[key] !== "");
  assert(`${post.slug}: dataset license`, json.license === "CC BY 4.0");
  assert(`${post.slug}: dataset url`, json.url === `/data/${post.slug}.json`);
  for (const c of json.columns) assert(`${post.slug}: dataset column ${c.name} described`, c.unit.length > 0 && c.definition.length > 5);
  for (const r of json.rows) assert(`${post.slug}: dataset row has every column`, json.columns.every((c) => r[c.name] !== undefined));
  for (const src of json.sources) assert(`${post.slug}: dataset source checked ${src.url}`, /^https:\/\//.test(src.url) && dates.has(src.checked));
  // Aggregates only: no row is a single sale and no segment is below the published minimum.
  for (const r of json.rows) assert(`${post.slug}: dataset row is an aggregate (${r.segment})`, Number(r.n) >= facts.valuation.minSegment && !/\.[a-z]{2,}$/i.test(String(r.segment).replace(/^\.[a-z]+$/, "")));
  const csv = datasetCsv(file).trim().split("\n");
  assert(`${post.slug}: CSV header = JSON columns`, csv[0] === json.columns.map((c) => c.name).join(","));
  assert(`${post.slug}: CSV rows = JSON rows`, csv.length - 1 === json.rows.length);
  // The post's numbers match the file.
  const text = prose(post);
  const row = (group: string, segment: string) => json.rows.find((r) => r.group === group && r.segment === segment);
  const money = (v: unknown) => `$${Number(v).toLocaleString("en-US")}`;
  // Segment checks below are the valuation file's own rows; other datasets are checked by their own columns above.
  if (post.slug === "what-a-domain-is-worth-2026-reported-sales") for (const [g, seg] of [["extension", ".com"], ["extension", ".ai"], ["all", "all reported sales"], ["com_word_type", "One dictionary word"], ["com_word_type", "Two or three words"], ["com_word_type", "Brandable (other letters-only, incl. rare or non-English words)"], ["com_length", "3 characters"]]) {
    const r = row(g, seg);
    assert(`${post.slug}: dataset row ${g}/${seg}`, Boolean(r));
    if (r) for (const k of ["p25_usd", "median_usd", "p75_usd"]) assert(`${post.slug}: post states ${g}/${seg} ${k} = file`, text.includes(money(r[k])), money(r[k]));
  }
  assert(`${post.slug}: post states the dataset size`, text.includes(json.n.toLocaleString("en-US")));
  // Visible download links near the tables.
  const html = renderToStaticMarkup(<BlogPostView post={post} />);
  assert(`${post.slug}: page links the JSON and CSV`, html.includes(`href="/data/${post.slug}.json"`) && html.includes(`href="/data/${post.slug}.csv"`) && html.includes("Download this table"));
  // Dataset node in the JSON-LD @graph, tied to the article.
  const graph = postJsonLd(post)["@graph"] as Array<Record<string, unknown>>;
  const ds = graph.find((n) => n["@type"] === "Dataset");
  const article = graph.find((n) => n["@type"] === "Article");
  assert(`${post.slug}: Dataset JSON-LD present`, Boolean(ds));
  assert(`${post.slug}: Article isBasedOn the Dataset`, (article?.isBasedOn as { "@id": string } | undefined)?.["@id"] === ds?.["@id"]);
  if (ds) {
    for (const key of ["name", "description", "creator", "temporalCoverage", "variableMeasured", "distribution", "isBasedOn", "license", "citation"]) assert(`${post.slug}: Dataset has ${key}`, ds[key] !== undefined);
    assert(`${post.slug}: Dataset is free`, ds.isAccessibleForFree === true);
    const dist = ds.distribution as Array<Record<string, string>>;
    assert(`${post.slug}: Dataset distribution JSON + CSV`, dist.some((d) => d.contentUrl.endsWith(`/data/${post.slug}.json`) && d.encodingFormat === "application/json") && dist.some((d) => d.contentUrl.endsWith(`/data/${post.slug}.csv`) && d.encodingFormat === "text/csv"));
    // The JSON and CSV carry the dataset's own date; the PDF report is the whole post, so it carries the post's dateModified
    // (they differ once the post cites a source checked after the dataset, e.g. Saw.com's fee schedule, 2026-12-14).
    assert(`${post.slug}: Dataset distribution dated`, dist.every((d) => d.dateModified === (d.encodingFormat === "application/pdf" ? post.dateModified : json.dateModified)));
  }
}
assert("dataset route exists", readFileSync("app/data/[file]/route.ts", "utf8").includes("generateStaticParams"));

/* ------------------------------------------------ owner-link quota */
{
  const approved = posts.filter((p) => p.status === "approved");
  const linking = approved.filter((p) => linkedUrls(p).some(isOwnerUrl));
  const share = linking.length / approved.length;
  assert(`owner links on 25-35% of approved posts (${linking.length}/${approved.length})`, share >= 0.25 && share <= 0.35, linking.map((p) => p.slug).join(", "));
  for (const p of linking) {
    assert(`${p.slug}: owner links only where linkOwner is set`, Boolean(p.linkOwner));
    const neutral = new Set(inlineLinks(p.blocks).filter((u) => p.sources.some((s) => s.url === u && s.kind === "neutral")));
    assert(`${p.slug}: linking post links 2+ neutral authorities inline`, neutral.size >= 2, [...neutral].join(" "));
    for (const u of linkedUrls(p).filter(isOwnerUrl)) assert(`${p.slug}: owner link is a deep page ${u}`, !isOwnerHomepage(u));
  }
  for (const p of approved.filter((x) => x.linkOwner)) assert(`${p.slug}: linkOwner post actually links an owner page`, linking.includes(p));
  // Every source in the store has a title, URL and check date; sources added on or after 5 December 2026 also carry the exact quote they support.
  for (const [id, s] of Object.entries(facts.sources) as Array<[string, { url: string; label: string; checked: string; quote?: string }]>) {
    assert(`source ${id}: url, label and checked date`, /^https:\/\//.test(s.url) && s.label.length > 5 && /^\d{4}-\d{2}-\d{2}$/.test(s.checked));
    if (s.checked >= "2026-12-05" && !id.startsWith("wo")) assert(`source ${id}: new source carries its supporting quote`, (s.quote ?? "").length > 10);
    assert(`source ${id}: never an owner homepage`, !isOwnerHomepage(s.url));
    void source(id);
  }
}

/* ------------------------------------------------ publishing gates */
for (const post of BLOG_POSTS.filter((p) => p.status === "approved")) {
  assert(`${post.slug}: approved needs owner approval`, Boolean(post.approval?.by));
  assert(`${post.slug}: approved needs a clean critic pass`, /clean/i.test(post.critic?.result ?? ""));
}
const live = listPosts(false);
assert("drafts never listed in production", live.every((p) => p.status === "approved"));
for (const post of BLOG_POSTS.filter((p) => p.status === "draft")) assert(`${post.slug}: draft not served in production`, getPost(post.slug, false) === null);
assert("llms.txt lists blog only when a post is live", live.length ? buildLlmsTxt(false).includes("## Blog") : !buildLlmsTxt(false).includes("## Blog"));
assert("llms.txt preview lists every post", BLOG_POSTS.every((p) => buildLlmsTxt(true).includes(`/blog/${p.slug}.md`)));


/* ------------------------------------------------ related articles (crawl links to live posts) */
{
  const approved = new Set(BLOG_POSTS.filter((p) => p.status === "approved").map((p) => `/blog/${p.slug}`));
  for (const slug of Object.keys(POST_TOPICS)) assert(`related: topic map names a real post ${slug}`, BLOG_POSTS.some((p) => p.slug === slug));
  for (const p of BLOG_POSTS) assert(`related: ${p.slug} has topics`, Boolean(POST_TOPICS[p.slug]));
  for (const g of GUIDES) assert(`related: guide ${g.slug} has topics`, Boolean(PAGE_TOPICS[`/guides/${g.slug}`]));
  assert("related: homepage has topics", Boolean(PAGE_TOPICS["/"]));
  for (const page of Object.keys(PAGE_TOPICS)) {
    const links = relatedArticles(page);
    assert(`related: ${page} has ${RELATED_MIN}-${RELATED_MAX} links`, links.length >= RELATED_MIN && links.length <= RELATED_MAX, String(links.length));
    assert(`related: ${page} links each post once`, new Set(links.map((l) => l.href)).size === links.length);
    for (const l of links) {
      assert(`related: ${page} links only approved posts (${l.href})`, approved.has(l.href));
      assert(`related: ${page} link text is the post title`, BLOG_POSTS.some((p) => `/blog/${p.slug}` === l.href && p.title === l.title));
      assert(`related: ${page} link text wording`, !/\bbest\b|chatgpt|\bAI engine|citation|monitor/i.test(l.title), l.title);
    }
    const html = renderToStaticMarkup(<RelatedArticles path={page} />);
    assert(`related: ${page} renders the list`, html.includes("Related articles") && links.every((l) => html.includes(`href="${l.href}"`)));
  }
  // A draft is never linked, even when it matches a page's topics.
  const post = BLOG_POSTS.find((p) => relatedArticles("/guides/alternatives-when-the-domain-name-you-want-is-taken").some((l) => l.href === `/blog/${p.slug}`))!;
  const was = post.status;
  post.status = "draft";
  assert("related: a draft post is never linked", !relatedArticles("/guides/alternatives-when-the-domain-name-you-want-is-taken").some((l) => l.href === `/blog/${post.slug}`));
  post.status = was;
  assert(
    "related: taken-domain guide links the route, listed-domain, owner-contact, UDRP and lookup posts",
    JSON.stringify(relatedArticles("/guides/alternatives-when-the-domain-name-you-want-is-taken").map((l) => l.href).sort()) ===
      JSON.stringify(
        [
          "domain-taken-which-route-to-take",
          "buy-listed-domain-buy-now-lease-to-own-or-broker",
          "reach-a-domain-owner-when-whois-is-redacted",
          "udrp-or-buy-the-domain",
          "who-owns-this-domain-what-a-lookup-shows",
        ].map((s) => `/blog/${s}`).sort()
      )
  );
  // Every related link shares the page's real topic (visibility audit 2026-12-21, gate 2.4: 11 off-topic links).
  for (const page of [...Object.keys(PAGE_TOPICS), ...BLOG_POSTS.map((p) => `/blog/${p.slug}`)]) {
    const isPost = page.startsWith("/blog/");
    const topics = PAGE_TOPICS[page] ?? POST_TOPICS[page.slice("/blog/".length)];
    for (const l of relatedArticles(page)) {
      const own = POST_TOPICS[l.href.slice("/blog/".length)];
      assert(`related: ${page} -> ${l.href} shares the page's real topic`, sharesRealTopic(topics, own, isPost), `${topics.join(",")} vs ${own.join(",")}`);
    }
  }
  const offTopic: [string, string][] = [
    ["/guides/how-do-ai-assistants-choose-which-brand-to-recommend", "why-premium-domains-are-so-expensive"],
    ["/guides/how-do-ai-assistants-choose-which-brand-to-recommend", "premium-domain-brokers-compared"],
    ["/guides/how-do-ai-assistants-choose-which-brand-to-recommend", "premium-domain-price-renewal-10-year-cost"],
    ["/guides/how-to-check-a-used-domains-history-before-buying", "domain-broker-fees-buyer-and-seller"],
    ["/guides/how-to-pick-a-domain-name-that-is-easy-to-say", "udrp-or-buy-the-domain"],
    ["/guides/how-to-pick-a-domain-name-that-is-easy-to-say", "buy-listed-domain-buy-now-lease-to-own-or-broker"],
    ["/guides/how-to-score-a-domain-name-for-branding", "premium-domain-price-renewal-10-year-cost"],
    ["/guides/how-to-shortlist-domain-names-for-a-new-company", "premium-domain-price-renewal-10-year-cost"],
    ["/blog/paying-for-a-domain-through-escrow", "premium-domain-price-renewal-10-year-cost"],
    ["/blog/domain-broker-fees-buyer-and-seller", "premium-domain-price-renewal-10-year-cost"],
    ["/blog/premium-domain-brokers-compared", "parked-domain-meaning-for-sale-parking-revenue"],
  ];
  for (const [page, slug] of offTopic) assert(`related: ${page} does not link off-topic ${slug}`, !relatedArticles(page).some((l) => l.href === `/blog/${slug}`));
  for (const g of GUIDES) {
    assert(`guide ${g.slug}: search title ≤ ${TITLE_MAX} characters with any suffix`, fullSearchTitle(g.metaTitle).length <= TITLE_MAX, fullSearchTitle(g.metaTitle));
    assert(`guide ${g.slug}: meta description ${META_DESCRIPTION_RANGE.join("–")} characters`, g.metaDescription.length >= META_DESCRIPTION_RANGE[0] && g.metaDescription.length <= META_DESCRIPTION_RANGE[1], String(g.metaDescription.length));
    const body = JSON.stringify({ ...g, metaTitle: "", metaDescription: "" });
    for (const n of metaNumbers(`${g.metaTitle} ${g.metaDescription}`)) assert(`guide ${g.slug}: meta number ${n} is on the page`, body.includes(n));
  }
  assert("related: guide page renders RelatedArticles", readFileSync("app/(en)/guides/[slug]/page.tsx", "utf8").includes("<RelatedArticles path={`/guides/${guide.slug}`}"));
  const home = readFileSync("app/(en)/page.tsx", "utf8");
  assert("related: homepage renders RelatedArticles and links /blog", home.includes('<RelatedArticles path="/"') && home.includes('href="/blog"'));
  const footer = renderToStaticMarkup(<SiteFooter />);
  assert("related: footer links /blog", footer.includes('href="/blog"'));
  for (const m of footer.matchAll(/href="(https?:\/\/[^"]+)"/g)) {
    assert(`footer: no owner link ${m[1]}`, !isOwnerUrl(m[1]));
    assert(`footer: no hub-domain link ${m[1]}`, !HUB_HOST.test(new URL(m[1]).hostname));
  }
  assert("footer: disclosure text kept", footer.includes("NameMog is run by NameSilo."));
  const urls = sitemap().map((e) => e.url);
  assert("related: /blog is in the sitemap", live.length === 0 || urls.some((u) => u.endsWith("/blog")));
}

/* ------------------------------------------------ crawl links to answers and posts (GSC indexing fix 2026-12-14) */
{
  const live = listPosts();
  for (const [page, slugs] of Object.entries(PAGE_ANSWERS)) {
    assert(`cross-links: ${page} is a live post or a guide`, live.some((p) => `/blog/${p.slug}` === page) || GUIDES.some((g) => `/guides/${g.slug}` === page));
    for (const s of slugs) assert(`cross-links: ${page} -> answer ${s} exists`, Boolean(getAnswer(s)));
    assert(`cross-links: ${page} lists each answer once`, new Set(answersForPage(page).map((a) => a.slug)).size === answersForPage(page).length);
  }
  for (const [slug, posts] of Object.entries(ANSWER_POSTS)) {
    assert(`cross-links: answer ${slug} exists`, Boolean(getAnswer(slug)));
    for (const p of posts) assert(`cross-links: ${slug} -> post ${p} exists`, BLOG_POSTS.some((x) => x.slug === p));
  }
  // every answer is linked from at least two blog posts or guides, and every answer links at least one post
  for (const a of ANSWERS) {
    const from = [...live.map((p) => `/blog/${p.slug}`), ...GUIDES.map((g) => `/guides/${g.slug}`)].filter((page) => answersForPage(page).includes(a));
    // the operator's own marketplace review keeps its single pillar link (no extra links that would promote NameSilo)
    const need = a.slug === "is-the-namesilo-marketplace-any-good" ? 1 : 2;
    assert(`cross-links: answer ${a.slug} linked from ${need}+ posts or guides`, from.length >= need, String(from.length));
    const posts = postsForAnswer(a);
    assert(`cross-links: answer ${a.slug} links 1+ related post`, posts.length >= 1);
    for (const l of posts) assert(`cross-links: ${a.slug} link text is the post title`, BLOG_POSTS.some((p) => `/blog/${p.slug}` === l.href && p.title === l.title));
  }
  // every live post links 2+ sibling posts and is linked from 2+ sibling posts
  for (const p of live) {
    const out = relatedArticles(`/blog/${p.slug}`);
    assert(`related: post ${p.slug} links 2+ sibling posts, never itself`, out.length >= RELATED_MIN && !out.some((l) => l.href === `/blog/${p.slug}`));
    const inl = live.filter((q) => relatedArticles(`/blog/${q.slug}`).some((l) => l.href === `/blog/${p.slug}`));
    assert(`related: post ${p.slug} linked from 2+ sibling posts`, inl.length >= 2, String(inl.length));
  }
  assert("blog post page renders RelatedArticles", readFileSync("app/(en)/blog/[slug]/page.tsx", "utf8").includes("<RelatedArticles path={blogPostPath(post.slug)}"));
  assert("answer page renders related posts", readFileSync("app/(en)/answers/[slug]/page.tsx", "utf8").includes("postsForAnswer(a)"));
  // the home page links /answers and every answer except the operator's own marketplace review and pruned answers
  const home = readFileSync("app/(en)/page.tsx", "utf8");
  assert("home: links /answers", home.includes('href="/answers"'));
  for (const a of ANSWERS.filter((x) => x.slug !== "is-the-namesilo-marketplace-any-good" && !isPrunedAnswer(x.slug))) assert(`home: links /answers/${a.slug}`, home.includes(`href: "/answers/${a.slug}"`));
  for (const a of ANSWERS.filter((x) => isPrunedAnswer(x.slug))) assert(`home: pruned /answers/${a.slug} not featured`, !home.includes(`href: "/answers/${a.slug}"`));
  for (const s of ["where-to-sell-a-domain-commissions-and-payouts", "premium-domain-brokers-compared", "domain-broker-fees-buyer-and-seller", "reach-a-domain-owner-when-whois-is-redacted", "parked-domain-meaning-for-sale-parking-revenue"])
    assert(`home: links /blog/${s}`, home.includes(`href: "/blog/${s}"`));
  assert("footer: links /answers", renderToStaticMarkup(<SiteFooter />).includes('href="/answers"'));
  const urls = sitemap().map((e) => e.url);
  for (const a of ANSWERS) assert(`sitemap: /answers/${a.slug} ${isPrunedAnswer(a.slug) ? "left out (pruned)" : "listed"}`, urls.some((u) => u.endsWith(`/answers/${a.slug}`)) === !isPrunedAnswer(a.slug));
  const recrawl = readFileSync("public/pruned-recrawl.xml", "utf8");
  for (const s of PRUNED_ANSWERS) assert(`pruned-recrawl.xml lists /answers/${s}`, recrawl.includes(`<loc>https://namemog.com/answers/${s}</loc>`));
  assert("answer page: pruned answers get robots noindex, follow", /isPrunedAnswer\(a\.slug\) \? \{ robots: \{ index: false, follow: true \} \}/.test(readFileSync("app/(en)/answers/[slug]/page.tsx", "utf8")));
  for (const p of live) assert(`sitemap: /blog/${p.slug}`, urls.some((u) => u.endsWith(`/blog/${p.slug}`)));
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
