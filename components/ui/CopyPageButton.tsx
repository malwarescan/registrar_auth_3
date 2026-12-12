"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { splitLocale } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/messages";

/** Copies the guide's Markdown twin to the clipboard. The same content is in the HTML page. */
export function CopyPageButton({ mdHref }: { mdHref: string }) {
  const { locale } = splitLocale(usePathname() ?? "/");
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");
  async function copy() {
    try {
      const res = await fetch(mdHref);
      if (!res.ok) throw new Error(String(res.status));
      await navigator.clipboard.writeText(await res.text());
      setState("copied");
    } catch {
      setState("error");
    }
    setTimeout(() => setState("idle"), 2500);
  }
  return (
    <button
      type="button"
      data-i18n-skip={locale === "en" ? undefined : ""}
      onClick={copy}
      className="rounded-[var(--radius-md)] border border-[var(--outline-variant)] bg-white px-3 py-1 text-xs font-semibold text-[var(--theme-primary)]"
    >
      {state === "copied" ? t(locale, "copy.copied") : state === "error" ? t(locale, "copy.failed") : t(locale, "copy.page")}
    </button>
  );
}
