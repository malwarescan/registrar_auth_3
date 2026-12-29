import { LOCALES, isEnabled, isLocale, localizedPath } from "@/lib/i18n/config";
import { localizedMarkdown } from "@/lib/i18n/markdown";
import { markdownResponse, notFoundResponse } from "@/lib/ai/headers";

/** Localized Markdown copy of the home page, served at /<locale>/index.md via a rewrite in next.config.ts. */
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.filter((locale) => isEnabled("/", locale)).map((locale) => ({ locale }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const md = isLocale(locale) ? localizedMarkdown(locale, "/") : null;
  if (!md || !isLocale(locale)) return notFoundResponse();
  return markdownResponse(md, localizedPath("/", locale), locale === "pt-br" ? "pt-BR" : locale);
}
