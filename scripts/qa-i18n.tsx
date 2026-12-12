/**
 * Localization gates, part 1 (no build needed): npm run qa:i18n
 * Plan: citations/i18n-2026-12-11/PLAN.md §2.12. Catalogs keep every placeholder, number and tag of their
 * English key; chrome messages exist in every locale with the same arguments; the ownership line and the
 * translation note are the per-locale constants; every enabled page, its metadata, its JSON-LD and its
 * Markdown mirror render with zero untranslated keys; Markdown keeps the English numbers; sitemaps carry
 * the reciprocal hreflang set; llms.txt lists each language root. Part 2 (scripts/qa-i18n-built.ts) checks
 * the built HTML (html lang, canonical, hreflang, English leftovers, digits, tags, quotes, JSON-LD).
 */
import { readFileSync } from "node:fs";
import { ENABLED_ROUTES, LOCALES, LOCALE_INFO, hreflangMap, isEnabled, localizedPath, markdownPathFor, type Locale } from "../lib/i18n/config";
import { CATALOGS, drainMisses } from "../lib/i18n/catalog";
import { MESSAGES } from "../lib/i18n/messages";
import { parseTemplate, signature } from "../lib/i18n/segments";
import { formatUsd } from "../lib/i18n/format";
import { REVIEW_STATUS, NATIVE_REVIEW } from "../lib/i18n/status";
import { englishMarkdown, localizedMarkdown } from "../lib/i18n/markdown";
import { localeSitemapEntries, renderLocaleSitemap } from "../lib/i18n/sitemaps";
import { OPERATOR_DISCLOSURE, OPERATOR_DISCLOSURE_BY_LOCALE, getSiteUrl } from "../lib/site";
import { buildLlmsTxt } from "../lib/llms";
import sitemap from "../app/sitemap";
import { renderLocalePage } from "./i18n-render";
import { localizeJsonLd } from "../lib/i18n/jsonld";

let passed = 0;
let failed = 0;
function assert(name: string, condition: boolean, detail?: string) {
  if (condition) passed += 1;
  else {
    console.error(`FAIL: ${name}${detail ? ` — ${detail}` : ""}`);
    failed += 1;
  }
}

const SITE = getSiteUrl();

/** The translation note every localized page carries (user-specified wording). */
export const FOOTER_NOTE: Record<Locale, string> = {
  es: "Traducido de la página en inglés; los precios, las fechas y las citas se toman de ella sin cambios.",
  "pt-br": "Traduzido da página em inglês; preços, datas e citações são reproduzidos dela sem alterações.",
  de: "Aus der englischen Seite übersetzt; Preise, Datumsangaben und Zitate sind unverändert von dort übernommen.",
};

/** "The best" as a verdict is banned in every language (no superlative verdicts on the hubs). */
const BANNED_SUPERLATIVE: Record<Locale, RegExp> = {
  es: /\b(el|la|los|las) mejor(es)?\b/i,
  "pt-br": /\b(o|a|os|as) melhor(es)?\b/i,
  de: /\b(der|die|das|den|dem|des) beste[nrms]?\b/i,
};

/** TAGS-SPEC rule 4: no lack disclaimers ("doesn't offer", "lacks", "not available") in any language. */
const LACK: Record<Locale, RegExp> = {
  es: /\b(carece|carecen|no ofrece|no ofrecen|no disponible|no está disponible)\b/i,
  "pt-br": /\b(carece|carecem|não oferece|não oferecem|não disponível|indisponível|não está disponível)\b/i,
  de: /\b(fehlt|fehlen|bietet kein\w*|bieten kein\w*|nicht verfügbar)\b/i,
};

/** A review claim the pages must never make (only an AI editorial review has been done). */
const REVIEW_CLAIM = /native|nativ|human|humano|humana|menschlich|maschinell|automática|automatic|revisad[oa] por|revisão por|geprüft von|Muttersprach/i;

// 1. Catalogs.
const keysets = LOCALES.map((locale) => Object.keys(CATALOGS[locale]).sort().join("\n"));
assert("catalogs: every locale covers the same keys", new Set(keysets).size === 1);
for (const locale of LOCALES) {
  const problems: string[] = [];
  for (const [key, value] of Object.entries(CATALOGS[locale])) {
    if (!value.trim()) problems.push(`empty: ${key}`);
    if (signature(key) !== signature(value)) problems.push(`placeholders: ${key} → ${value}`);
    try {
      parseTemplate(value);
    } catch (error) {
      problems.push(String(error));
    }
    if (BANNED_SUPERLATIVE[locale].test(value)) problems.push(`superlative: ${value}`);
    if (LACK[locale].test(value)) problems.push(`lack wording: ${value}`);
    const digits = (s: string) => (s.replace(/\{[a-z]+\d+\}|<\/?g\d+>/g, "").match(/\d+/g) ?? []).sort().join(",");
    if (digits(key) !== digits(value)) problems.push(`hand-written number: ${key} → ${value}`);
    if (/\$\s?\d|\d\s?\$|US\$/.test(value)) problems.push(`price written into a translation: ${value}`);
  }
  assert(`catalogs ${locale}: placeholders, parse, numbers, superlatives, lack wording`, problems.length === 0, problems.slice(0, 5).join(" | "));
}

