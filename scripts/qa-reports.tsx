/**
 * PDF report gates: npm run qa:reports (after npm run build:pdfs; the built-output checks also need npm run build).
 * - every approved post has a committed PDF matching data/reports-manifest.json (page count, bytes, sha256), and drafts have none;
 * - the PDF is tagged, has an outline, embeds its fonts, carries the post's metadata (Title, Author, Subject, Keywords,
 *   dates, Lang en), and its extracted text holds the post title, every number in the lead and the disclosure, unchanged;
 * - the article links the PDF under the lead ("Download the full report (PDF, N pages)") and at the dataset line;
 * - Article JSON-LD carries the PDF as `encoding`, a Dataset node lists it as a DataDownload;
 * - /reports/<slug>.pdf is served with Link rel="canonical" to the article and Content-Type application/pdf.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PDFDict, PDFDocument, PDFName, PDFRawStream, PDFString, PDFHexString } from "pdf-lib";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { renderToStaticMarkup } from "react-dom/server";
import { BlogPostView } from "../components/blog/BlogPostView";
import { BLOG_POSTS, renderPost } from "../lib/blog/posts";
import { plainText, postJsonLd } from "../lib/blog/render";
import { buildReportModel, reportFor, reportLinkText } from "../lib/blog/report";
import { reportHeaders, reportPath } from "../lib/blog/report-path";
import { getSiteUrl } from "../lib/site";
import { LACK_WORDING } from "../lib/blank-cell";

let passed = 0;
let failed = 0;
function assert(name: string, condition: boolean, detail?: string) {
  if (condition) passed += 1;
  else {
    console.error(`FAIL: ${name}${detail ? ` — ${detail}` : ""}`);
    failed += 1;
  }
}

const squash = (s: string) => s.replace(/\s+/g, "");
const site = getSiteUrl();
const approved = BLOG_POSTS.filter((p) => p.status === "approved");
// Word-bounded so a source's own name (e.g. the registrar MarkMonitor in the Sources list) doesn't trip it.
const hubMeta = /chatgpt|perplexity|\bLLMs?\b|\bcitations?\b|answer engine|\bAI engines?\b|\bmonitors?\b|\bAEO\b|\bGEO\b/i;
const banned = /\bbest\b|#1\b|\bwinner\b|\brating\b/i;

async function pdfText(bytes: Uint8Array) {
  const doc = await getDocument({ data: bytes.slice(), disableFontFace: true, useSystemFonts: false }).promise;
  let text = "";
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((it) => ("str" in it ? it.str + (it.hasEOL ? "\n" : "") : "")).join("") + "\n";
  }
  const outline = await doc.getOutline();
  await doc.cleanup();
  return { text, outline: outline ?? [] };
}

const str = (v: unknown) => (v instanceof PDFString || v instanceof PDFHexString ? v.decodeText() : undefined);

async function main() {
// Drafts get no PDF; nothing stale is left behind.
const files = existsSync("public/reports") ? readdirSync("public/reports").filter((f) => f.endsWith(".pdf")) : [];
assert("one PDF per approved post, none for drafts", files.length === approved.length && approved.every((p) => files.includes(`${p.slug}.pdf`)), files.join(", "));
for (const p of BLOG_POSTS.filter((x) => x.status !== "approved")) assert(`${p.slug}: draft has no PDF`, !files.includes(`${p.slug}.pdf`) && !reportFor(p.slug));

for (const raw of approved) {
  const post = renderPost(raw);
  const entry = reportFor(post.slug);
  const file = join("public", reportPath(post.slug));
  assert(`${post.slug}: manifest entry`, Boolean(entry));
  assert(`${post.slug}: PDF exists`, existsSync(file), file);
  if (!entry || !existsSync(file)) continue;
  const bytes = new Uint8Array(readFileSync(file));
  assert(`${post.slug}: sha256 = manifest`, createHash("sha256").update(bytes).digest("hex") === entry.sha256);
  assert(`${post.slug}: bytes = manifest`, bytes.length === entry.bytes);

  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const m = buildReportModel(post.slug);
  assert(`${post.slug}: page count = manifest`, doc.getPageCount() === entry.pages, `${doc.getPageCount()} vs ${entry.pages}`);
  assert(`${post.slug}: Title`, doc.getTitle() === post.title, doc.getTitle());
  assert(`${post.slug}: Author = site name`, doc.getAuthor() === "NameMog");
  assert(`${post.slug}: Subject = lead's first sentence`, doc.getSubject() === m.subject && plainText(post.blocks[0].type === "p" ? post.blocks[0].text : "").startsWith(m.subject));
  assert(`${post.slug}: Keywords = topics`, doc.getKeywords() === m.keywords.join(", ") && m.keywords.length > 0, doc.getKeywords());
  assert(`${post.slug}: CreationDate = datePublished`, doc.getCreationDate()?.toISOString().slice(0, 10) === post.datePublished);
  assert(`${post.slug}: ModDate = dateModified`, doc.getModificationDate()?.toISOString().slice(0, 10) === post.dateModified);
  assert(`${post.slug}: Lang en`, str(doc.catalog.get(PDFName.of("Lang"))) === "en");
  const markInfo = doc.catalog.lookupMaybe(PDFName.of("MarkInfo"), PDFDict);
  assert(`${post.slug}: tagged (MarkInfo Marked, StructTreeRoot)`, String(markInfo?.get(PDFName.of("Marked"))) === "true" && Boolean(doc.catalog.get(PDFName.of("StructTreeRoot"))));
  assert(`${post.slug}: outline present`, Boolean(doc.catalog.get(PDFName.of("Outlines"))));
  // Every font descriptor carries an embedded font program.
  const descriptors = doc.context
    .enumerateIndirectObjects()
    .map(([, o]) => o)
    .filter((o): o is PDFDict => o instanceof PDFDict && !(o instanceof PDFRawStream) && o.get(PDFName.of("Type")) === PDFName.of("FontDescriptor"));
  assert(
    `${post.slug}: fonts embedded`,
    descriptors.length > 0 && descriptors.every((d) => ["FontFile", "FontFile2", "FontFile3"].some((k) => d.get(PDFName.of(k)))),
    `${descriptors.length} descriptors`
  );

  const { text, outline } = await pdfText(bytes);
  const flat = squash(text);
  assert(`${post.slug}: text has the title`, flat.includes(squash(post.title)));
  // Owner rule (2026-12-14): no disclosure line in the PDF; no lack or fetch-block wording either.
  assert(`${post.slug}: no disclosure line in PDF text`, !/\bDisclosure:|is run by NameSilo/.test(text), text.match(/.{0,60}(\bDisclosure:|is run by NameSilo).{0,30}/)?.[0]);
  const blocked = text.replace(/\s+/g, " ").match(LACK_WORDING);
  assert(`${post.slug}: no fetch-block or lack wording in PDF text`, !blocked, blocked?.[0]);
  const lead = plainText(post.blocks[0].type === "p" ? post.blocks[0].text : "");
  for (const n of lead.match(/\$?\d[\d,]*(?:\.\d+)?%?/g) ?? []) assert(`${post.slug}: text has lead number ${n}`, flat.includes(n));
  assert(`${post.slug}: text has the article URL`, flat.includes(squash(`${site}${post.path}`)));
  assert(`${post.slug}: cover dates`, flat.includes(squash(`Published ${m.datePublished.split("-").map(Number)[2]}`)));
  for (const s of post.sources) {
    assert(`${post.slug}: source listed ${s.id}`, flat.includes(squash(s.label)));
    if (s.linked) assert(`${post.slug}: source URL printed ${s.id}`, flat.includes(squash(s.url)));
    else assert(`${post.slug}: unlinked owner source has no URL ${s.id}`, !flat.includes(squash(s.url)));
  }
  if (post.dataset) for (const ext of ["json", "csv"]) assert(`${post.slug}: dataset ${ext} URL`, flat.includes(`${site}/data/${post.slug}.${ext}`));
  // No lack disclaimer in the PDF: a missing fact is a blank cell, explained once in the disclosure.
  const lack = text.match(/.{0,60}\b(not\s+verified|not\s+stated|not\s+published|no\s+record|not\s+checked)\b.{0,30}/i);
  assert(`${post.slug}: no lack phrase in PDF text`, !lack, lack?.[0]);
  assert(`${post.slug}: no hub-meta in PDF text`, !hubMeta.test(text), text.match(hubMeta)?.[0]);
  // "best", "#1", "winner" or ratings appear in the PDF only where the article itself uses the word.
  for (const w of new Set((text.match(new RegExp(banned.source, "gi")) ?? []).map((x) => x.toLowerCase())))
    assert(`${post.slug}: "${w}" only as in the article`, JSON.stringify(raw.build()).toLowerCase().includes(w));
  assert(`${post.slug}: footer on every page`, (text.match(/Page \d+ of \d+/g)?.length ?? 0) === entry.pages);
  const titles = (items: Array<{ title: string; items: unknown[] }>): string[] => items.flatMap((i) => [i.title, ...titles(i.items as typeof items)]);
  assert(`${post.slug}: outline has no Disclosure section`, !titles(outline as never).some((x) => /Disclosure/.test(x)));
  assert(`${post.slug}: outline has the sections`, ["Key findings", "Tables", "Sources"].every((t) => titles(outline as never).some((x) => x.includes(t))), titles(outline as never).join(" | "));
  // Every charted value is a token printed in the article's table.
  for (const c of m.charts)
    for (const s of c.series) for (const p of s.points) assert(`${post.slug}: chart value ${p!.label} is in the article`, JSON.stringify(post.blocks).includes(p!.label.replace(/^(up to|about) /i, "")));

  // Article link (SSR) and JSON-LD.
  const html = renderToStaticMarkup(<BlogPostView post={post} />);
  const linkHtml = `href="${reportPath(post.slug)}"`;
  assert(`${post.slug}: article links the PDF`, html.includes(linkHtml) && html.includes(reportLinkText(entry.pages)));
  const headerEnd = html.indexOf("</header>");
  assert(`${post.slug}: PDF link under the lead`, html.indexOf(linkHtml) > 0 && html.indexOf(linkHtml) < headerEnd);
  if (post.dataset) assert(`${post.slug}: PDF link at the dataset line`, html.split(linkHtml).length - 1 === 2);
  const graph = postJsonLd(post)["@graph"] as Array<Record<string, unknown>>;
  const enc = graph.find((n) => n["@type"] === "Article")?.encoding as Record<string, string> | undefined;
  assert(
    `${post.slug}: Article encoding MediaObject`,
    enc?.["@type"] === "MediaObject" && enc.encodingFormat === "application/pdf" && enc.contentUrl === `${site}${reportPath(post.slug)}` && enc.name === `${post.title} (PDF report)`
  );
  const ds = graph.find((n) => n["@type"] === "Dataset") as { distribution?: Array<Record<string, string>> } | undefined;
  if (post.dataset) assert(`${post.slug}: Dataset lists the PDF`, Boolean(ds?.distribution?.some((d) => d.encodingFormat === "application/pdf" && d.contentUrl === `${site}${reportPath(post.slug)}`)));
}

// Canonical header (config) for every PDF path.
const rule = reportHeaders()[0];
const header = (key: string) => rule.headers.find((h) => h.key === key)?.value;
assert("headers(): /reports/:slug.pdf", rule.source === "/reports/:slug.pdf");
assert("headers(): Link canonical to the article", header("Link") === `<${site}/blog/:slug>; rel="canonical"`);
assert("headers(): Content-Type application/pdf", header("Content-Type") === "application/pdf");

// Built output, when present: the header rule made it into the routes manifest, and the pages carry link + encoding.
if (existsSync(".next/routes-manifest.json")) {
  const routes = JSON.parse(readFileSync(".next/routes-manifest.json", "utf8")) as { headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }> };
  const built = routes.headers.find((h) => h.source === "/reports/:slug.pdf");
  assert("build: canonical header rule in routes-manifest", Boolean(built?.headers.some((h) => h.key === "Link" && h.value.includes('rel="canonical"'))));
  for (const p of approved) {
    const f = join(".next/server/app/blog", `${p.slug}.html`);
    if (!existsSync(f)) {
      assert(`build: ${p.slug}.html exists`, false);
      continue;
    }
    const html = readFileSync(f, "utf8");
    assert(`build: ${p.slug} links the PDF`, html.includes(`href="${reportPath(p.slug)}"`));
    const at = html.indexOf('"encoding":{"@type":"MediaObject"');
    assert(`build: ${p.slug} encoding within the first 32KB`, at > 0 && Buffer.byteLength(html.slice(0, at)) < 32768, String(at));
  }
} else console.warn("WARN: no .next build; built-output checks skipped (run npm run build first)");

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
