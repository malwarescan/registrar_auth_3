"use client";

import { usePathname } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { localizedPath, splitLocale } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/messages";

/** Localized 404 (the language comes from the URL prefix). */
export default function LocalizedNotFound() {
  const { locale } = splitLocale(usePathname() ?? "/");
  return (
    <PageShell locale={locale} showSearch={false}>
      <article className="mx-auto max-w-3xl space-y-4">
        <h1 className="text-2xl font-bold">{t(locale, "notFound.title")}</h1>
        <p>{t(locale, "notFound.body")}</p>
        <p>
          <a href={localizedPath("/", locale)} className="font-medium text-[var(--theme-primary)] underline">
            {t(locale, "notFound.home")}
          </a>
        </p>
      </article>
    </PageShell>
  );
}
