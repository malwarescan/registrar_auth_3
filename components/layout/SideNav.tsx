"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Heart, ArrowLeftRight, HelpCircle, BookOpen } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { cn } from "@/lib/utils";
import { localizeHref, splitLocale } from "@/lib/i18n/config";
import { t, type MessageId } from "@/lib/i18n/messages";

const NAV_ITEMS = [
  { href: "/", label: "Search", id: "nav.search", icon: Search },
  { href: "/portfolio", label: "Saved", id: "nav.saved", icon: Heart },
  { href: "/compare", label: "Compare", id: "nav.compare", icon: ArrowLeftRight },
  { href: "/ask", label: "Ask", id: "nav.ask", icon: HelpCircle },
  { href: "/guides", label: "Guides", id: "nav.guides", icon: BookOpen },
] as const satisfies ReadonlyArray<{ href: string; label: string; id: MessageId; icon: unknown }>;

export function SideNav() {
  // Localized pages (/es, /pt-br, /de) take nav labels from lib/i18n/messages; English is unchanged.
  const { locale, path: pathname } = splitLocale(usePathname() ?? "/");

  return (
    <aside data-i18n-skip={locale === "en" ? undefined : ""} className="fixed inset-y-0 left-0 z-50 hidden w-[var(--sidebar-width)] flex-col border-r border-[var(--outline-variant)] bg-white lg:flex">
      <div className="flex items-center justify-center border-b border-[var(--outline-variant)] px-6 py-5">
        <Link href={localizeHref("/", locale)} className="inline-flex items-center" aria-label={locale === "en" ? "NameMog home" : t(locale, "nav.home")}>
          <BrandLogo variant="sidebar" priority />
        </Link>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {NAV_ITEMS.map(({ href, label: english, id, icon: Icon }) => {
          const label = locale === "en" ? english : t(locale, id);
          const active =
            href === "/"
              ? pathname === "/" || pathname.startsWith("/domain/")
              : href === "/compare"
                ? pathname.startsWith("/compare")
                : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={localizeHref(href, locale)}
              {...(locale !== "en" && localizeHref(href, locale) === href ? { hrefLang: "en" } : {})}
              className={cn(
                "flex items-center gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-[var(--secondary)]/10 text-[var(--secondary)]"
                  : "text-[var(--on-surface-variant)] hover:bg-[var(--surface-container-low)] hover:text-[var(--on-surface)]"
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.5 : 2} />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
