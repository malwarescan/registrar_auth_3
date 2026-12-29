import Link from "next/link";

const LINK_CLASS = "font-medium text-[var(--theme-primary)] underline";

/**
 * Renders page copy written as inline Markdown ([label](href) and **bold**, lib/pages/copy.ts): site links become
 * <Link>, other links <a rel="noopener">, everything else plain text. The Markdown copies print the same strings.
 */
export function InlineText({ text, linkClassName = LINK_CLASS, strongClassName }: { text: string; linkClassName?: string; strongClassName?: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
        if (link) {
          const [, label, href] = link;
          return href.startsWith("/") ? (
            <Link key={i} href={href} className={linkClassName}>{label}</Link>
          ) : (
            <a key={i} href={href} rel="noopener" className={linkClassName}>{label}</a>
          );
        }
        const bold = part.match(/^\*\*([^*]+)\*\*$/);
        if (bold) return <strong key={i} className={strongClassName}>{bold[1]}</strong>;
        return part;
      })}
    </>
  );
}
