/**
 * npm run build:pdfs — renders the branded PDF report of every approved post into public/reports/<slug>.pdf and
 * writes data/reports-manifest.json (slug, page count, bytes, sha256). Drafts get no PDF. The print template is fed
 * by lib/blog/report.ts, which reads the same blocks, sources and dataset the article renders.
 *
 * Needs Google Chrome (system install); the generated PDFs are committed so deploys don't need it.
 * CHROME_PATH overrides the browser path.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PDFDocument, PDFName } from "pdf-lib";
import { chromium } from "playwright-core";
import { fmtDate } from "../lib/blog/facts";
import { listPosts } from "../lib/blog/posts";
import { buildReportModel, inlineParts, sourceLine, type ReportChart, type ReportModel, type SourceRef } from "../lib/blog/report";
import { reportPath } from "../lib/blog/report-path";
import type { BlogBlock } from "../lib/blog/types";

const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OUT_DIR = join("public", "reports");
const MANIFEST = join("data", "reports-manifest.json");

/* Brand, from styles/tokens.css. Series colours: the site's --secondary blue first, then a validated categorical order. */
const C = { primary: "#004a99", ink: "#0b1c30", muted: "#45464d", outline: "#e2e8f0", axis: "#76777d", tint: "#eff4ff" };
const SERIES = ["#2563eb", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#6250d6"];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Inline markup to HTML: links stay links (owner links are already plain text on posts without linkOwner). */
function inline(text: string): string {
  return inlineParts(text)
    .map((p) => (p.kind === "link" ? `<a href="${esc(p.href)}">${esc(p.text)}</a>` : p.kind === "bold" ? `<strong>${esc(p.text)}</strong>` : esc(p.text)))
    .join("");
}

const sourceItem = (s: SourceRef) =>
  s.url ? `<a href="${esc(s.url)}">${esc(s.label)}</a>, checked ${fmtDate(s.checked)}` : `${esc(s.label)}, checked ${fmtDate(s.checked)}`;

const sourcesInline = (refs: SourceRef[]) => refs.map(sourceItem).join("; ");

/* ------------------------------------------------------------------ charts (inline SVG, vector) */

const CHAR_W = 4.9; // average Inter advance at 9px, for wrapping labels
function wrap(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line && (line + " " + word).length > maxChars) {
      lines.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}

function chartSvg(chart: ReportChart): string {
  const W = 690;
  const labelW = 200;
  const valueW = 92;
  const plotX = labelW + 8;
  const plotW = W - plotX - valueW;
  const nS = chart.series.length;
  const barH = nS > 3 ? 9 : 12;
  const barGap = 2;
  const rowGap = 10;
  const lineH = 11;
  const max = Math.max(...chart.series.flatMap((s) => s.points.map((p) => p!.value)));
  const parts: string[] = [];
  let y = 0;

  // Legend (always present for 2+ series), one entry per line when names are long.
  if (nS > 1) {
    const long = chart.series.some((s) => s.name.length > 34);
    let x = 0;
    chart.series.forEach((s, k) => {
      const w = 16 + s.name.length * CHAR_W + 18;
      if (long || x + w > W) {
        if (x > 0) y += 14;
        x = 0;
      }
      parts.push(`<rect x="${x}" y="${y + 1}" width="10" height="10" rx="2" fill="${SERIES[k]}"/>`);
      parts.push(`<text x="${x + 15}" y="${y + 10}" class="lg">${esc(s.name)}</text>`);
      x += long ? W : w;
    });
    y += 24;
  }

  parts.push(`<text x="0" y="${y + 9}" class="hd">${esc(chart.categoryHeader)}</text>`);
  y += 18;
  const top = y;
  chart.categories.forEach((cat, r) => {
    const lines = wrap(cat, Math.floor(labelW / CHAR_W));
    const barsH = nS * barH + (nS - 1) * barGap;
    const rowH = Math.max(barsH, lines.length * lineH);
    const labelY = y + rowH / 2 - (lines.length * lineH) / 2 + 8;
    parts.push(`<text x="0" y="${labelY}" class="cat">${lines.map((l, i) => `<tspan x="0" dy="${i ? lineH : 0}">${esc(l)}</tspan>`).join("")}</text>`);
    const by0 = y + (rowH - barsH) / 2;
    chart.series.forEach((s, k) => {
      const p = s.points[r]!;
      const w = max > 0 ? (p.value / max) * plotW : 0;
      const by = by0 + k * (barH + barGap);
      // Bar anchored at the baseline, 4px rounded data end (right side only).
      const rr = Math.min(4, w / 2, barH / 2);
      if (w > 0)
        parts.push(
          `<path d="M${plotX} ${by} H${plotX + w - rr} Q${plotX + w} ${by} ${plotX + w} ${by + rr} V${by + barH - rr} Q${plotX + w} ${by + barH} ${plotX + w - rr} ${by + barH} H${plotX} Z" fill="${SERIES[k]}"/>`
        );
      parts.push(`<text x="${plotX + w + 4}" y="${by + barH / 2 + 3.2}" class="val">${esc(p.label)}</text>`);
    });
    y += rowH + rowGap;
    if (r < chart.categories.length - 1) parts.push(`<line x1="0" x2="${W}" y1="${y - rowGap / 2}" y2="${y - rowGap / 2}" stroke="${C.outline}" stroke-width="0.6"/>`);
  });
  const bottom = y - rowGap + 4;
  parts.push(`<line x1="${plotX}" x2="${plotX}" y1="${top - 4}" y2="${bottom}" stroke="${C.axis}" stroke-width="1"/>`);
  parts.push(`<line x1="${plotX}" x2="${plotX + plotW}" y1="${bottom}" y2="${bottom}" stroke="${C.axis}" stroke-width="1"/>`);
  parts.push(`<text x="${plotX}" y="${bottom + 11}" class="tick" text-anchor="middle">0</text>`);
  parts.push(`<text x="${plotX + plotW / 2}" y="${bottom + 26}" class="ax" text-anchor="middle">${esc(chart.axis)}</text>`);
  const H = bottom + 32;
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(chart.title)}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><title>${esc(chart.title)}</title>${parts.join("")}</svg>`;
}

/* ------------------------------------------------------------------ template */

function blockHtml(b: BlogBlock): string {
  if (b.type === "p") return `<p>${inline(b.text)}</p>`;
  if (b.type === "list") {
    const tag = b.ordered ? "ol" : "ul";
    return `<${tag}>${b.items.map((i) => `<li>${inline(i)}</li>`).join("")}</${tag}>`;
  }
  return "";
}

function tableHtml(t: ReportModel["tables"][number], n: number): string {
  const head = t.columns.map((c) => `<th scope="col">${esc(c)}</th>`).join("");
  const rows = t.rows
    .map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${inline(c)}</th>` : `<td${c.startsWith("Not verified") ? ' class="nv"' : ""}>${inline(c)}</td>`)).join("")}</tr>`)
    .join("");
  return `<section class="tbl">
  <h3>Table ${n}: ${esc(t.heading)}</h3>
  <table><caption>${inline(t.caption)}</caption><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>
  ${t.sources.length ? `<p class="src"><strong>Sources:</strong> ${sourcesInline(t.sources)}</p>` : ""}
