/**
 * Machine files carry X-Robots-Tag: noindex; article pages do not (GSC deep analysis 2026-12-17).
 * Uses the same path matcher Next applies to headers(). The AI layer (<url>.md, /llms.txt, /llms-full.txt) is not in
 * NOINDEX_SOURCES: its routes send "X-Robots-Tag: googlebot: noindex" themselves (lib/ai/headers.ts, scripts/qa-ai-layer.tsx).
 */
import assert from "node:assert/strict";
// @ts-expect-error untyped compiled module
import { pathToRegexp } from "next/dist/compiled/path-to-regexp";
import { NOINDEX_SOURCES } from "../next.config";
import { AI_ROBOTS_TAG } from "../lib/ai/headers";

const hit = (p: string) => NOINDEX_SOURCES.some((source) => pathToRegexp(source, [], { strict: true }).test(p));
for (const p of ["/data/what-a-domain-is-worth-2026-reported-sales.csv", "/data/what-a-domain-is-worth-2026-reported-sales.json", "/api/domain/example.com"])
  assert.ok(hit(p), `${p} is noindexed`);
for (const p of ["/", "/answers", "/answers/domain-escrow-services-compared", "/blog/what-a-domain-is-worth-2026-reported-sales", "/guides", "/es/guides/x", "/appraisal", "/seller-proceeds"])
  assert.ok(!hit(p), `${p} stays indexable`);
// The AI layer is kept out of Google's index only (other engines and AI crawlers may still fetch and use it).
assert.equal(AI_ROBOTS_TAG, "googlebot: noindex");
for (const p of ["/llms.txt", "/llms-full.txt", "/index.md", "/answers/x.md"]) assert.ok(!hit(p), `${p}: header comes from its route, not next.config`);
console.log("noindex machine files: ok");
