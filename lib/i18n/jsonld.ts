import { getSiteUrl } from "@/lib/site";
import { LOCALE_INFO, enabledLocales, isEnabled, localizedPath, type Locale } from "./config";
import { translatePlain } from "./catalog";

/**
 * JSON-LD for a localized page: translated name/description/FAQ text, inLanguage, the page's own
 * nodes re-identified at the localized URL with translationOfWork → the English node, and links to
 * enabled localized pages. Unchanged: priceCurrency (USD), every number and machine value, entity
 * @ids (Organization, WebSite, registrars, TLDs) and Dataset entities (one per dataset, same @id in
 * every language; only their description is localized, inLanguage lists the page languages).
 */

const TEXT_KEYS = new Set(["name", "headline", "description", "text", "alternativeHeadline", "abstract", "caption", "disambiguatingDescription", "articleSection"]);
const URL_KEYS = new Set(["@id", "url", "item", "mainEntityOfPage", "isBasedOn"]);
const PAGE_TYPES = new Set(["WebPage", "AboutPage", "CollectionPage", "ItemPage", "FAQPage", "QAPage", "Article", "TechArticle", "Report", "ProfilePage", "SearchResultsPage"]);
const DATA_TYPES = new Set(["Dataset", "DataDownload", "DataCatalog"]);
/** Entities that are the same in every language: their @id and url never move. */
const STABLE_TYPES = new Set(["Organization", "WebSite", "Corporation", "ImageObject", "DefinedTermSet", "DefinedTerm"]);
const STABLE_FRAGMENTS = /#(organization|website|logo)$/;

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

function types(node: Record<string, Json>): string[] {
  const value = node["@type"];
  return Array.isArray(value) ? (value as string[]) : typeof value === "string" ? [value] : [];
}

export function localizeJsonLd<T>(data: T, ctx: { locale: Locale; path: string }): T {
  const site = getSiteUrl();
  const englishUrl = ctx.path === "/" ? site : `${site}${ctx.path}`;
  const localUrl = `${site}${localizedPath(ctx.path, ctx.locale)}`;
  const lang = LOCALE_INFO[ctx.locale].hreflang;

  const rewriteUrl = (value: string): string => {
    if (STABLE_FRAGMENTS.test(value)) return value;
    if (value === englishUrl || value === `${englishUrl}/`) return localUrl;
    if (value.startsWith(`${englishUrl}#`)) return `${localUrl}${value.slice(englishUrl.length)}`;
    if (value.startsWith(`${site}/`)) {
      const rest = value.slice(site.length);
      const [path, hash = ""] = rest.split("#");
      if (isEnabled(path, ctx.locale)) return `${site}${localizedPath(path, ctx.locale)}${hash ? `#${hash}` : ""}`;
    }
    return value;
  };

  const walk = (value: Json, inData: boolean): Json => {
    if (Array.isArray(value)) return value.map((item) => walk(item, inData));
    if (!value || typeof value !== "object") return value;
    const node = value as Record<string, Json>;
    const nodeTypes = types(node);
    const isData = inData || nodeTypes.some((type) => DATA_TYPES.has(type));
    const out: Record<string, Json> = {};
    const originalId = typeof node["@id"] === "string" ? (node["@id"] as string) : null;
    for (const [key, raw] of Object.entries(node)) {
      if (typeof raw === "string" && TEXT_KEYS.has(key) && !(key === "name" && (nodeTypes.includes("Organization") || nodeTypes.includes("WebSite")))) {
        out[key] = translatePlain(raw, ctx.locale, { path: ctx.path, where: `jsonld:${key}` }).text;
      } else if (typeof raw === "string" && URL_KEYS.has(key) && !isData && !nodeTypes.some((type) => STABLE_TYPES.has(type))) {
        out[key] = rewriteUrl(raw);
      } else if (key === "workTranslation") {
        // The English node's list of translations; a translation links back with translationOfWork instead.
        continue;
      } else if (key === "inLanguage") {
        out[key] = raw;
      } else {
        out[key] = walk(raw, isData);
      }
    }
    if (nodeTypes.some((type) => PAGE_TYPES.has(type))) {
      out.inLanguage = lang;
      if (originalId && out["@id"] !== originalId) out.translationOfWork = { "@id": originalId };
    }
    if (nodeTypes.includes("Dataset")) out.inLanguage = ["en", lang];
    return out;
  };

  return walk(data as Json, false) as T;
}

/**
 * English side of the cluster: the page's own nodes list their translations (workTranslation) and
 * carry inLanguage "en". Only for paths enabled in at least one locale.
 */
export function addWorkTranslations<T>(data: T, path: string): T {
  const locales = enabledLocales(path);
  if (locales.length === 0) return data;
  const site = getSiteUrl();
  const englishUrl = path === "/" ? site : `${site}${path}`;
  const walk = (value: Json): Json => {
    if (Array.isArray(value)) return value.map(walk);
    if (!value || typeof value !== "object") return value;
    const node = value as Record<string, Json>;
    const out: Record<string, Json> = {};
    for (const [key, raw] of Object.entries(node)) out[key] = walk(raw);
    const id = typeof node["@id"] === "string" ? (node["@id"] as string) : null;
    const own = id && (id === englishUrl || id.startsWith(`${englishUrl}#`) || (path === "/" && id.startsWith(`${site}/#`)));
    if (id && own && !STABLE_FRAGMENTS.test(id) && types(node).some((type) => PAGE_TYPES.has(type))) {
      const fragment = id.includes("#") ? id.slice(id.indexOf("#")) : "";
      out.inLanguage = "en";
      out.workTranslation = locales.map((locale) => ({ "@id": `${site}${localizedPath(path, locale)}${fragment}`, inLanguage: LOCALE_INFO[locale].hreflang }));
    }
    return out;
  };
  return walk(data as Json) as T;
}
