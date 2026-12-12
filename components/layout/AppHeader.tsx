import Link from "next/link";
import { Search } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { SITE_NAME } from "@/lib/site";
import { localizeHref, type AnyLocale } from "@/lib/i18n/config";
import { t, type MessageId } from "@/lib/i18n/messages";

type AppHeaderProps = {
  title?: string;
  showLogo?: boolean;
  showSearch?: boolean;
  backHref?: string;
  /** Localized pages: chrome strings from lib/i18n/messages. */
  locale?: AnyLocale;
};

const BACK_LABELS: Record<string, MessageId> = {
  "/": "header.backSearch",
  "/guides": "header.allGuides",
};

export function AppHeader({
  title = SITE_NAME,
  showLogo = true,
  showSearch = true,
  backHref: englishBack,
  locale = "en",
}: AppHeaderProps) {
  const backLabel = englishBack ? t(locale, BACK_LABELS[englishBack] ?? "header.back") : "";
  const backHref = englishBack ? localizeHref(englishBack, locale) : englishBack;
  return (
    <header data-i18n-skip={locale === "en" ? undefined : ""} className="sticky top-0 z-40 border-b border-[var(--outline-variant)] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[var(--container-max)] items-center justify-between px-4 py-3 md:px-6 lg:py-4">
        <div className="flex min-w-0 items-center gap-2">
          {backHref && (
            <Link
              href={backHref}
              aria-label={backLabel}
              className="mr-1 text-[var(--on-surface-variant)] lg:hidden"
            >
              <span aria-hidden>←</span>
            </Link>
          )}
          {showLogo ? (
            <Link
              href={localizeHref("/", locale)}
              aria-label={t(locale, "nav.home")}
              className="inline-flex shrink-0 items-center py-0.5 lg:hidden"
            >
              <BrandLogo variant="header" priority />
            </Link>
          ) : (
            <h1 className="truncate text-base font-bold text-[var(--theme-primary)] md:text-lg lg:hidden">
              {locale !== "en" && title === "Blog" ? t(locale, "header.blog") : locale !== "en" && title === "Guides" ? t(locale, "header.guides") : title}
            </h1>
          )}
          {backHref && (
            <Link
              href={backHref}
              className="hidden text-sm text-[var(--on-surface-variant)] hover:text-[var(--on-surface)] lg:inline"
            >
              ← {backLabel}
            </Link>
          )}
        </div>
        {showSearch && (
          <Link href={localizeHref("/", locale)} aria-label={t(locale, "nav.search")} className="text-[var(--on-surface-variant)] lg:hidden">
            <Search className="h-5 w-5" />
          </Link>
        )}
      </div>
    </header>
  );
}
