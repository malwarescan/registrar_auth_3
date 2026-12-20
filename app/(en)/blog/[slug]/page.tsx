import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnswersBlock } from "@/components/answers/AnswersBlock";
import { BlogPostView } from "@/components/blog/BlogPostView";
import { RelatedArticles } from "@/components/blog/RelatedArticles";
import { PageShell } from "@/components/layout/PageShell";
import { blogPostPath, getPost, listPosts } from "@/lib/blog/posts";
import { postJsonLd } from "@/lib/blog/render";
import { getSiteUrl, jsonLdString, ogBase, searchTitle } from "@/lib/site";
import { withLanguageAlternates } from "@/lib/i18n/metadata";
import { addWorkTranslations } from "@/lib/i18n/jsonld";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return listPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const url = `${getSiteUrl()}${blogPostPath(slug)}`;
  return withLanguageAlternates(blogPostPath(slug), {
    title: searchTitle(post.seoTitle),
    description: post.metaDescription,
    alternates: { canonical: url, types: { "text/markdown": `${url}.md` } },
    openGraph: { ...ogBase(), title: post.seoTitle, description: post.metaDescription, type: "article", url, publishedTime: post.datePublished, modifiedTime: post.dateModified },
    ...(post.status === "draft" ? { robots: { index: false, follow: false } } : {}),
  });
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  return (
    <PageShell headerTitle="Blog" showSearch={false} backHref="/blog">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(addWorkTranslations(postJsonLd(post), blogPostPath(post.slug))) }} />
      <BlogPostView post={post} />
      {/* Outside the post's <article>: links to the /answers pages that cite this post as their pillar or share its question. */}
      <AnswersBlock path={blogPostPath(post.slug)} className="mx-auto mt-8 max-w-3xl space-y-2" />
      <RelatedArticles path={blogPostPath(post.slug)} className="mx-auto mt-8 max-w-3xl space-y-2" />
    </PageShell>
  );
}
