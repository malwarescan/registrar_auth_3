import Link from "next/link";
import { relatedArticles } from "@/lib/blog/related";

/** "Related articles": 2-5 live blog posts for an indexed page (lib/blog/related.ts). Renders nothing when fewer are live. */
export function RelatedArticles({ path, className = "space-y-2" }: { path: string; className?: string }) {
  const links = relatedArticles(path);
  if (!links.length) return null;
  const headingId = `related-articles${path === "/" ? "" : `-${path.split("/").pop()}`}`;
  return (
    <section className={className} aria-labelledby={headingId}>
      <h2 id={headingId} className="text-xl font-bold text-[var(--on-surface)]">Related articles</h2>
      <ul className="list-disc space-y-1 pl-6">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="font-medium text-[var(--theme-primary)] underline">
              {l.title}
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-sm">
        <Link href="/blog" className="font-medium text-[var(--theme-primary)] underline">All blog posts</Link>
      </p>
    </section>
  );
}
