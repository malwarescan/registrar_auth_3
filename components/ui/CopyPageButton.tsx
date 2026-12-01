"use client";

import { useState } from "react";

/** Copies the guide's Markdown twin to the clipboard. The same content is in the HTML page. */
export function CopyPageButton({ mdHref }: { mdHref: string }) {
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
      onClick={copy}
      className="rounded-[var(--radius-md)] border border-[var(--outline-variant)] bg-white px-3 py-1 text-xs font-semibold text-[var(--theme-primary)]"
    >
      {state === "copied" ? "Copied" : state === "error" ? "Copy failed — open the .md link" : "Copy page"}
    </button>
  );
}
