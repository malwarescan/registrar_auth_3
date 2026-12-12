import { LOCALES } from "@/lib/i18n/config";
import { renderLocaleSitemap } from "@/lib/i18n/sitemaps";

/** /sitemaps/es.xml, /sitemaps/pt-br.xml, /sitemaps/de.xml (lib/i18n/sitemaps.ts). */
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ file: `${locale}.xml` }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const locale = LOCALES.find((code) => `${code}.xml` === file);
  if (!locale) return new Response("Not found", { status: 404 });
  return new Response(renderLocaleSitemap(locale), { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
