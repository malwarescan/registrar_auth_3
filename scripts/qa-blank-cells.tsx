/**
 * npm run qa:blank-cells — TAGS-SPEC rule 4: no table cell prints "Not verified", "Not listed", "Not stated",
 * "No record", "Not published" or similar filler. A missing fact is a blank cell, and /methodology says once
 * what a blank cell means.
 *
 * Checks every table the site renders: blog posts (HTML blocks, .md twins, PDF report tables), answers (.md twins),
 * guides (.md twins), and, when a production build exists, every <td> in the prerendered HTML and every
 * markdown table in the prerendered route bodies. Verbatim quotes (<q>, <blockquote>) are left out of the check.
 *
 * Prose too: no page, FAQ, meta description, JSON-LD block, .md twin or PDF text says a company's fee or term is
 * "Not verified", "Not stated", "Not published", "No record" or "Not checked". Allowed: verbatim quotes and the one
 * methodology line (BLANK_CELL_NOTE).
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { ANSWERS } from "../lib/answers/answers";
import { answerToMarkdown } from "../lib/answers/render";
import { BLANK_CELL_NOTE, CELL_FILLER_ANYWHERE, blankCell } from "../lib/blank-cell";
import { BLOG_POSTS, renderPost } from "../lib/blog/posts";
import { postToMarkdown } from "../lib/blog/render";
import { buildReportModel } from "../lib/blog/report";
import { GUIDES } from "../lib/guides/guides";
import { guideToMarkdown, hasMarkdown } from "../lib/guides/markdown";

let passed = 0;
let failed = 0;
function assert(name: string, condition: boolean, detail?: string) {
  if (condition) passed += 1;
  else {
    console.error(`FAIL: ${name}${detail ? ` — ${detail}` : ""}`);
    failed += 1;
  }
}

/** Data cells of every markdown table (the first column is the row label). */
export function markdownCells(md: string): string[] {
  return md
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("|") && l.endsWith("|") && !/^\|[\s:|-]+\|$/.test(l))
    .flatMap((l) =>
      l
        .slice(1, -1)
        .split(/(?<!\\)\|/)
        .slice(1)
        .map((c) => c.trim())
    );
}

