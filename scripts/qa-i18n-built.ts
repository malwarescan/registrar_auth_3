/**
 * Localization gates, part 2, on the production HTML (run after `next build`; the build script runs it):
 * npm run qa:i18n-built. For every enabled page in every locale, against the English page:
 * <html lang>, self-canonical, the full reciprocal hreflang set (the English page carries the same one),
 * og:locale, no English words outside lang="en", the same digit runs (numbers, prices, dates), the same
 * tag slugs, verbatim quotes with a labelled translation, the ownership line and the translation note in
 * the page language, JSON-LD inLanguage / translationOfWork / workTranslation, priceCurrency USD and the
 * same machine prices, and no hard redirect.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ENABLED_ROUTES, LOCALES, LOCALE_INFO, hreflangMap, localizedPath, type Locale } from "../lib/i18n/config";
import { properNouns } from "../lib/i18n/names";
import { MESSAGES } from "../lib/i18n/messages";
import { OPERATOR_DISCLOSURE, OPERATOR_DISCLOSURE_BY_LOCALE, getSiteUrl } from "../lib/site";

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
const SITE = getSiteUrl();
const file = (urlPath: string) => join(ROOT, urlPath === "/" ? "index.html" : `${urlPath.slice(1)}.html`);

/** English-only function words: none of these is a word in Spanish, Portuguese or German. */
const ENGLISH_WORDS = [
  "the", "and", "with", "which", "your", "you", "this", "that", "from", "are", "is", "of", "to", "have", "been",
  "what", "when", "where", "who", "how", "does", "doesn't", "isn't", "can't", "only", "every", "each", "than",
  "lowest", "cheapest", "price", "prices", "renewal", "renewals", "checked", "year", "years", "first", "not", "or",
  "by", "on", "it", "its", "be", "if", "listed", "verified", "they", "their", "after", "before",
];
const ENGLISH_RE = new RegExp(`(?<![\\p{L}\\d'’-])(${ENGLISH_WORDS.join("|")})(?![\\p{L}\\d'’-])`, "giu");

/** Proper nouns, product/plan/policy names and labels that stay English by rule (glossary never_translate). */
const PRODUCT_NAMES = [
  "Pay Link", "Fast Transfer", "Premium Network", "Standard Network", "Premium Marketplace", "Wholesale Marketplace", "Reverse Auctions",
  "Partial Exclusivity Policy", "Domain Transfer Service", "Account Funds", "Wire Transfer", "Sales Balance", "Buy Now", "Domain Marketplace",
  "Account Lock", "Domain Defender", "Domain Privacy", "Custom DNS", "Custom Domain Protection", "NameServer Manager", "Disclosure Request Form",
  "Registration Data Policy", "Registration Data Access Protocol", "Registration Data Request Service", "Expired Registration Recovery Policy",
  "Uniform Domain-Name Dispute-Resolution Policy", "Certificate Transparency", "Contacting Registrants", "Domain Taken? What to Do Next",
  "Lease to Own", "Buy It Now", "client transfer prohibited", "Registrar", "Lookup", "Enterprise", "Standard", "Plus", "Premium", "Basic", "Boost", "Platinum", "Market",
  "CC BY", // licence name (Creative Commons), on dataset download lines
];

const decode = (html: string) =>
  html.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;|&#160;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

function stripElements(html: string, attr: RegExp): string {
  let out = html;
  for (let guard = 0; guard < 20_000; guard += 1) {
    const match = out.match(new RegExp(`<([a-z0-9]+)\\b[^>]*${attr.source}[^>]*>`, "i"));
    if (!match || match.index == null) break;
    const tag = match[1];
    const start = match.index;
    if (match[0].endsWith("/>")) {
      out = out.slice(0, start) + " " + out.slice(start + match[0].length);
      continue;
    }
    let depth = 0;
    const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi");
    re.lastIndex = start;
    let end = out.length;
    for (let m = re.exec(out); m; m = re.exec(out)) {
      if (m[0].endsWith("/>")) continue;
      depth += m[1] ? -1 : 1;
      if (depth === 0) {
        end = m.index + m[0].length;
        break;
      }
    }
    out = out.slice(0, start) + " " + out.slice(end);
  }
  return out;
}

/** The rendered document body without scripts, styles and the hidden RSC payload. */
const body = (html: string) =>
  (html.match(/<body[^>]*>([\s\S]*)<\/body>/)?.[1] ?? html).replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<template[\s\S]*?<\/template>/g, " ");
const text = (html: string) => decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");

