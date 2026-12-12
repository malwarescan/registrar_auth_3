"use client";

import { useEffect, useState } from "react";
import { LOCALES, LOCALE_INFO, type AnyLocale } from "@/lib/i18n/config";
import { LANGUAGE_IN_TEXT, t } from "@/lib/i18n/messages";

const DISMISS_KEY = "namemog:language-banner-dismissed";

/**
 * Suggests this page in the reader's browser language when an hreflang alternate exists for it.
 * Client-side only and rendered after mount, so the server HTML (what crawlers get) never changes;
 * no redirect, dismissible, remembered in localStorage.
 */
export function LanguageBanner() {
  const [suggestion, setSuggestion] = useState<{ locale: AnyLocale; href: string } | null>(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(DISMISS_KEY)) return;
    } catch {
      return;
    }
    const current = (document.documentElement.lang || "en").toLowerCase();
    const alternates = new Map<string, string>();
    document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]').forEach((link) => {
      alternates.set(link.hreflang.toLowerCase(), link.href);
    });
    if (alternates.size === 0) return;
    for (const preferred of navigator.languages ?? [navigator.language]) {
      const lang = preferred.toLowerCase();
      const match = (["en", ...LOCALES] as AnyLocale[]).find((locale) => {
        const code = LOCALE_INFO[locale].hreflang.toLowerCase();
        return lang === code || lang.split("-")[0] === code.split("-")[0];
      });
      if (!match) continue;
      const code = LOCALE_INFO[match].hreflang.toLowerCase();
      if (code === current || code.split("-")[0] === current.split("-")[0]) return;
      const href = alternates.get(code);
      if (href) setSuggestion({ locale: match, href });
      return;
    }
  }, []);

  if (!suggestion) return null;
  const language = LANGUAGE_IN_TEXT[suggestion.locale];
  const dismiss = () => {
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // storage blocked: hide for this view only
    }
    setSuggestion(null);
  };
  return (
    <div
      role="region"
      aria-label={t(suggestion.locale, "banner.text", { language })}
      lang={LOCALE_INFO[suggestion.locale].htmlLang}
      className="fixed inset-x-0 bottom-24 z-50 mx-auto flex w-[min(92%,34rem)] flex-wrap items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--outline-variant)] bg-white px-4 py-3 text-sm text-[var(--on-surface)] shadow-[0_18px_40px_-20px_rgb(0_0_0_/_0.45)] md:bottom-6"
      data-language-banner
    >
      <span className="flex-1">{t(suggestion.locale, "banner.text", { language })}</span>
      <a href={suggestion.href} hrefLang={LOCALE_INFO[suggestion.locale].hreflang} className="font-semibold text-[var(--theme-primary)] underline">
        {t(suggestion.locale, "banner.open", { language })}
      </a>
      <button type="button" onClick={dismiss} className="rounded-full px-2 py-1 text-[var(--on-surface-variant)]" aria-label={t(suggestion.locale, "banner.dismiss")}>
        ×
      </button>
    </div>
  );
}
