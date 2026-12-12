import type { Locale } from "./config";
import { renderText, segmentOf, type Segment } from "./segments";
import { t } from "./messages";
import es from "./content/es.json";
import ptBr from "./content/pt-br.json";
import de from "./content/de.json";

/**
 * Committed translation catalogs: masked English key → ICU translation (lib/i18n/content/<locale>.json).
 * Never generated at request time. A key with no entry is a miss: the English text is rendered inside
 * lang="en" and the miss is recorded, and the i18n gates fail on any miss for an enabled page.
 */
export const CATALOGS: Record<Locale, Record<string, string>> = {
  es: es as Record<string, string>,
  "pt-br": ptBr as Record<string, string>,
  de: de as Record<string, string>,
};

export type Miss = { locale: Locale; key: string; example: string; path: string; where: string };

const misses = new Map<string, Miss>();

export function recordMiss(miss: Miss) {
  const id = `${miss.locale}\u0000${miss.key}`;
  if (!misses.has(id)) misses.set(id, miss);
}

/** Every miss since the last call (tests and the collector read this). */
export function drainMisses(): Miss[] {
  const out = [...misses.values()];
  misses.clear();
  return out;
}

const used = new Set<string>();

/** Keys looked up since start (the collector reports catalog keys no enabled page uses). */
export function usedKeys(): Set<string> {
  return used;
}

export function lookup(locale: Locale, key: string): string | undefined {
  used.add(key);
  return CATALOGS[locale][key];
}

/**
 * Translate a plain string (attributes, metadata, JSON-LD, Markdown). Letterless strings are returned
 * with their numbers and prices reformatted only when `formatBare` is set (visible text), never in data.
 */
export function translatePlain(
  text: string,
  locale: Locale,
  context: { path: string; where: string; formatBare?: boolean }
): { text: string; missing: boolean } {
  if (!text || !text.trim()) return { text, missing: false };
  const segment: Segment = segmentOf(text);
  if (!segment.hasWords) {
    const hasQuote = Object.values(segment.args).some((arg) => arg.type === "q");
    if (hasQuote) return { text: renderText(segment.key, segment.args, context.formatBare ? locale : "en", undefined, quoteText(locale, context)), missing: false };
    return { text: context.formatBare ? renderText(segment.key, segment.args, locale) : text, missing: false };
  }
  const template = lookup(locale, segment.key);
  if (template == null) {
    recordMiss({ locale, key: segment.key, example: text, path: context.path, where: context.where });
    return { text, missing: true };
  }
  const leading = /^\s/.test(text) ? " " : "";
  const trailing = /\s$/.test(text) ? " " : "";
  return { text: `${leading}${renderText(template, segment.args, locale, undefined, quoteText(locale, context))}${trailing}`, missing: false };
}

/** Quotation marks per language: Spanish «…», Brazilian Portuguese “…”, German „…“. */
const QUOTE_MARKS: Record<Locale, [string, string]> = { es: ["«", "»"], "pt-br": ["“", "”"], de: ["„", "“"] };

/** The labelled translation shown beside a verbatim English quote: (Traducción: «…»). */
export function quoteTranslation(inner: string, locale: Locale, context: { path: string; where: string }): string {
  const translated = translatePlain(inner, locale, { ...context, where: `${context.where}:quote` }).text;
  const [open, close] = QUOTE_MARKS[locale];
  return `(${t(locale, "i18n.translationLabel")} ${open}${translated}${close})`;
}

/** Plain-text quote renderer: the English quote, then its labelled translation. */
export function quoteText(locale: Locale, context: { path: string; where: string }) {
  return (arg: { raw: string; inner: string }) => `${arg.raw} ${quoteTranslation(arg.inner, locale, context)}`;
}
