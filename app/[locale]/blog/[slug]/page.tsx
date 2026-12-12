import BlogPostPage, { generateMetadata as englishMetadata } from "@/app/(en)/blog/[slug]/page";
import { WAVE_B_POSTS } from "@/lib/i18n/config";
import { enabledParams, metadataLocalized, renderLocalized } from "@/lib/i18n/page";

export const dynamicParams = false;

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return enabledParams(() => WAVE_B_POSTS.map((slug) => ({ slug })), ({ slug }) => `/blog/${slug}`);
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  return metadataLocalized(locale, `/blog/${slug}`, () => englishMetadata({ params: Promise.resolve({ slug }) }));
}

export default async function LocalizedBlogPostPage({ params }: Props) {
  const { locale, slug } = await params;
  return renderLocalized(locale, `/blog/${slug}`, () => BlogPostPage({ params: Promise.resolve({ slug }) }));
}