</section>`;
}

function chartHtml(c: ReportChart, n: number): string {
  const omitted = c.omitted.length ? ` Rows not charted because the table gives no single amount for them (see Table ${c.tableNumber}): ${c.omitted.map(esc).join("; ")}.` : "";
  return `<figure class="chart">
  <h3>Chart ${n}: ${esc(c.title)}</h3>
  ${chartSvg(c)}
  <figcaption>Values exactly as printed in Table ${c.tableNumber} of the article (${esc(c.tableCaption.split(/(?<=\.)\s/)[0].replace(/\.$/, ""))}).${omitted} ${
    c.sources.length ? `<strong>Sources:</strong> ${sourcesInline(c.sources)}.` : ""
  }</figcaption>
</figure>`;
}

function fontFaces(): string {
  const dir = join("node_modules", "@fontsource", "inter", "files");
  return [400, 600, 700]
    .flatMap((w) =>
      ["latin", "latin-ext"].map((sub) => {
        const b64 = readFileSync(join(dir, `inter-${sub}-${w}-normal.woff2`)).toString("base64");
        return `@font-face{font-family:"Inter";font-style:normal;font-weight:${w};src:url(data:font/woff2;base64,${b64}) format("woff2");}`;
      })
    )
    .join("\n");
}

function html(m: ReportModel, fonts: string, logo: string): string {
  const meta = `Published ${fmtDate(m.datePublished)} · Updated ${fmtDate(m.dateModified)} · <a href="${esc(m.articleUrl)}">${esc(m.articleUrl)}</a>`;
  const findings = m.findings
    .map((f) => `<li><p>${esc(f.text)}</p><p class="src">${f.sources.length ? `<strong>Source:</strong> ${sourcesInline(f.sources)}` : `<strong>Source:</strong> listed under Sources (sources last checked ${fmtDate(m.dateModified)})`}</p></li>`)
    .join("");
  let section = 1;
  const h = (title: string) => `<h2>${section++}. ${esc(title)}</h2>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>${esc(m.title)}</title>
