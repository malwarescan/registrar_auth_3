import Link from "next/link";
import type { ReactNode } from "react";
import { TagBadges, tagRowAttrs } from "@/components/tags/TagBadges";
import { cellBadge } from "@/lib/tags/tags";
import { CopyPageButton } from "@/components/ui/CopyPageButton";
import { fmtDate } from "@/lib/blog/facts";
import { BYLINE, SOURCES_HEADING, closingDisclosure, parseInline, tableOfContents } from "@/lib/blog/render";
import { reportFor, reportLinkText } from "@/lib/blog/report-manifest";
import { reportPath } from "@/lib/blog/report-path";
import type { BlogBlock, RenderedPost } from "@/lib/blog/types";

const h2 = "scroll-mt-24 pt-2 text-xl font-bold text-[var(--on-surface)]";
const muted = "text-[var(--on-surface-variant)]";
const card = "rounded-[var(--radius-lg)] border border-[var(--outline-variant)] bg-white p-4";
const link = "font-medium text-[var(--theme-primary)] underline";

function Inline({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((part, index) => {
        if (part.kind === "link")
          return part.href.startsWith("/") ? (
            <Link key={index} href={part.href} className={link}>
              {part.text}
            </Link>
          ) : (
            <a key={index} href={part.href} rel="noopener" className={link}>
              {part.text}
            </a>
          );
        if (part.kind === "bold") return <strong key={index}>{part.text}</strong>;
        return <span key={index}>{part.text}</span>;
      })}
    </>
  );
}

/** The post's PDF report link, when one was generated (data/reports-manifest.json). */
function ReportLink({ href, pages }: { href: string; pages: number }) {
  return (
    <a href={href} type="application/pdf" className={link}>
      {reportLinkText(pages)}
    </a>
  );
}

type Report = { href: string; pages: number } | null;

function Block({ block, report }: { block: BlogBlock; report: Report }): ReactNode {
  switch (block.type) {
    case "p":
      return (
        <p className="leading-relaxed">
          <Inline text={block.text} />
          {/* The dataset download line also offers the report. */}
          {report && block.text.includes("](/data/") ? (
            <>
              {" "}
              <ReportLink {...report} />.
            </>
          ) : null}
        </p>
      );
    case "h2":
      return (
        <h2 id={block.id} className={h2}>
          {block.text}
        </h2>
      );
    case "list": {
      const items = block.items.map((item) => (
        <li key={item}>
          <Inline text={item} />
        </li>
      ));
      const className = "space-y-2 pl-6 leading-relaxed";
      return block.ordered ? <ol className={`list-decimal ${className}`}>{items}</ol> : <ul className={`list-disc ${className}`}>{items}</ul>;
    }
    case "table":
      return (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <caption className={`mb-2 text-left text-xs ${muted}`}>
              <Inline text={block.caption} />
            </caption>
            <thead>
              <tr className="border-b border-[var(--outline-variant)] text-left">
                {block.columns.map((column) => (
                  <th key={column} scope="col" className="py-2 pr-3 align-bottom font-semibold">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => {
                const tags = block.tags?.rows[rowIndex];
                return (
                <tr key={row.join("|")} className="border-b border-[var(--outline-variant)] align-top" {...tagRowAttrs(tags)}>
                  {row.map((value, index) =>
                    index === 0 ? (
                      <th key={index} scope="row" className="py-2 pr-3 text-left font-medium">
                        <Inline text={value} />
                        <TagBadges tags={cellBadge(block.tags?.plan, rowIndex, 0)} />
                      </th>
                    ) : (
                      <td key={index} className={`py-2 pr-3 ${value.startsWith("Not verified") ? muted : ""}`}>
                        <Inline text={value} />
                        <TagBadges tags={cellBadge(block.tags?.plan, rowIndex, index)} />
                      </td>
                    )
                  )}
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      );
    case "faq":
      return (
        <div className="space-y-2">
          {block.items.map((item) => (
            <details key={item.question} className={card}>
              <summary className="cursor-pointer font-semibold">{item.question}</summary>
              <p className={`mt-2 leading-relaxed ${muted}`}>
                <Inline text={item.answer} />
              </p>
            </details>
          ))}
        </div>
      );
  }
}

/** Server-rendered blog post: every word, table and FAQ answer is in the initial HTML. */
export function BlogPostView({ post }: { post: RenderedPost }) {
  const toc = tableOfContents(post.blocks);
  const mdHref = `${post.path}.md`;
  // The first paragraph is the direct answer; it sits right under the H1, before any other chrome.
  const [lead, ...rest] = post.blocks[0]?.type === "p" ? post.blocks : [undefined, ...post.blocks];
  const entry = reportFor(post.slug);
  const report: Report = entry ? { href: reportPath(post.slug), pages: entry.pages } : null;
  return (
    <article className="mx-auto max-w-3xl space-y-6 text-[var(--on-surface)]">
      <nav aria-label="Breadcrumb" className={`text-sm ${muted}`}>
        <Link href="/" className="hover:underline">
          Home
        </Link>
        <span aria-hidden> / </span>
        <Link href="/blog" className="hover:underline">
          Blog
        </Link>
      </nav>

      <header className="space-y-3">
        <h1 className="text-2xl font-bold md:text-3xl">{post.title}</h1>
        {lead?.type === "p" ? (
          <p className="text-lg leading-relaxed">
            <Inline text={lead.text} />
          </p>
        ) : null}
        {report ? (
          <p className="text-sm">
            <ReportLink {...report} />
          </p>
        ) : null}
        <p className={`text-xs ${muted}`}>
          By {BYLINE} · Published <time dateTime={post.datePublished}>{fmtDate(post.datePublished)}</time> · Updated{" "}
          <time dateTime={post.dateModified}>{fmtDate(post.dateModified)}</time>
          {post.status === "draft" ? " · DRAFT (not published)" : ""}
        </p>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <CopyPageButton mdHref={mdHref} />
          <a href={mdHref} className={link}>
            View as Markdown
          </a>
        </div>
      </header>

      {toc.length ? (
        <nav aria-label="Jump to" className={`${card} bg-[var(--surface-container-low)] text-sm`}>
          <p className={`text-xs font-semibold uppercase tracking-wide ${muted}`}>Jump to:</p>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
            {toc.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="hover:underline">
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {rest
        .filter((block): block is BlogBlock => Boolean(block))
        .map((block, index) => (
          <Block key={`${block.type}-${index}`} block={block} report={report} />
        ))}

      <section className="space-y-2" aria-labelledby="sources">
        <h2 id="sources" className={h2}>
          {SOURCES_HEADING}
        </h2>
        <ul className={`list-disc space-y-1 pl-6 text-sm ${muted}`}>
          {post.sources.map((s) => (
            <li key={s.id}>
              {s.linked ? (
                <a href={s.url} rel="noopener" className={link}>
                  {s.label}
                </a>
              ) : (
                <span>{s.label}</span>
              )}
              , checked {fmtDate(s.checked)}
            </li>
          ))}
        </ul>
      </section>

      <blockquote aria-label="Ownership disclosure" className={`${card} bg-[var(--surface-container-low)] text-sm`}>
        <strong>Disclosure:</strong> {closingDisclosure(post)}
      </blockquote>
    </article>
  );
}