/** Text of every <td>, verbatim quotes removed. */
export function htmlCells(html: string): string[] {
  return [...html.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((m) =>
    m[1]
      .replace(/<(q|blockquote)\b[\s\S]*?<\/\1>/gi, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&#x27;|&#39;/g, "'")
      .replace(/&quot;/g, '"')
  );
}

/** Lack phrases that must not appear in body prose either. */
export const PROSE_LACK = /\b(not verified|not stated|not published|no record|not checked|unverified)\b/i;

/** A "quote" that is only the lack phrase itself is our wording, not a source's, so it is still checked. */
const BARE_PHRASE = new RegExp(`^\\s*${PROSE_LACK.source}\\s*[.)]?\\s*$`, "i");

/** Visible text plus meta content and JSON-LD of an HTML page; app scripts, styles and verbatim quotes removed. */
export function htmlProse(html: string): string {
  const meta = [...html.matchAll(/<meta\b[^>]*content="([^"]*)"/gi)].map((m) => m[1]).join(" \n ");
  const ld = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join(" \n ");
  const body = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<(q|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi, (all, _t, inner) => (BARE_PHRASE.test(inner) ? all : " "))
    .replace(/<[^>]+>/g, " ");
  return [body, meta, ld].join(" \n ").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');
}

/** Markdown or plain text with quoted passages ("…", > blocks) removed. */
export function textProse(text: string): string {
  return text
    .split("\n")
    .filter((l) => !l.trim().startsWith(">"))
    .join("\n")
    .replace(/[“"]([^”"\n]*)[”"]/g, (all, inner) => (BARE_PHRASE.test(inner) ? all : " "));
}

/** Every string inside a value (the PDF report model), one per line. */
const strings = (v: unknown): string[] =>
  typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === "object" ? Object.values(v).flatMap(strings) : [];

/** Fetch-block and "a company didn't say" wording (owner, 2026-12-14): pages state only what sources say. */
export const FETCH_LACK = /\b(HTTP 403|HTTP 503|bot challenge|refused (?:our|the) request|could not (?:verify|check)|not bypassed|returned HTTP|did not load|didn't load|(?:did not|didn't) respond to our|without saying|doesn't say|does not say|does not state|not on this page|state no time|neither page says|returned no text)\b/i;

const checkProse = (where: string, text: string) => {
  const t = text.split(BLANK_CELL_NOTE).join(" ");
  const hits = [...t.matchAll(new RegExp(`.{0,80}${PROSE_LACK.source}.{0,40}`, "gi"))].map((m) => m[0].replace(/\s+/g, " "));
  assert(`${where}: no lack phrase in prose`, hits.length === 0, hits.join(" || "));
  const fetch = [...t.matchAll(new RegExp(`.{0,80}${FETCH_LACK.source}.{0,40}`, "gi"))].map((m) => m[0].replace(/\s+/g, " "));
  assert(`${where}: no fetch-block or did-not-say wording`, fetch.length === 0, fetch.join(" || "));
};

const check = (where: string, cells: string[]) => {
  const bad = cells.filter((c) => CELL_FILLER_ANYWHERE.test(c));
  assert(`${where}: no filler in table cells`, bad.length === 0, bad.slice(0, 3).join(" | "));
};

/* The rule itself. */
for (const f of ["Not verified", "Not verified (HTTP 403)", "not listed", "Not stated", "No record", "Not published", "Unknown"])
  assert(`blankCell blanks "${f}"`, blankCell(f) === "");
for (const v of ["7.5%", "✓", "None", "$19.99 consultative fee"]) assert(`blankCell keeps "${v}"`, blankCell(v) === v);
assert("the test sees filler", markdownCells("| a | b |\n| --- | --- |\n| X | Not verified |").some((c) => CELL_FILLER_ANYWHERE.test(c)));
assert("a quoted bare lack phrase is still caught", PROSE_LACK.test(textProse('those cells stay "Not verified".')));
assert("the prose test sees a lack phrase", PROSE_LACK.test(htmlProse("<p>Sedo's minimum is Not verified.</p>")));
assert("the prose test sees FAQ JSON-LD", PROSE_LACK.test(htmlProse('<script type="application/ld+json">{"text":"fees not stated"}</script>')));
assert("the prose test sees meta descriptions", PROSE_LACK.test(htmlProse('<meta name="description" content="terms Not verified"/>')));
assert("prose quotes are left out", !PROSE_LACK.test(htmlProse("<p>It says <q>not published yet</q>.</p>")) && !PROSE_LACK.test(textProse('It says "not published yet".')));
assert("the prose test sees fetch-block wording", FETCH_LACK.test(htmlProse("<p>GoDaddy's page returned HTTP 403 (bot challenge).</p>")) && FETCH_LACK.test(textProse("a range without saying when 3% applies")));
assert("quotes are left out", htmlCells('<td><q>not verified by us</q> 5%</td>').every((c) => !CELL_FILLER_ANYWHERE.test(c)));

/* Methodology states the meaning of a blank cell, once. */
const method = readFileSync(join("app", "(en)", "methodology", "page.tsx"), "utf8");
assert("methodology prints the blank-cell note", method.includes("{BLANK_CELL_NOTE}"));
assert("blank-cell note wording", BLANK_CELL_NOTE === "A blank cell means no source we could read states it.");

/* Blog: rendered blocks, .md twin and PDF report tables, drafts included. */
for (const raw of BLOG_POSTS) {
  const post = renderPost(raw);
  const tables = post.blocks.filter((b) => b.type === "table");
  check(`blog ${post.slug} (HTML)`, tables.flatMap((t) => t.rows.flatMap((r) => r.slice(1))));
  check(`blog ${post.slug} (.md)`, markdownCells(postToMarkdown(post)));
  if (raw.status === "approved") {
    check(`blog ${post.slug} (PDF)`, buildReportModel(post.slug).tables.flatMap((t) => t.rows.flatMap((r) => r.slice(1))));
    checkProse(`blog ${post.slug} (.md)`, textProse(postToMarkdown(post)));
    checkProse(`blog ${post.slug} (PDF)`, textProse(strings(buildReportModel(post.slug)).join("\n")));
  }
}

/* Answers and guides: the .md twins share the page's cell rendering. */
for (const a of ANSWERS) {
  check(`answers ${a.slug} (.md)`, markdownCells(answerToMarkdown(a)));
  checkProse(`answers ${a.slug} (.md)`, textProse(answerToMarkdown(a)));
}
for (const g of GUIDES.filter(hasMarkdown)) {
  check(`guides ${g.slug} (.md)`, markdownCells(guideToMarkdown(g)));
  checkProse(`guides ${g.slug} (.md)`, textProse(guideToMarkdown(g)));
}

/* Production build, when present: every prerendered page and route body. */
const ROOT = join(".next", "server", "app");
if (existsSync(ROOT)) {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (f.endsWith(".html") || f.endsWith(".body")) files.push(p);
    }
  };
  walk(ROOT);
  assert("build has pages", files.length > 20, String(files.length));
  for (const f of files) {
    const text = readFileSync(f, "utf8");
    check(f, f.endsWith(".html") ? htmlCells(text) : markdownCells(text));
    checkProse(f, f.endsWith(".html") ? htmlProse(text) : textProse(text));
  }
} else console.warn("WARN: no .next build; built-HTML cell gates skipped");

console.log(`qa-blank-cells: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
