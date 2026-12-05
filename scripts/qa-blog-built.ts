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
const pages = [
  ...listPosts(false).map((p) => join(ROOT, "blog", `${p.slug}.html`)),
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

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
