import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site";
import { LOCALES, LOCALE_INFO, enabledLocales, hreflangMap, localizedPath, markdownPathFor, type Locale } from "./config";
import { translatePlain } from "./catalog";
import { SEO } from "./seo";

/**
 * Head tags for the hreflang cluster. English pages that have translations get the full alternate set
 * (self included, x-default → English) and og:locale:alternate; localized pages get a self-referencing
 * canonical, the same alternate set, og:locale for their language, and translated title/description.
 */

type Title = Metadata["title"];

/** The hreflang set as absolute URLs (namemog's canonicals are absolute). */
export function absoluteLanguages(path: string): Record<string, string> | null {
  const map = hreflangMap(path);
  if (!map) return null;
  const site = getSiteUrl();
  return Object.fromEntries(Object.entries(map).map(([code, href]) => [code, href === "/" ? `${site}/` : `${site}${href}`]));
}

export function withLanguageAlternates(path: string, meta: Metadata): Metadata {
  const languages = absoluteLanguages(path);
  if (!languages) return meta;
  const locales = enabledLocales(path);
  return {
    ...meta,
    alternates: { ...(meta.alternates ?? {}), canonical: meta.alternates?.canonical ?? path, languages },
    openGraph: {
      ...(meta.openGraph ?? {}),
      locale: LOCALE_INFO.en.og,
      alternateLocale: locales.map((locale) => LOCALE_INFO[locale].og),
    },
  };
}

function translateTitle(title: Title, locale: Locale, path: string): Title {
  const tr = (value: string) => translatePlain(value, locale, { path, where: "meta:title" }).text;
  if (!title) return title;
  if (typeof title === "string") return tr(title);
  if ("absolute" in title && title.absolute) return { ...title, absolute: tr(title.absolute) };
  if ("default" in title && title.default) return { ...title, default: tr(title.default) };
  return title;
}

/** Search engines show about 155 characters of a description. */
export const META_DESCRIPTION_MAX = 155;

/**
 * Fit a translated meta description to the snippet: whole sentences while they fit; if even the first
 * sentence is too long, cut it at a word boundary with an ellipsis. Page copy is untouched (several
 * pages reuse their answer-first sentence as the description, which runs 250–430 characters).
 */
export function fitDescription(text: string, max = META_DESCRIPTION_MAX): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  // Sentence ends: . ! ? not after a digit (German ordinals and dates such as "10. Dezember").
  const sentences = clean.split(/(?<=[^\d\s][.!?])\s+(?=[\p{Lu}¿¡])/u);
  let out = "";
  for (const sentence of sentences) {
    const next = out ? `${out} ${sentence}` : sentence;
    if (next.length > max) break;
    out = next;
  }
  if (out) return out;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:–—-]+$/, "")}…`;
}

export function localizeMetadata(meta: Metadata, locale: Locale, path: string): Metadata {
  const site = getSiteUrl();
  const own = localizedPath(path, locale);
  const tr = (value: unknown, where: string) =>
    typeof value === "string" ? translatePlain(value, locale, { path, where }).text : (value as string | undefined);
  const desc = (value: unknown, where: string) => {
    const text = tr(value, where);
    return typeof text === "string" ? fitDescription(text) : text;
  };
  const languages = absoluteLanguages(path) ?? undefined;
  const markdown = markdownPathFor(path);
  const json = meta.alternates?.types?.["application/json"];
  const og = (meta.openGraph ?? {}) as Record<string, unknown>;
  const twitter = (meta.twitter ?? {}) as Record<string, unknown>;
  const translateImages = (images: unknown) =>
    Array.isArray(images)
      ? images.map((image) => (image && typeof image === "object" && "alt" in image ? { ...image, alt: tr((image as { alt?: string }).alt, "meta:alt") } : image))
      : images;

  // Edited search title and description (lib/i18n/seo.ts) when the page has one; else the translated English.
  const seo = SEO[locale][path];
  const seoTitle = seo ? (seo.title.endsWith(" | NameMog") ? seo.title : `${seo.title} | NameMog`) : undefined;
  if (seo) {
    // Keep the English fields from leaking into og/twitter: the localized versions replace them below.
    tr(meta.description, "meta:description");
    translateTitle(meta.title, locale, path);
  }
  return {
    ...meta,
    title: seoTitle ? { absolute: seoTitle } : translateTitle(meta.title, locale, path),
    description: seo ? seo.description : desc(meta.description, "meta:description"),
    alternates: {
      canonical: `${site}${own}`,
      languages,
      types: {
        ...(json ? { "application/json": json } : {}),
        ...(markdown ? { "text/markdown": `${site}${localizedPath(markdown, locale)}` } : {}),
      },
    },
    openGraph: {
      ...og,
      title: seoTitle ?? tr(og.title, "meta:og:title") ?? translateTitleText(meta.title, locale, path),
      description: seo?.description ?? desc(og.description, "meta:og:description") ?? desc(meta.description, "meta:description"),
      url: `${site}${own}`,
      locale: LOCALE_INFO[locale].og,
      alternateLocale: [LOCALE_INFO.en.og, ...LOCALES.filter((other) => other !== locale && languages?.[LOCALE_INFO[other].hreflang]).map((other) => LOCALE_INFO[other].og)],
      ...(og.images ? { images: translateImages(og.images) } : {}),
    } as Metadata["openGraph"],
    ...(meta.twitter
      ? {
          twitter: {
            ...twitter,
            title: seoTitle ?? tr(twitter.title, "meta:twitter:title"),
            description: seo?.description ?? desc(twitter.description, "meta:twitter:description"),
            ...(twitter.images ? { images: translateImages(twitter.images) } : {}),
          } as Metadata["twitter"],
        }
      : {}),
  };
}

function translateTitleText(title: Title, locale: Locale, path: string): string | undefined {
  const translated = translateTitle(title, locale, path);
  if (!translated) return undefined;
  if (typeof translated === "string") return translated;
  if ("absolute" in translated && translated.absolute) return translated.absolute;
  if ("default" in translated && translated.default) return translated.default;
  return undefined;
}
