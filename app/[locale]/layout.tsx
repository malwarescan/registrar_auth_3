import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { notFound } from "next/navigation";
import { Providers } from "@/components/layout/Providers";
import { getSiteUrl, jsonLdString, ogBase, siteJsonLd, SITE_DESCRIPTION, SITE_NAME, SITE_SHORT_NAME } from "@/lib/site";
import { LOCALES, LOCALE_INFO, isLocale } from "@/lib/i18n/config";
import { localizeJsonLd } from "@/lib/i18n/jsonld";
import { translatePlain } from "@/lib/i18n/catalog";
import "../globals.css";

/**
 * Root layout for /es, /pt-br and /de (English has its own root layout in app/(en)). Only the locales
 * in LOCALES exist; any other first segment is a 404, never a redirect.
 */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    metadataBase: new URL(getSiteUrl()),
    applicationName: SITE_NAME,
    title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
    description: translatePlain(SITE_DESCRIPTION, locale, { path: "/", where: "layout" }).text,
    openGraph: { ...ogBase(), locale: LOCALE_INFO[locale].og, type: "website" },
    twitter: { card: "summary_large_image" },
    manifest: "/manifest.webmanifest",
    appleWebApp: { capable: true, statusBarStyle: "default", title: SITE_SHORT_NAME },
    icons: {
      icon: [{ url: "/favicon.ico", sizes: "any" }],
      shortcut: [{ url: "/favicon.ico" }],
      apple: [{ url: "/favicon.ico" }],
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#004a99",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={LOCALE_INFO[locale].htmlLang} className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(localizeJsonLd(siteJsonLd(), { locale, path: "/" })) }} />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
