/**
 * Catalog collector (not a gate): renders every enabled localized page (tree, metadata, JSON-LD) and its
 * Markdown mirror, and writes every catalog miss (masked key + English example) to the file in argv[2].
 * Used to build lib/i18n/content/<locale>.json. Run: npx tsx scripts/i18n-collect.tsx /tmp/misses.json
 */
import { writeFileSync } from "node:fs";
import { ENABLED_ROUTES, LOCALES } from "../lib/i18n/config";
import { CATALOGS, drainMisses, usedKeys, type Miss } from "../lib/i18n/catalog";
import { localizedMarkdown } from "../lib/i18n/markdown";
import { renderLocalePage } from "./i18n-render";

const out = process.argv[2];
if (!out) throw new Error("usage: i18n-collect.tsx <out.json>");

async function main() {
  const misses: Miss[] = [];
  for (const locale of LOCALES) {
    for (const path of ENABLED_ROUTES[locale]) {
      await renderLocalePage(locale, path);
      localizedMarkdown(locale, path);
      misses.push(...drainMisses());
    }
  }
  writeFileSync(out!, JSON.stringify(misses, null, 1));
  writeFileSync(`${out}.unused.json`, JSON.stringify(Object.keys(CATALOGS.es).filter((key) => !usedKeys().has(key)), null, 1));
  const byLocale = Object.fromEntries(LOCALES.map((l) => [l, misses.filter((m) => m.locale === l).length]));
  console.log("misses", byLocale);
}
main();
