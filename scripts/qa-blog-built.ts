/**
 * Gates on the production HTML (run after `npm run build`): npm run qa:blog-built
 * - the Article JSON-LD @graph starts within the first 32KB of each blog post and guide page;
 * - its `citation` equals the external hrefs on the page's article;
 * - no blog post, blog index or homepage links a namesilo.com/saw.com homepage (footer and nav included);
 *   guides are outside the blog's owner-link policy and only warn.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isOwnerHomepage } from "../lib/blog/facts";
import { listPosts } from "../lib/blog/posts";
import { LACK_WORDING } from "../lib/blank-cell";
import { datasetCsv } from "../lib/blog/valuation";

let passed = 0;
let failed = 0;
function assert(name: string, condition: boolean, detail?: string) {
  if (condition) passed += 1;
  else {
    console.error(`FAIL: ${name}${detail ? ` — ${detail}` : ""}`);
    failed += 1;
  }
}

const ROOT = ".next/server/app";
// BLOG_PREVIEW=1 builds include drafts; check whatever the build served.
const served = listPosts(process.env.BLOG_PREVIEW === "1");
const pages = [
  ...served.map((p) => join(ROOT, "blog", `${p.slug}.html`)),
  ...readdirSync(join(ROOT, "guides")).filter((f) => f.endsWith(".html")).map((f) => join(ROOT, "guides", f)),
  join(ROOT, "index.html"),
  join(ROOT, "blog.html"),
];
assert("build output exists", pages.every(existsSync), pages.filter((p) => !existsSync(p)).join(", "));

for (const file of pages.filter(existsSync)) {
  const html = readFileSync(file, "utf8");
  const bytes = Buffer.from(html);
  const hrefs = [...html.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));
  const guide = file.includes("/guides/");
  for (const h of hrefs)
    if (!guide) assert(`${file}: no owner homepage link ${h}`, !isOwnerHomepage(h));
    else if (isOwnerHomepage(h)) console.warn(`WARN (guide, not gated): ${file} links ${h}`);
  if (file.endsWith("index.html") || file.endsWith("blog.html")) continue;
  const at = html.indexOf('"@type":"Article"');
  const offset = at === -1 ? -1 : Buffer.byteLength(html.slice(0, at));
  assert(`${file}: Article JSON-LD within the first 32KB`, offset >= 0 && offset < 32768, `${offset} of ${bytes.length} bytes`);
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const article = scripts.flatMap((s) => (s["@graph"] ?? [])).find((n: Record<string, unknown>) => n["@type"] === "Article");
  assert(`${file}: Article has citation`, Array.isArray(article?.citation));
  if (!guide) assert(`${file}: Article has mentions`, Array.isArray(article?.mentions) && article.mentions.length > 0);
  if (file.includes("/blog/")) {
    const body = html.slice(html.indexOf("<article"), html.indexOf("</article>"));
    const linked = [...new Set([...body.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&")))].sort();
    assert(`${file}: citation = article's external hrefs`, JSON.stringify([...article.citation].sort()) === JSON.stringify(linked), `${article?.citation?.length} vs ${linked.length}`);
  }
}

// Posts that publish a dataset: the Dataset node sits in the first 32KB, and the JSON/CSV files were built and parse.
for (const post of served.filter((p) => p.dataset)) {
  const file = join(ROOT, "blog", `${post.slug}.html`);
  if (!existsSync(file)) continue;
  const html = readFileSync(file, "utf8");
  const at = html.indexOf('"@type":"Dataset"');
  const offset = at === -1 ? -1 : Buffer.byteLength(html.slice(0, at));
  assert(`${file}: Dataset JSON-LD within the first 32KB`, offset >= 0 && offset < 32768, `${offset}`);
  for (const ext of ["json", "csv"]) {
    const body = join(ROOT, "data", `${post.slug}.${ext}.body`);
    assert(`${post.slug}: built /data/${post.slug}.${ext}`, existsSync(body), body);
    if (!existsSync(body)) continue;
    const text = readFileSync(body, "utf8");
    if (ext === "json") {
      const data = JSON.parse(text);
      assert(`${post.slug}: built JSON matches the post's dataset`, JSON.stringify(data) === JSON.stringify(post.dataset!.build(post.slug)));
    } else assert(`${post.slug}: built CSV has a header and rows and matches the post's dataset`, text.trim().split("\n").length > 2 && text === datasetCsv(post.dataset!.build(post.slug)));
  }
}

/* Owner rules (2026-12-14/16): no disclosure line and no lack or fetch-block wording in any built page, .md copy,
   llms.txt or dataset, in every language (es/pt-br/de pages are scanned too). Footer, /about and schema ownership
   ("NameMog is run by NameSilo.") stay allowed; PDFs are scanned by qa-reports. */
const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)]));
let scanned = 0;
for (const file of walk(ROOT).filter((f) => /\.(html|body)$/.test(f) && !/_not-found|_global-error/.test(f))) {
  const raw = readFileSync(file, "utf8");
  const text = (file.endsWith(".html") ? raw.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ") : raw)
    .replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ");
  scanned += 1;
  assert(`${file}: no disclosure line`, !/\bDisclosure:/.test(text), text.match(/.{0,60}\bDisclosure:.{0,40}/)?.[0]);
  assert(`${file}: no lack or fetch-block wording`, !LACK_WORDING.test(text), text.match(LACK_WORDING)?.[0]);
}
assert("built-output scan covered pages, .md copies and llms.txt", scanned > 50 && existsSync(join(ROOT, "llms.txt.body")), `${scanned}`);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