<meta name="author" content="${esc(m.siteName)}">
<meta name="description" content="${esc(m.subject)}">
<meta name="keywords" content="${esc(m.keywords.join(", "))}">
<style>
${fonts}
@page { size: Letter; margin: 0.6in 0.6in 0.75in 0.6in; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font-family: "Inter", Helvetica, Arial, sans-serif; color: ${C.ink}; font-size: 10pt; line-height: 1.45; }
a { color: ${C.primary}; text-decoration: underline; overflow-wrap: anywhere; }
.cover { height: 9.4in; display: flex; flex-direction: column; break-after: page; }
.cover .band { background: ${C.primary}; height: 10px; border-radius: 4px; margin: 0 0 28px; }
.cover img { width: 190px; height: auto; margin-bottom: 40px; }
.cover .kicker { text-transform: uppercase; letter-spacing: .08em; font-size: 8.5pt; font-weight: 600; color: ${C.primary}; margin: 0 0 10px; }
.cover h1 { font-size: 24pt; line-height: 1.2; margin: 0 0 22px; font-weight: 700; }
.cover .lead { font-size: 12pt; line-height: 1.55; margin: 0 0 22px; }
.cover .meta { font-size: 9pt; color: ${C.muted}; margin-top: auto; border-top: 1px solid ${C.outline}; padding-top: 10px; }
h2 { font-size: 15pt; color: ${C.primary}; margin: 0 0 10px; padding-bottom: 4px; border-bottom: 2px solid ${C.primary}; break-after: avoid; }
h2.newpage { break-before: page; }
h2.charts { margin-top: 26px; }
h3 { font-size: 10.5pt; margin: 18px 0 6px; break-after: avoid; }
p { margin: 0 0 8px; }
ul, ol { margin: 0 0 8px; padding-left: 18px; }
li { margin-bottom: 4px; }
.findings { list-style: none; padding: 0; }
.findings li { border-left: 3px solid ${C.primary}; background: ${C.tint}; padding: 8px 12px; margin-bottom: 10px; break-inside: avoid; }
.findings li p:first-child { font-weight: 600; }
.src { font-size: 8.5pt; color: ${C.muted}; }
figure.chart { margin: 0 0 18px; break-inside: avoid; }
figure.chart svg { display: block; margin: 6px 0; }
figure.chart svg text { font-family: "Inter", Helvetica, Arial, sans-serif; fill: ${C.ink}; }
svg .cat, svg .lg { font-size: 9px; }
svg .hd { font-size: 9px; font-weight: 600; fill: ${C.muted}; }
svg .val { font-size: 8.5px; font-weight: 600; }
svg .tick { font-size: 8px; fill: ${C.muted}; }
svg .ax { font-size: 9px; fill: ${C.muted}; }
figcaption { font-size: 8.5pt; color: ${C.muted}; }
.tbl { margin-bottom: 16px; }
table { width: 100%; border-collapse: collapse; font-size: 8pt; line-height: 1.35; }
caption { caption-side: top; text-align: left; font-size: 8.5pt; color: ${C.muted}; margin-bottom: 6px; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
th, td { text-align: left; vertical-align: top; padding: 4px 6px 4px 0; border-bottom: 1px solid ${C.outline}; overflow-wrap: anywhere; }
thead th { border-bottom: 1.5px solid ${C.primary}; font-weight: 600; }
tbody th { font-weight: 600; }
td.nv { color: ${C.muted}; }
.sources li { font-size: 9pt; }
.disclosure { break-inside: avoid; margin-top: 18px; padding: 12px 14px; border: 1px solid ${C.outline}; border-radius: 8px; background: ${C.tint}; font-size: 9.5pt; }
.ds dt { font-weight: 600; margin-top: 6px; }
.ds dd { margin: 0 0 4px; }
</style></head>
<body>
<section class="cover">
  <div class="band"></div>
  <img src="${logo}" alt="${esc(m.siteName)}">
  <p class="kicker">${esc(m.siteName)} report</p>
  <h1>${esc(m.title)}</h1>
  <p class="lead">${inline(m.lead)}</p>
  <p class="meta">${meta}</p>
</section>

${h("Key findings")}
<ul class="findings">${findings}</ul>

${m.charts.length ? `<h2 class="charts">${section++}. Charts</h2>${m.charts.map((c, i) => chartHtml(c, i + 1)).join("")}` : ""}

<h2 class="newpage">${section++}. Tables</h2>
${m.tables.map((t, i) => tableHtml(t, i + 1)).join("")}

${
  m.method.length || m.dataset
    ? `<h2 class="newpage">${section++}. Method, sample frame and limits</h2>
${m.method.map((s) => `<h3>${esc(s.heading)}</h3>${s.blocks.map(blockHtml).join("")}`).join("")}
${
  m.dataset
    ? `<h3>Dataset method</h3><p>${esc(m.dataset.method)}</p><h3>Sample frame</h3><p>${esc(m.dataset.sampleFrame)}</p><p>${esc(m.dataset.description)}</p>`
    : ""
}`
    : ""
}

<h2 class="newpage">${section++}. Sources</h2>
<ul class="sources">${m.sources.map((s) => `<li>${sourceItem(s)}${s.url ? `<br><span class="src">${esc(s.url)}</span>` : ""}</li>`).join("")}</ul>

${
  m.dataset
    ? `${h("Dataset")}
<dl class="ds">
  <dt>${esc(m.dataset.title)}</dt><dd>${m.dataset.n.toLocaleString("en-US")} rows summarised · ${esc(m.dataset.license)} · updated ${fmtDate(m.dataset.dateModified)}</dd>
  <dt>JSON</dt><dd><a href="${esc(m.dataset.jsonUrl)}">${esc(m.dataset.jsonUrl)}</a></dd>
  <dt>CSV</dt><dd><a href="${esc(m.dataset.csvUrl)}">${esc(m.dataset.csvUrl)}</a></dd>
  <dt>Columns</dt><dd>${m.dataset.columns.map((c) => `${esc(c.name)} (${esc(c.unit)}): ${esc(c.definition)}`).join("<br>")}</dd>
</dl>`
    : ""
}

<h2>${section++}. Disclosure</h2>
<div class="disclosure" aria-label="Ownership disclosure"><strong>Disclosure:</strong> ${esc(m.disclosure)}</div>
</body></html>`;
}

function footer(m: ReportModel): string {
  return `<div style="font-family:Helvetica,Arial,sans-serif;font-size:7.5px;color:${C.muted};width:100%;padding:0 0.6in;display:flex;justify-content:space-between;gap:12px;">
<span>${esc(m.siteName)}</span><span>${esc(m.articleUrl)}</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`;
}

const isoDate = (d: string) => new Date(`${d}T00:00:00Z`);

async function main() {
  const posts = listPosts(false).filter((p) => p.status === "approved");
  mkdirSync(OUT_DIR, { recursive: true });
  // Drop PDFs of posts that are no longer approved.
  for (const f of readdirSync(OUT_DIR)) if (f.endsWith(".pdf") && !posts.some((p) => `${p.slug}.pdf` === f)) rmSync(join(OUT_DIR, f));

  const fonts = fontFaces();
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage();
  // The site's wordmark (NameMog_transparent.png, 1381x349), downscaled to 3x its 190px print width to keep each PDF small.
  const logoFull = `data:image/png;base64,${readFileSync("NameMog_transparent.png").toString("base64")}`;
  const logo = await page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 570;
    canvas.height = Math.round((570 * img.height) / img.width);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  }, logoFull);
  const entries = [];
  try {
    for (const post of posts) {
      const m = buildReportModel(post.slug);
      await page.setContent(html(m, fonts, logo), { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      const pdf = await page.pdf({
        format: "Letter",
        printBackground: true,
        tagged: true,
        outline: true,
        preferCSSPageSize: true,
        displayHeaderFooter: true,
        headerTemplate: "<span></span>",
        footerTemplate: footer(m),
      });
      // Document metadata from the post (Chrome sets only the title).
      const doc = await PDFDocument.load(pdf, { updateMetadata: false });
      doc.setTitle(m.title, { showInWindowTitleBar: true });
      doc.setAuthor(m.siteName);
      doc.setSubject(m.subject);
      doc.setKeywords([m.keywords.join(", ")]);
      doc.setCreator(m.siteName);
      doc.setProducer(`${m.siteName} build:pdfs (Chrome, pdf-lib)`);
      doc.setCreationDate(isoDate(m.datePublished));
      doc.setModificationDate(isoDate(m.dateModified));
      doc.setLanguage("en");
      doc.catalog.set(PDFName.of("PageMode"), PDFName.of("UseOutlines"));
      const bytes = await doc.save({ useObjectStreams: false });
      const file = join("public", reportPath(post.slug));
      writeFileSync(file, bytes);
      const entry = { slug: post.slug, path: reportPath(post.slug), pages: doc.getPageCount(), bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") };
      entries.push(entry);
      console.log(`${entry.path}  ${entry.pages} pages  ${entry.bytes} bytes`);
    }
  } finally {
    await browser.close();
  }
  writeFileSync(MANIFEST, JSON.stringify({ reports: entries }, null, 1) + "\n");
  console.log(`\n${entries.length} PDFs, manifest ${MANIFEST}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
