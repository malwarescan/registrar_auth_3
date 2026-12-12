import GuidePage, { generateMetadata as englishMetadata } from "@/app/(en)/guides/[slug]/page";
import { WAVE_B_GUIDES } from "@/lib/i18n/config";
import { enabledParams, metadataLocalized, renderLocalized } from "@/lib/i18n/page";

export const dynamicParams = false;

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return enabledParams(() => WAVE_B_GUIDES.map((slug) => ({ slug })), ({ slug }) => `/guides/${slug}`);
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  return metadataLocalized(locale, `/guides/${slug}`, () => englishMetadata({ params: Promise.resolve({ slug }) }));
}

export default async function LocalizedGuidePage({ params }: Props) {
  const { locale, slug } = await params;
  return renderLocalized(locale, `/guides/${slug}`, () => GuidePage({ params: Promise.resolve({ slug }) }));
}
