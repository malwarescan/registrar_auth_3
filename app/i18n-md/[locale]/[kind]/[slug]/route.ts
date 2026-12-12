import { ENABLED_ROUTES, LOCALES, isLocale, localizedPath } from "@/lib/i18n/config";
import { localizedMarkdown } from "@/lib/i18n/markdown";
import { getSiteUrl } from "@/lib/site";

/** Localized Markdown twins, served at /<locale>/(blog|guides)/<slug>.md via rewrites in next.config.ts. */
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    ENABLED_ROUTES[locale].flatMap((path) => {
      const [kind, slug] = path.split("/").filter(Boolean);
      return (kind === "blog" || kind === "guides") && slug ? [{ locale, kind, slug }] : [];
    })
  );
}

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string; kind: string; slug: string }> }) {
  const { locale, kind, slug } = await params;
  const path = `/${kind}/${slug}`;
  const md = isLocale(locale) ? localizedMarkdown(locale, path) : null;
  if (!md || !isLocale(locale)) return new Response("Not found", { status: 404 });
  return new Response(md, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Language": locale === "pt-br" ? "pt-BR" : locale,
      Link: `<${getSiteUrl()}${localizedPath(path, locale)}>; rel="canonical"`,
      "X-Robots-Tag": "noindex",
    },
  });
}
