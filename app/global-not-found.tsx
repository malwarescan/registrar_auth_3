import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Page not found | NameMog",
  description: "This page doesn't exist on NameMog.",
  robots: { index: false, follow: true },
};

/** 404 for URLs that match no route (the site has two root layouts: app/(en) and app/[locale]). */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="min-h-full">
        <main className="mx-auto max-w-3xl space-y-4 px-4 py-10">
          <h1 className="text-2xl font-bold">Page not found</h1>
          <p>This page doesn&apos;t exist on NameMog.</p>
          <p>
            <a href="/" className="font-medium text-[var(--theme-primary)] underline">
              Go to the home page
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
