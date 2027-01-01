import type { ReactNode } from "react";
import Link from "next/link";
import { OPERATOR_DISCLOSURE, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import { localizeHref, type AnyLocale } from "@/lib/i18n/config";
import { t, type MessageId } from "@/lib/i18n/messages";
import { LanguageLinks } from "@/components/layout/LanguageLinks";

// Kept as plain strings (not imported from lib/guides) so client pages that use
// PageShell don't bundle the full guide content.
const FOOTER_GUIDES: Array<{ slug: string; label: string; id: MessageId }> = [
  { slug: "how-to-shortlist-domain-names-for-a-new-company", label: "Shortlist domain names for a new company", id: "footer.guide.shortlist" },
  { slug: "how-to-score-a-domain-name-for-branding", label: "Weight a branding scorecard", id: "footer.guide.score" },
  { slug: "alternatives-when-the-domain-name-you-want-is-taken", label: "Your domain is taken: what you can do", id: "footer.guide.taken" },
  { slug: "how-to-check-a-used-domains-history-before-buying", label: "Check a used domain's history", id: "footer.guide.history" },
];

/**
 * Site footer. English reads the constants in lib/site; localized pages (/es, /pt-br, /de) read the same
 * lines from lib/i18n/messages (the ownership line is pinned per locale by scripts/qa-i18n.tsx) and add
 * the translation note. Links go to the localized page when one exists, else to English (hreflang="en").
 */
export function SiteFooter({ locale = "en" }: { locale?: AnyLocale }) {
  const en = locale === "en";
  const L = (href: string, children: ReactNode, className = "hover:underline") => {
    const target = localizeHref(href, locale);
    return (
      <Link href={target} className={className} {...(!en && target === href ? { hrefLang: "en" } : {})}>
        {children}
      </Link>
    );
  };
  return (
    <footer
      data-i18n-skip={en ? undefined : ""}
      className="border-t border-[var(--outline-variant)] bg-white px-4 pb-24 pt-6 text-sm text-[var(--on-surface-variant)] md:px-6 lg:pb-6"
    >
      <div className="mx-auto grid max-w-[var(--container-max)] gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <p className="mb-2 font-semibold text-[var(--on-surface)]">{en ? "About" : t(locale, "footer.about")}</p>
          <p>
            {en ? OPERATOR_DISCLOSURE : t(locale, "footer.ownership")} {en ? SITE_DESCRIPTION : t(locale, "footer.description")}
          </p>
          <p className="mt-2">{L("/about", en ? `About ${SITE_NAME}` : t(locale, "footer.aboutSite", { site: SITE_NAME }))}</p>
        </div>
        <nav aria-label={en ? "Site" : t(locale, "footer.site")}>
          <p className="mb-2 font-semibold text-[var(--on-surface)]">{en ? "Tools" : t(locale, "footer.tools")}</p>
          <ul className="space-y-1">
            <li>{L("/", en ? "Search and score domain names" : t(locale, "footer.searchTool"))}</li>
            <li>{L("/compare", en ? "Compare domains side by side" : t(locale, "footer.compareTool"))}</li>
            {en && <li>{L("/appraisal", "Free domain appraisal")}</li>}
            {en && <li>{L("/seller-proceeds", "Domain sale proceeds calculator")}</li>}
            <li>{L("/methodology", en ? "How the scores are calculated" : t(locale, "footer.method"))}</li>
          </ul>
        </nav>
        <nav aria-label={en ? "Guides" : t(locale, "footer.guides")}>
          <p className="mb-2 font-semibold text-[var(--on-surface)]">{en ? "Guides" : t(locale, "footer.guides")}</p>
          <ul className="space-y-1">
            {FOOTER_GUIDES.map((g) => (
              <li key={g.slug}>{L(`/guides/${g.slug}`, en ? g.label : t(locale, g.id))}</li>
            ))}
            <li>{L("/guides", en ? "All domain name guides" : t(locale, "footer.allGuides"), "font-medium hover:underline")}</li>
            <li>{L("/blog", en ? "Blog" : t(locale, "footer.blog"), "font-medium hover:underline")}</li>
            <li>{L("/answers", en ? "Domain marketplace answers" : t(locale, "footer.answers"), "font-medium hover:underline")}</li>
          </ul>
        </nav>
      </div>
      <LanguageLinks />
    </footer>
  );
}