function localizedText(html: string) {
  let out = body(html);
  out = stripElements(out, /lang="en"/);
  out = stripElements(out, /data-i18n-translation/);
  out = stripElements(out, /data-language-links/);
  out = stripElements(out, /data-language-banner/);
  out = out.replace(/<code[\s\S]*?<\/code>/g, " ");
  return text(out);
}

function stripAllowed(value: string) {
  let out = value;
  for (const name of [...properNouns(), ...PRODUCT_NAMES].sort((a, b) => b.length - a.length)) out = out.split(name).join(" ");
  return out.replace(/https?:\/\/\S+|[\w.+-]+@[\w.-]+|\b[\w-]+(\.[\w-]+)+\S*|(?<![\w])\.[a-z]{2,}\b/g, " ");
}

function digitRuns(value: string, locale: Locale | "en"): string[] {
  const ungrouped = locale === "en" ? value.replace(/(\d),(?=\d{3}(?!\d))/g, "$1") : value.replace(/(\d)[.  ](?=\d{3}(?!\d))/g, "$1");
  return (ungrouped.match(/\d+/g) ?? []).sort();
}

/** Text to compare numbers on: the page without translation notes, the language links and the banner. */
function comparable(html: string) {
  let out = body(html);
  out = stripElements(out, /data-i18n-translation/);
  out = stripElements(out, /data-language-links/);
  out = stripElements(out, /data-i18n-tool-note/);
  return text(out.replace(/\shref="[^"]*"/g, ""));
}

const attrValues = (html: string, attr: string) => [...body(html).matchAll(new RegExp(`\\s${attr}="([^"]*)"`, "g"))].map((m) => m[1]).sort();

function headLinks(html: string) {
  const head = html.match(/<head>([\s\S]*?)<\/head>/)?.[1] ?? "";
  const canonical = head.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const alternates: Record<string, string> = {};
  for (const m of head.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/g)) alternates[m[1]] = m[2];
  const ogLocale = head.match(/<meta property="og:locale" content="([^"]+)"/)?.[1];
  return { canonical, alternates, ogLocale };
}

function jsonLdNodes(html: string): Array<Record<string, unknown>> {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => {
    const data = JSON.parse(m[1].replace(/\\u003c/g, "<"));
    const list = Array.isArray(data) ? data : [data];
    return list.flatMap((item: Record<string, unknown>) => (item["@graph"] as Array<Record<string, unknown>>) ?? [item]);
  });
}

function allValues(value: unknown, key: string): unknown[] {
  if (Array.isArray(value)) return value.flatMap((item) => allValues(item, key));
  if (!value || typeof value !== "object") return [];
  return Object.entries(value as Record<string, unknown>).flatMap(([k, v]) => [...(k === key ? [v] : []), ...allValues(v, key)]);
}

// Next emits the root canonical/alternate without a trailing slash (as on the English site before i18n).
const abs = (href: string) => (href === "/" ? SITE : `${SITE}${href}`);
const PAGE_TYPES = ["WebPage", "Article", "FAQPage"];

