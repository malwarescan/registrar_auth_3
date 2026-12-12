import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { LOCALES, isEnabled, isLocale, type Locale } from "./config";
import { localizeMetadata } from "./metadata";
import { localizeTree } from "./tree";

/** Static params for a localized route: every (locale, English path) pair enabled in ENABLED_ROUTES. */
export function enabledParams<T extends Record<string, string>>(paramsFor: (locale: Locale) => T[], pathOf: (params: T) => string) {
  return LOCALES.flatMap((locale) => paramsFor(locale).filter((params) => isEnabled(pathOf(params), locale)).map((params) => ({ ...params, locale })));
}

export function requireEnabled(locale: string, path: string): Locale {
  if (!isLocale(locale) || !isEnabled(path, locale)) notFound();
  return locale;
}

/** The English page's element tree, localized. */
export async function renderLocalized(locale: string, path: string, page: () => ReactNode | Promise<ReactNode>): Promise<ReactNode> {
  const lang = requireEnabled(locale, path);
  return localizeTree(page(), { locale: lang, path });
}

export async function metadataLocalized(locale: string, path: string, meta: () => Metadata | Promise<Metadata>): Promise<Metadata> {
  if (!isLocale(locale) || !isEnabled(path, locale)) return {};
  return localizeMetadata(await meta(), locale, path);
}
