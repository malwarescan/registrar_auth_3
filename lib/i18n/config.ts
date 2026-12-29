/**
 * Localization config (plan: citations/i18n-2026-12-11/PLAN.md, Wave B). English stays at the root;
 * each language lives under its own subfolder. ENABLED_ROUTES is the wave control: a localized URL
 * exists (page, .md mirror, sitemap entry, hreflang alternate) only when its English path is listed
 * here for that locale. Everything else stays English-only and carries no hreflang cluster.
 */

export const LOCALES = ["es", "pt-br", "de"] as const;
export type Locale = (typeof LOCALES)[number];
export type AnyLocale = Locale | "en";

type LocaleInfo = {
  /** hreflang / BCP 47 value (ISO 639-1 + ISO 3166-1 alpha-2 only, per Google). */
  hreflang: string;
  /** <html lang> and Content-Language. */
  htmlLang: string;
  /** Intl locale used for numbers, prices, dates and lists. */
  intl: string;
  /** og:locale */
  og: string;
  /** The language's own name, for the language links and the suggestion banner. */
  name: string;
};

export const LOCALE_INFO: Record<AnyLocale, LocaleInfo> = {
  en: { hreflang: "en", htmlLang: "en", intl: "en-US", og: "en_US", name: "English" },
  es: { hreflang: "es", htmlLang: "es", intl: "es", og: "es_ES", name: "Español" },
  "pt-br": { hreflang: "pt-BR", htmlLang: "pt-BR", intl: "pt-BR", og: "pt_BR", name: "Português (Brasil)" },
  de: { hreflang: "de", htmlLang: "de", intl: "de", og: "de_DE", name: "Deutsch" },
};

export function isLocale(value: string | null | undefined): value is Locale {
  return (LOCALES as readonly string[]).includes(value ?? "");
}

/** Wave B selling pages (blog), the two harness guides and the home page. */
export const WAVE_B_POSTS = [
  "premium-domain-brokers-compared",
  "where-to-sell-a-domain-commissions-and-payouts",
  "domain-broker-fees-buyer-and-seller",
] as const;
export const WAVE_B_GUIDES = ["alternatives-when-the-domain-name-you-want-is-taken", "how-to-find-out-who-owns-a-domain"] as const;

export const WAVE_B_ROUTES: readonly string[] = [
  "/",
  ...WAVE_B_POSTS.map((slug) => `/blog/${slug}`),
  ...WAVE_B_GUIDES.map((slug) => `/guides/${slug}`),
];

/** Wave control: the English paths that have a version in each locale. */
export const ENABLED_ROUTES: Record<Locale, readonly string[]> = {
  es: WAVE_B_ROUTES,
  "pt-br": WAVE_B_ROUTES,
  // German: the domain-value post too (saw.com's German query "wie viel ist meine domain wert", 2026-12-16).
  de: [...WAVE_B_ROUTES, "/blog/what-a-domain-is-worth-2026-reported-sales"],
};

/** Enabled pages that also have a Markdown mirror in English (and so get one per locale): posts, guides and the home page (/index.md). */
export function markdownPathFor(path: string): string | null {
  if (path === "/") return "/index.md";
  if (/^\/(blog|guides)\/[^/]+$/.test(path)) return `${path}.md`;
  return null;
}

/** "/index.md" → "/", "/blog/x.md" → "/blog/x": the page a Markdown mirror URL stands for. */
export function pageForMarkdownPath(mdPath: string): string {
  return mdPath === "/index.md" ? "/" : mdPath.slice(0, -3);
}

function cleanPath(path: string): string {
  const bare = path.split(/[?#]/)[0] || "/";
  return bare.length > 1 ? bare.replace(/\/$/, "") : bare;
}

export function isEnabled(path: string, locale: Locale): boolean {
  return ENABLED_ROUTES[locale].includes(cleanPath(path));
}

/** Locales (besides English) in which this English path exists. */
export function enabledLocales(path: string): Locale[] {
  return LOCALES.filter((locale) => isEnabled(path, locale));
}

/** "/blog/x" → "/es/blog/x"; "/" → "/es". Keeps any query or hash. */
export function localizedPath(path: string, locale: AnyLocale): string {
  if (locale === "en") return path;
  const match = path.match(/^([^?#]*)(.*)$/)!;
  const bare = match[1] || "/";
  return `${bare === "/" ? `/${locale}` : `/${locale}${bare}`}${match[2]}`;
}

/** Link target for a page shown in `locale`: the localized URL when that page is enabled, else English. */
export function localizeHref(href: string, locale: AnyLocale): string {
  if (locale === "en" || !href.startsWith("/") || href.startsWith("//")) return href;
  const bare = href.split(/[?#]/)[0];
  if (bare.endsWith(".md")) {
    const page = pageForMarkdownPath(bare);
    return isEnabled(page, locale) && markdownPathFor(page) === bare ? localizedPath(href, locale) : href;
  }
  return isEnabled(bare, locale) ? localizedPath(href, locale) : href;
}

/** "/es/blog/x" → { locale: "es", path: "/blog/x" }; English paths come back unchanged. */
export function splitLocale(pathname: string): { locale: AnyLocale; path: string } {
  const match = pathname.match(/^\/(es|pt-br|de)(?=\/|$)(.*)$/);
  if (!match) return { locale: "en", path: pathname || "/" };
  return { locale: match[1] as Locale, path: match[2] || "/" };
}

/**
 * The full hreflang set for an English path (self included, x-default → English), or null when the
 * path has no translation. Same map on every member of the cluster, so the links are reciprocal.
 */
export function hreflangMap(path: string): Record<string, string> | null {
  const locales = enabledLocales(path);
  if (locales.length === 0) return null;
  const map: Record<string, string> = { en: path };
  for (const locale of locales) map[LOCALE_INFO[locale].hreflang] = localizedPath(path, locale);
  map["x-default"] = path;
  return map;
}
