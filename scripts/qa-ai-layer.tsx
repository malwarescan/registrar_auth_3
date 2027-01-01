/**
 * AI layer gates (2026-12-29): npm run qa:ai-layer
 * - every indexable page (English sitemap.xml and the locale sitemaps) has a Markdown copy at <url>.md, built by the
 *   same lookup the routes use, and a rewrite that serves it;
 * - every .md route, /llms.txt and /llms-full.txt answer with X-Robots-Tag "googlebot: noindex" (the handlers are
 *   called directly); .md routes send text/markdown; charset=utf-8 and name the HTML page as canonical;
 * - every page template declares its Markdown alternate (alternates.types "text/markdown");
 * - no .md URL is in any sitemap; robots.txt still allows every bot; HTML paths get no X-Robots-Tag from next.config;
 * - llms.txt is an answer index (one "- [Question](<page>.md): answer" line per page, every link resolving);
 *   llms-full.txt holds every English copy, each under its canonical URL, separated by ---.
 * The built HTML and route headers are checked by scripts/qa-ai-layer-built.ts after `next build`.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
// @ts-expect-error untyped compiled module
import { pathToRegexp } from "next/dist/compiled/path-to-regexp";
import nextConfig, { NOINDEX_SOURCES } from "../next.config";
import sitemap from "../app/sitemap";
import robots from "../app/robots";
import { LOCALES, isLocale, splitLocale } from "../lib/i18n/config";
import { localeSitemapEntries, renderLocaleSitemap } from "../lib/i18n/sitemaps";
import { localizedMarkdown } from "../lib/i18n/markdown";
import { englishMarkdownFor, englishMarkdownPages } from "../lib/ai/markdown";
import { AI_ROBOTS_TAG, MARKDOWN_CONTENT_TYPE } from "../lib/ai/headers";
import { PAGE_MD, htmlPathFor, markdownUrlFor } from "../lib/ai/paths";
import { buildLlmsFullTxt, buildLlmsTxt } from "../lib/llms";
import { ANSWERS, answerPath } from "../lib/answers/answers";
import { GUIDES } from "../lib/guides/guides";
import { blogPostPath, listPosts } from "../lib/blog/posts";
import { getSiteUrl } from "../lib/site";
import * as answersMd from "../app/answers-md/[slug]/route";
import * as blogMd from "../app/blog-md/[slug]/route";
import * as guidesMd from "../app/guides-md/[slug]/route";
import * as pagesMd from "../app/pages-md/[page]/route";
import * as i18nMd from "../app/i18n-md/[locale]/[kind]/[slug]/route";
import * as i18nHomeMd from "../app/i18n-md/[locale]/home/route";
import * as llmsTxt from "../app/llms.txt/route";
import * as llmsFullTxt from "../app/llms-full.txt/route";

let passed = 0;
let failed = 0;
function assert(name: string, condition: boolean, detail?: string) {
  if (condition) passed += 1;
  else {
    console.error(`FAIL: ${name}${detail ? ` — ${detail}` : ""}`);
    failed += 1;
  }
}

const site = getSiteUrl();
const englishPaths = sitemap().map((e) => e.url.slice(site.length) || "/");
const localePaths = LOCALES.flatMap((locale) => localeSitemapEntries(locale).map((e) => e.loc.slice(site.length)));

async function main() {
  /* 1. Coverage: every sitemap page has a Markdown copy. */
  for (const path of englishPaths) {
    const md = englishMarkdownFor(path);
    assert(`${path}: has a Markdown copy`, Boolean(md && md.startsWith("# ")), md?.slice(0, 40));
    if (md) assert(`${path}.md names its page`, md.includes(`${site}${path === "/" ? "/" : path}`));
  }
  for (const path of localePaths) {
    const { locale, path: english } = splitLocale(path);
    assert(`${path}: has a localized Markdown copy`, isLocale(locale) && Boolean(localizedMarkdown(locale, english)));
  }
  const pages = englishMarkdownPages().map((p) => p.path);
  assert("every English copy is a sitemap page", pages.every((p) => englishPaths.includes(p)), pages.filter((p) => !englishPaths.includes(p)).join(", "));

  /* 2. Rewrites serve each .md URL. */
  const rewrites = await nextConfig.rewrites!();
  const before = (Array.isArray(rewrites) ? rewrites : rewrites.beforeFiles) ?? [];
  const served = (url: string) => before.some((r) => pathToRegexp(r.source, [], { strict: true }).test(url));
  for (const path of [...englishPaths, ...localePaths]) assert(`${markdownUrlFor(path)}: a rewrite serves it`, served(markdownUrlFor(path)));
  for (const path of [...englishPaths, ...localePaths]) assert(`${markdownUrlFor(path)} maps back to ${path}`, htmlPathFor(markdownUrlFor(path)) === path);

  /* 3. Headers, from the handlers themselves. */
  const params = <T,>(p: T) => ({ params: Promise.resolve(p) });
  const req = new Request(`${site}/`);
  const checkMd = async (label: string, res: Response, canonical: string) => {
    assert(`${label}: 200`, res.status === 200, String(res.status));
    assert(`${label}: Content-Type`, res.headers.get("content-type") === MARKDOWN_CONTENT_TYPE, res.headers.get("content-type") ?? "");
    assert(`${label}: X-Robots-Tag googlebot: noindex`, res.headers.get("x-robots-tag") === "googlebot: noindex", res.headers.get("x-robots-tag") ?? "");
    assert(`${label}: canonical Link`, res.headers.get("link") === `<${site}${canonical}>; rel="canonical"`, res.headers.get("link") ?? "");
    assert(`${label}: body`, (await res.text()).length > 200);
  };
  assert("AI_ROBOTS_TAG", AI_ROBOTS_TAG === "googlebot: noindex");
  for (const a of ANSWERS) await checkMd(`${answerPath(a.slug)}.md`, await answersMd.GET(req, params({ slug: a.slug })), answerPath(a.slug));
  for (const g of GUIDES) await checkMd(`/guides/${g.slug}.md`, await guidesMd.GET(req, params({ slug: g.slug })), `/guides/${g.slug}`);
  for (const p of listPosts()) await checkMd(`${blogPostPath(p.slug)}.md`, await blogMd.GET(req, params({ slug: p.slug })), blogPostPath(p.slug));
  for (const { page } of pagesMd.generateStaticParams()) {
    const path = htmlPathFor(`/${page}.md`)!;
    await checkMd(`/${page}.md`, await pagesMd.GET(req, params({ page })), path === "/index" ? "/" : path);
  }
  assert("every page copy is generated", PAGE_MD.every((p) => p === "blog" || pagesMd.generateStaticParams().some((x) => x.page === p)));
  for (const p of i18nMd.generateStaticParams()) await checkMd(`/${p.locale}/${p.kind}/${p.slug}.md`, await i18nMd.GET(req, params(p)), `/${p.locale}/${p.kind}/${p.slug}`);
  for (const p of i18nHomeMd.generateStaticParams()) await checkMd(`/${p.locale}/index.md`, await i18nHomeMd.GET(req, params(p)), `/${p.locale}`);
  for (const [label, res] of [["/llms.txt", llmsTxt.GET()], ["/llms-full.txt", llmsFullTxt.GET()]] as const) {
    assert(`${label}: X-Robots-Tag googlebot: noindex`, res.headers.get("x-robots-tag") === "googlebot: noindex");
    assert(`${label}: utf-8 text`, /^text\/(plain|markdown); charset=utf-8$/.test(res.headers.get("content-type") ?? ""));
  }
  // Every route that answers with Markdown or llms text goes through lib/ai/headers.ts.
  const routes: string[] = [];
  const walk = (dir: string) => readdirSync(dir).forEach((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : f === "route.ts" && routes.push(join(dir, f))));
  walk("app");
  for (const file of routes) {
    const src = readFileSync(file, "utf8");
    const ai = /-md\/|llms/.test(file);
    if (ai) assert(`${file}: uses lib/ai/headers`, src.includes("@/lib/ai/headers") && !src.includes("new Response("));
    else assert(`${file}: no Markdown outside the AI layer routes`, !src.includes("text/markdown"));
  }

  /* 4. HTML: alternates declared; no X-Robots-Tag from next.config on HTML paths. */
  const templates = ["page.tsx", "about/page.tsx", "methodology/page.tsx", "compare/page.tsx", "appraisal/page.tsx", "seller-proceeds/page.tsx", "guides/page.tsx", "blog/page.tsx", "answers/page.tsx", "guides/[slug]/page.tsx", "blog/[slug]/page.tsx", "answers/[slug]/page.tsx"];
  for (const t of templates) assert(`app/(en)/${t}: declares its text/markdown alternate`, readFileSync(join("app", "(en)", t), "utf8").includes('"text/markdown"'));
  const headerRules = await nextConfig.headers!();
  for (const path of [...englishPaths, ...localePaths]) {
    assert(`${path}: not in NOINDEX_SOURCES`, !NOINDEX_SOURCES.some((s) => pathToRegexp(s, [], { strict: true }).test(path)));
    const robotsRules = headerRules.filter((r) => r.headers.some((h) => h.key.toLowerCase() === "x-robots-tag") && pathToRegexp(r.source, [], { strict: true }).test(path));
    assert(`${path}: HTML gets no X-Robots-Tag`, robotsRules.length === 0, robotsRules.map((r) => r.source).join(", "));
  }

  /* 5. Sitemaps and robots.txt. */
  assert("sitemap.xml lists no .md URL", sitemap().every((e) => !e.url.endsWith(".md")));
  for (const locale of LOCALES) assert(`/sitemaps/${locale}.xml lists no .md URL`, !/\.md</.test(renderLocaleSitemap(locale)));
  const r = robots();
  const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
  assert("robots.txt allows every bot, no disallow", rules.length === 1 && rules[0].userAgent === "*" && rules[0].allow === "/" && !rules[0].disallow);

  /* 6. llms.txt: an answer index. */
  const llms = buildLlmsTxt();
  const items = llms.split("\n").filter((l) => l.startsWith("- "));
  const indexLines = items.filter((l) => l.includes(".md)"));
  for (const line of indexLines) {
    const m = line.match(/^- \[([^\]]+)\]\((https:\/\/[^)\s]+\.md)\): (.+)$/);
    assert(`llms.txt line shape: ${line.slice(0, 70)}`, Boolean(m));
    if (!m) continue;
    const path = htmlPathFor(m[2].slice(site.length))!;
    assert(`llms.txt ${m[2]} resolves`, m[2].startsWith(site) && Boolean(englishMarkdownFor(path)));
    assert(`llms.txt ${m[2]}: one line, no Markdown links`, !/\]\(/.test(m[3]) && m[3].length < 400, String(m[3].length));
  }
  for (const a of ANSWERS) assert(`llms.txt lists ${a.slug}.md`, llms.includes(`${site}${answerPath(a.slug)}.md)`));
  for (const g of GUIDES) assert(`llms.txt lists /guides/${g.slug}.md`, llms.includes(`${site}/guides/${g.slug}.md)`));
  for (const p of listPosts()) assert(`llms.txt lists ${p.slug}.md`, llms.includes(`${site}${blogPostPath(p.slug)}.md)`));
  for (const tool of ["/appraisal.md", "/compare.md", "/seller-proceeds.md"]) assert(`llms.txt lists ${tool}`, llms.includes(`${site}${tool})`));
  const answerLines = indexLines.filter((l) => l.includes("/answers/"));
  assert("llms.txt: every answer line carries a number", answerLines.every((l) => /\d/.test(l.split("): ")[1] ?? "")));
  assert("llms.txt links llms-full.txt", llms.includes(`${site}/llms-full.txt`));
  assert("llms.txt: no 'best'", !/\bbest\b/i.test(llms));

  /* 7. llms-full.txt: every English copy under its canonical URL, separated by ---. */
  const full = buildLlmsFullTxt();
  const docs = full.split("\n\n---\n\n").slice(1);
  assert("llms-full.txt: one section per English copy", docs.length === englishMarkdownPages().length, `${docs.length} vs ${englishMarkdownPages().length}`);
  for (const { path } of englishMarkdownPages()) {
    const doc = docs.find((d) => d.startsWith(`Canonical: ${site}${path}\n`));
    assert(`llms-full.txt has ${path} under its canonical URL`, Boolean(doc));
    if (doc) assert(`llms-full.txt ${path}: same body as ${markdownUrlFor(path)}`, doc.includes(englishMarkdownFor(path)!.trim()));
  }
  assert("llms-full.txt: English only", !LOCALES.some((l) => full.includes(`Canonical: ${site}/${l}/`)));

  console.log(`qa:ai-layer — ${passed} passed, ${failed} failed (${englishPaths.length} English pages, ${localePaths.length} localized pages)`);
  if (failed) process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
