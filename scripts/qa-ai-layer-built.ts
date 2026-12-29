/**
 * AI layer gates on the production build (run after `npm run build`): npm run qa:ai-layer-built
 * - every prerendered page in the sitemaps has <link rel="alternate" type="text/markdown" href="<url>.md"> in its HTML
 *   (dynamic pages such as /appraisal have no prerendered HTML: their metadata is checked by qa:ai-layer and curl);
 * - every prerendered Markdown copy, /llms.txt and /llms-full.txt was built with X-Robots-Tag "googlebot: noindex",
 *   and the .md copies with Content-Type text/markdown; charset=utf-8.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../app/sitemap";
import { LOCALES } from "../lib/i18n/config";
import { localeSitemapEntries } from "../lib/i18n/sitemaps";
import { markdownUrlFor } from "../lib/ai/paths";
import { getSiteUrl } from "../lib/site";

let passed = 0;
let failed = 0;
function assert(name: string, condition: boolean, detail?: string) {
  if (condition) passed += 1;
  else {
    console.error(`FAIL: ${name}${detail ? ` — ${detail}` : ""}`);
    failed += 1;
  }
}

const ROOT = join(".next", "server", "app");
if (!existsSync(ROOT)) {
  console.error("No .next build: run npm run build first");
  process.exit(1);
}
const site = getSiteUrl();
const paths = [...sitemap().map((e) => e.url.slice(site.length) || "/"), ...LOCALES.flatMap((l) => localeSitemapEntries(l).map((e) => e.loc.slice(site.length)))];

let skipped = 0;
for (const path of paths) {
  const file = join(ROOT, path === "/" ? "index.html" : `${path}.html`);
  if (!existsSync(file)) {
    skipped += 1;
    continue;
  }
  const html = readFileSync(file, "utf8");
  const head = html.slice(0, html.indexOf("</head>"));
  const tag = `<link rel="alternate" type="text/markdown" href="${site}${markdownUrlFor(path)}"/>`;
  assert(`${path}: Markdown alternate in <head>`, head.includes(tag));
}

const metas: string[] = [];
for (const dir of ["answers-md", "blog-md", "guides-md", "pages-md", "i18n-md"]) {
  const walk = (d: string) => {
    if (!existsSync(d)) return;
    for (const f of readdirSync(d, { withFileTypes: true })) {
      if (f.isDirectory()) walk(join(d, f.name));
      else if (f.name.endsWith(".meta")) metas.push(join(d, f.name));
    }
  };
  walk(join(ROOT, dir));
}
assert("Markdown copies were prerendered", metas.length > 40, String(metas.length));
for (const meta of metas) {
  const { status, headers } = JSON.parse(readFileSync(meta, "utf8"));
  assert(`${meta}: 200`, status === 200 || status === undefined);
  assert(`${meta}: X-Robots-Tag googlebot: noindex`, headers?.["x-robots-tag"] === "googlebot: noindex", headers?.["x-robots-tag"]);
  assert(`${meta}: text/markdown; charset=utf-8`, headers?.["content-type"] === "text/markdown; charset=utf-8", headers?.["content-type"]);
}
for (const f of ["llms.txt", "llms-full.txt"]) {
  const meta = join(ROOT, `${f}.meta`);
  assert(`/${f} was prerendered`, existsSync(meta));
  if (existsSync(meta)) assert(`/${f}: X-Robots-Tag googlebot: noindex`, JSON.parse(readFileSync(meta, "utf8")).headers?.["x-robots-tag"] === "googlebot: noindex");
}

console.log(`qa:ai-layer-built — ${passed} passed, ${failed} failed (${paths.length - skipped} prerendered pages checked, ${skipped} dynamic skipped, ${metas.length} Markdown copies)`);
if (failed) process.exit(1);