// 2. Ownership line and translation note: one constant per locale, used verbatim.
const OWNER_KEY = "{n0} is run by {n1}. {n2} sells domain registrations and runs the {n3} mentioned in some posts. Every fee, period and capability here, {n4}'s included, comes from the official page listed under Sources with the date it was checked; a blank table cell means no source we could read states it.";
assert("ownership: English constant unchanged", OPERATOR_DISCLOSURE_BY_LOCALE.en === OPERATOR_DISCLOSURE && OPERATOR_DISCLOSURE === "NameMog is run by NameSilo.");
for (const locale of LOCALES) {
  assert(`ownership ${locale}: footer message equals the constant`, MESSAGES[locale]["footer.ownership"] === OPERATOR_DISCLOSURE_BY_LOCALE[locale]);
  const closing = CATALOGS[locale][OWNER_KEY] ?? "";
  const ownSentence = closing.replace("{n0}", "NameMog").replace("{n1}", "NameSilo");
  assert(`ownership ${locale}: blog closing disclosure starts with the constant`, ownSentence.startsWith(OPERATOR_DISCLOSURE_BY_LOCALE[locale]), ownSentence.slice(0, 80));
  assert(`translation note ${locale}: exact wording`, MESSAGES[locale]["i18n.footerNote"] === FOOTER_NOTE[locale]);
  for (const [id, value] of Object.entries(MESSAGES[locale])) {
    if (REVIEW_CLAIM.test(value)) assert(`messages ${locale}: no review claim in ${id}`, false, value);
  }
}
assert("review status: AI editorial review, native review pending", REVIEW_STATUS === "AI editorial review" && LOCALES.every((l) => NATIVE_REVIEW[l] === "pending"));

