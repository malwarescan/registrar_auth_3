import type { AnyLocale } from "./config";
import en from "./messages/en.json";
import es from "./messages/es.json";
import ptBr from "./messages/pt-br.json";
import de from "./messages/de.json";

/**
 * Chrome strings (nav, header, footer, banner, translation note, buttons) with {name} arguments only.
 * Small enough to ship to the client for the nav and the language banner. Page content goes through
 * the segment catalogs in lib/i18n/content/*.json instead.
 */
export type MessageId = keyof typeof en;

export const MESSAGES: Record<AnyLocale, Record<MessageId, string>> = { en, es, "pt-br": ptBr, de };

/** How each language names itself in running text ("disponible en español"). */
export const LANGUAGE_IN_TEXT: Record<AnyLocale, string> = { en: "English", es: "español", "pt-br": "português", de: "Deutsch" };

export function t(locale: AnyLocale, id: MessageId, values?: Record<string, string | number>): string {
  const source = MESSAGES[locale][id] ?? MESSAGES.en[id];
  return source.replace(/\{(\w+)\}/g, (whole, name: string) => (values && name in values ? String(values[name]) : whole));
}
