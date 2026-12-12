import HomePage, { metadata as englishMetadata } from "@/app/(en)/page";
import { enabledParams, metadataLocalized, renderLocalized } from "@/lib/i18n/page";

export const dynamicParams = false;

type Props = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return enabledParams(() => [{}], () => "/");
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return metadataLocalized(locale, "/", () => englishMetadata);
}

export default async function LocalizedHomePage({ params }: Props) {
  const { locale } = await params;
  return renderLocalized(locale, "/", () => HomePage());
}
