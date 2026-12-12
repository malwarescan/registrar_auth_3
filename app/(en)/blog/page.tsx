import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { fmtDate } from "@/lib/blog/facts";
import { blogPostPath, listPosts } from "@/lib/blog/posts";
import { CLOSING_DISCLOSURE } from "@/lib/blog/render";
import { getSiteUrl, ogBase } from "@/lib/site";

const DESCRIPTION =
  "Decision walkthroughs for domains someone else already owns: which route fits, what escrow and transfers cost, and when a trademark complaint applies. Every figure comes from an official page with its check date.";

export function generateMetadata(): Metadata {
  const url = `${getSiteUrl()}/blog`;
  return {
    title: "Blog: taken-domain decisions",
    description: DESCRIPTION,
    alternates: { canonical: url },
    openGraph: { ...ogBase(), title: "Blog: taken-domain decisions", description: DESCRIPTION, type: "website", url },
    ...(listPosts().every((post) => post.status === "draft") ? { robots: { index: false, follow: false } } : {}),
  };
}

/** 404 until a post is approved: production never shows an empty or draft-only blog. */
export default function BlogIndexPage() {
  const posts = listPosts();
  if (!posts.length) notFound();
  return (
    <PageShell headerTitle="Blog" showSearch={false}>
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold text-[var(--on-surface)] md:text-3xl">Blog</h1>
          <p className="text-[var(--on-surface-variant)]">{DESCRIPTION}</p>
        </header>
        <ul className="grid gap-3">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link
                href={blogPostPath(post.slug)}
                className="block rounded-[var(--radius-lg)] border border-[var(--outline-variant)] bg-white p-4 transition-colors hover:bg-[var(--surface-container-low)]"
              >
                <h2 className="font-semibold text-[var(--theme-primary)]">{post.title}</h2>
                <p className="mt-1 text-xs text-[var(--on-surface-variant)]">
                  {fmtDate(post.datePublished)}
                  {post.status === "draft" ? " · DRAFT" : ""}
                </p>
                <p className="mt-1 text-sm text-[var(--on-surface-variant)]">{post.description}</p>
              </Link>
            </li>
          ))}
        </ul>
        <blockquote className="rounded-[var(--radius-lg)] border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-4 text-sm">
          <strong>Disclosure:</strong> {CLOSING_DISCLOSURE}
        </blockquote>
      </div>
    </PageShell>
  );
}
