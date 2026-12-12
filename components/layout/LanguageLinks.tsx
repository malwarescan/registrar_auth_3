"use client";

import { usePathname } from "next/navigation";
import { LOCALE_INFO, LOCALES, hreflangMap, splitLocale, type AnyLocale } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/messages";

/**
 * Footer language links for pages that have translations (the same hreflang cluster as the head), and the
 * translation note, on localized pages only. English pages stay as they were (their language versions are
 * announced by the hreflang links in the head and by the dismissible suggestion banner).
 */
export function LanguageLinks() {
  const { locale, path } = splitLocale(usePathname() ?? "/");
  const map = hreflangMap(path);
  if (!map || locale === "en") return null;
  const all: AnyLocale[] = ["en", ...LOCALES];
  return (
    <div data-language-links="" className="mx-auto mt-6 max-w-[var(--container-max)] space-y-2 border-t border-[var(--outline-variant)] pt-4 text-xs">
      <p data-i18n-footer-note="" lang={LOCALE_INFO[locale].htmlLang}>
        {t(locale, "i18n.footerNote")}
      </p>
      <p>
        <span lang={LOCALE_INFO[locale].htmlLang}>{t(locale, "footer.languages")}:</span>{" "}
        {all
          .filter((code) => map[LOCALE_INFO[code].hreflang])
          .map((code, index) => (
            <span key={code}>
              {index ? " · " : ""}
              {code === locale ? (
                <strong lang={LOCALE_INFO[code].htmlLang}>{LOCALE_INFO[code].name}</strong>
              ) : (
                <a href={map[LOCALE_INFO[code].hreflang]} hrefLang={LOCALE_INFO[code].hreflang} lang={LOCALE_INFO[code].htmlLang} className="hover:underline">
                  {LOCALE_INFO[code].name}
                </a>
              )}
            </span>
          ))}
      </p>
    </div>
  );
}