// 3. Chrome messages: same ids and {arguments} in every locale.
const args = (message: string) => [...message.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
for (const locale of LOCALES) {
  for (const [id, source] of Object.entries(MESSAGES.en)) {
    const value = MESSAGES[locale][id as keyof typeof MESSAGES.en];
    assert(`messages ${locale} ${id}: present, same arguments`, Boolean(value) && args(value) === args(source));
  }
}

// 4. Prices stay USD, locale formatting only.
assert("prices: es format", formatUsd(19.99, "es").replace(/\s/g, " ") === "19,99 US$");
assert("prices: pt-BR format", formatUsd(19.99, "pt-br").replace(/\s/g, " ") === "US$ 19,99");
assert("prices: de format", formatUsd(19.99, "de").replace(/\s/g, " ") === "19,99 $");

// 5. Every enabled page, its metadata and JSON-LD render with zero untranslated keys; Markdown keeps the numbers.
function digitRuns(value: string, locale: Locale | "en"): string[] {
  const ungrouped = locale === "en" ? value.replace(/(\d),(?=\d{3}(?!\d))/g, "$1") : value.replace(/(\d)[.  ](?=\d{3}(?!\d))/g, "$1");
  return (ungrouped.match(/\d+/g) ?? []).sort();
}

async function main() {
  for (const locale of LOCALES) {
    for (const path of ENABLED_ROUTES[locale]) {
      drainMisses();
      const page = await renderLocalePage(locale, path);
      const misses = drainMisses().filter((miss) => miss.locale === locale);
      assert(`${locale} ${path}: no untranslated keys in page, metadata or JSON-LD`, misses.length === 0, misses[0]?.key);
      const meta = page.metadata;
      const own = `${SITE}${localizedPath(path, locale)}`;
      assert(`${locale} ${path}: self-canonical`, meta.alternates?.canonical === own, String(meta.alternates?.canonical));
      const map = hreflangMap(path)!;
      const languages = meta.alternates?.languages as Record<string, string> | undefined;
      assert(
        `${locale} ${path}: full hreflang set with x-default → English`,
        Boolean(languages) && Object.keys(map).every((code) => languages![code] === (map[code] === "/" ? `${SITE}/` : `${SITE}${map[code]}`)) && languages!["x-default"] === (path === "/" ? `${SITE}/` : `${SITE}${path}`)
      );
      assert(`${locale} ${path}: og:locale`, (meta.openGraph as { locale?: string })?.locale === LOCALE_INFO[locale].og);
      const title = typeof meta.title === "string" ? meta.title : (meta.title as { absolute?: string })?.absolute ?? "";
      const bare = title.replace(/ \| NameMog$/, "");
      assert(`${locale} ${path}: title ≤ 60 characters before the site suffix`, bare.length <= 60, `${bare.length}: ${bare}`);
      assert(`${locale} ${path}: meta description ≤ 155 characters`, typeof meta.description === "string" && meta.description.length <= 155, String(meta.description?.length));

      if (markdownPathFor(path)) {
        drainMisses();
        const md = localizedMarkdown(locale, path) ?? "";
        const mdMisses = drainMisses().filter((miss) => miss.locale === locale);
        assert(`${locale} ${path}.md: fully translated`, md.length > 0 && mdMisses.length === 0, mdMisses[0]?.key);
        const en = englishMarkdown(path) ?? "";
        const body = md.replace(/^<!--[\s\S]*?-->\n/, "").replace(/\((Traducción|Tradução|Übersetzung): [^)]*\)/g, "");
        const strip = (value: string) => value.replace(/https?:\/\/\S+/g, "").replace(/\d{4}-\d{2}-\d{2}T[\d:.]+Z/g, "");
        assert(`${locale} ${path}.md: same numbers as English`, digitRuns(strip(en), "en").join(",") === digitRuns(strip(body), locale).join(","));
      }
    }
    // The layout's Organization/WebSite JSON-LD: same @ids, untranslated names, inLanguage untouched on stable nodes.
    drainMisses();
    const org = JSON.stringify(localizeJsonLd({ "@type": "Organization", "@id": `${SITE}/#organization`, name: "NameMog" }, { locale, path: "/" }));
    assert(`${locale}: Organization keeps its @id and name`, org.includes(`"@id":"${SITE}/#organization"`) && org.includes('"name":"NameMog"'));
  }

  // 6. Sitemaps: per-locale files list every enabled page with the reciprocal set; English entries carry the same set.
  for (const locale of LOCALES) {
    const entries = localeSitemapEntries(locale);
    assert(`sitemap ${locale}: every enabled page`, JSON.stringify(entries.map((e) => e.loc)) === JSON.stringify(ENABLED_ROUTES[locale].map((p) => `${SITE}${localizedPath(p, locale)}`)));
    assert(`sitemap ${locale}: self alternate`, entries.every((e) => e.alternates[LOCALE_INFO[locale].hreflang] === e.loc && e.alternates["x-default"] && e.alternates.en));
    assert(`sitemap ${locale}: xhtml namespace`, renderLocaleSitemap(locale).includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
  }
  const english = sitemap();
  for (const path of ENABLED_ROUTES.es) {
    const loc = path === "/" ? `${SITE}/` : `${SITE}${path}`;
    const item = english.find((entry) => entry.url === loc);
    const langs = item?.alternates?.languages as Record<string, string> | undefined;
    assert(`sitemap.xml ${path}: English entry lists every language`, langs?.en === loc && langs?.es === `${SITE}${localizedPath(path, "es")}` && langs?.["pt-BR"] === `${SITE}${localizedPath(path, "pt-br")}` && langs?.de === `${SITE}${localizedPath(path, "de")}`);
  }
  assert("sitemap.xml: pages not enabled carry no cluster", !english.find((e) => e.url.endsWith("/about"))?.alternates && !isEnabled("/about", "es"));
  const robots = readFileSync("app/robots.ts", "utf8");
  assert("robots.txt lists the locale sitemaps", robots.includes("localeSitemapUrls"));

  // 7. llms.txt: one line per language root.
  const llms = buildLlmsTxt();
  for (const locale of LOCALES) assert(`llms.txt lists ${locale}`, llms.includes(`${SITE}${localizedPath("/", locale)}`));

  // 8. No redirect by language, Content-Language on every localized response.
  const config = readFileSync("next.config.ts", "utf8");
  assert("next.config: Content-Language header per locale", config.includes("Content-Language") && config.includes("LOCALE_PREFIXES"));
  assert("no Accept-Language or geo redirect anywhere", !/accept-language|cf-ipcountry|x-vercel-ip-country/i.test(config));

  console.log(`qa-i18n: ${passed} passed, ${failed} failed`);
  if (failed) process.exit(1);
}

main();
