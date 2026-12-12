"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Heart, ArrowLeftRight, HelpCircle, BookOpen } from "lucide-react";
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

export function BottomNav() {
  // Localized pages (/es, /pt-br, /de) take nav labels from lib/i18n/messages; English is unchanged.
  const { locale, path: pathname } = splitLocale(usePathname() ?? "/");

  return (
    <nav data-i18n-skip={locale === "en" ? undefined : ""} className="fixed bottom-0 left-0 right-0 z-50 border-t border-[var(--outline-variant)] bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="mx-auto flex max-w-[var(--container-max)] items-stretch justify-around px-4">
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
                "flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium transition-colors",
                active ? "text-[var(--theme-primary)]" : "text-[var(--on-surface-variant)]"
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.5 : 2} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