for (const locale of LOCALES) {
  for (const path of ENABLED_ROUTES[locale]) {
    const own = localizedPath(path, locale);
    const enFile = file(path);
    const locFile = file(own);
    if (!existsSync(enFile) || !existsSync(locFile)) {
      assert(`${locale} ${path}: built HTML exists`, false, `${enFile} / ${locFile}`);
      continue;
    }
    const en = readFileSync(enFile, "utf8");
    const loc = readFileSync(locFile, "utf8");
    const at = `${locale} ${path}`;

    // Head.
    assert(`${at}: <html lang="${LOCALE_INFO[locale].htmlLang}">`, loc.includes(`<html lang="${LOCALE_INFO[locale].htmlLang}"`));
    assert(`${at}: English page keeps <html lang="en">`, en.includes('<html lang="en"'));
    const L = headLinks(loc);
    const E = headLinks(en);
    assert(`${at}: self-canonical`, L.canonical === abs(own), L.canonical);
    assert(`${at}: English canonical unchanged`, E.canonical === abs(path), E.canonical);
    const map = Object.fromEntries(Object.entries(hreflangMap(path)!).map(([code, href]) => [code, abs(href)]));
    assert(`${at}: hreflang set (en, es, pt-BR, de, x-default)`, JSON.stringify(L.alternates) === JSON.stringify(map), JSON.stringify(L.alternates));
    assert(`${at}: English page carries the same hreflang set`, JSON.stringify(E.alternates) === JSON.stringify(map), JSON.stringify(E.alternates));
    assert(`${at}: og:locale`, L.ogLocale === LOCALE_INFO[locale].og, L.ogLocale);
    assert(`${at}: no meta refresh or redirect`, !/http-equiv="refresh"|NEXT_REDIRECT/.test(loc));

    // Body language.
    const visible = stripAllowed(localizedText(loc));
    const leftovers = [...visible.matchAll(ENGLISH_RE)].map((m) => m[0]);
    const pos = visible.search(ENGLISH_RE);
    assert(`${at}: no English outside lang="en"`, leftovers.length === 0, `${[...new Set(leftovers)].slice(0, 8).join(", ")} … "${visible.slice(Math.max(0, pos - 80), pos + 80)}"`);
    ENGLISH_RE.lastIndex = 0;
    assert(`${at}: no English-format price ($n)`, !/(?<![A-Z])\$\d/.test(localizedText(loc)));
    assert(`${at}: translation note`, decode(loc).includes(MESSAGES[locale]["i18n.footerNote"]));
    if (decode(en).includes(OPERATOR_DISCLOSURE)) assert(`${at}: ownership line in the page language`, decode(loc).includes(OPERATOR_DISCLOSURE_BY_LOCALE[locale]));

    // Same numbers, tags, quotes.
    const enDigits = digitRuns(comparable(en), "en");
    const locDigits = digitRuns(comparable(loc), locale);
    if (enDigits.join(",") !== locDigits.join(",")) {
      const diff = new Map<string, number>();
      enDigits.forEach((d) => diff.set(d, (diff.get(d) ?? 0) + 1));
      locDigits.forEach((d) => diff.set(d, (diff.get(d) ?? 0) - 1));
      assert(`${at}: same numbers as English`, false, JSON.stringify([...diff].filter(([, n]) => n !== 0).slice(0, 12)));
    } else passed += 1;
    for (const attr of ["data-tag", "data-tags", "data-tone"]) assert(`${at}: ${attr} unchanged`, attrValues(en, attr).join("|") === attrValues(loc, attr).join("|"));
    const quotes = [...loc.matchAll(/<span lang="en" data-verbatim="quote">([\s\S]*?)<\/span>/g)].map((m) => text(m[1]).trim());
    for (const quote of quotes) assert(`${at}: quote verbatim ${quote.slice(0, 40)}`, text(body(en)).includes(quote));
    const notes = (loc.match(/data-i18n-translation/g) ?? []).length;
    assert(`${at}: every quote has a labelled translation`, notes >= quotes.length);
    assert(`${at}: no untranslated fallback`, !loc.includes("data-i18n-missing"));

    // JSON-LD.
    const nodes = jsonLdNodes(loc);
    const enNodes = jsonLdNodes(en);
    const pageNodes = nodes.filter((n) => typeof n["@id"] === "string" && ((n["@id"] as string) === abs(own) || (n["@id"] as string).startsWith(`${abs(own)}#`)) && [n["@type"]].flat().some((t) => PAGE_TYPES.includes(String(t))));
    assert(`${at}: JSON-LD node for the localized URL`, pageNodes.length > 0);
    for (const node of pageNodes) {
      if (node["@type"] === "FAQPage") continue;
      assert(`${at}: ${String(node["@id"])} inLanguage`, node.inLanguage === LOCALE_INFO[locale].hreflang, String(node.inLanguage));
      assert(`${at}: ${String(node["@id"])} translationOfWork`, Boolean((node.translationOfWork as { "@id"?: string })?.["@id"]));
    }
    assert(`${at}: English JSON-LD lists its translations`, enNodes.some((n) => Array.isArray(n.workTranslation) && (n.workTranslation as Array<{ "@id": string }>).some((w) => w["@id"].startsWith(abs(own)))));
    assert(`${at}: priceCurrency USD only`, allValues(nodes, "priceCurrency").every((v) => v === "USD"));
    assert(`${at}: JSON-LD prices unchanged`, JSON.stringify(allValues(nodes, "price")) === JSON.stringify(allValues(enNodes, "price")));
    const datasets = (list: typeof nodes) => list.filter((n) => n["@type"] === "Dataset").map((n) => n.distribution && JSON.stringify(allValues(n.distribution, "contentUrl"))).sort();
    assert(`${at}: Dataset downloads same as English`, JSON.stringify(datasets(nodes)) === JSON.stringify(datasets(enNodes)));
  }
}

// Config-level: Content-Language per locale, no language redirect.
const config = readFileSync("next.config.ts", "utf8");
assert("next.config: Content-Language for /es, /pt-br, /de", config.includes('key: "Content-Language"'));

console.log(`qa-i18n-built: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
