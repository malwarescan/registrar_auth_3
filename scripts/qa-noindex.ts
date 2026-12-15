/**
 * Machine files carry X-Robots-Tag: noindex; article pages and /llms.txt do not (GSC deep analysis 2026-12-17).
 * Uses the same path matcher Next applies to headers().
 */
import assert from "node:assert/strict";
// @ts-expect-error untyped compiled module
import { pathToRegexp } from "next/dist/compiled/path-to-regexp";
import { NOINDEX_SOURCES } from "../next.config";

const hit = (p: string) => NOINDEX_SOURCES.some((source) => pathToRegexp(source, [], { strict: true }).test(p));
for (const p of ["/data/what-a-domain-is-worth-2026-reported-sales.csv", "/data/what-a-domain-is-worth-2026-reported-sales.json", "/api/domain/example.com"])
  assert.ok(hit(p), `${p} is noindexed`);
for (const p of ["/", "/answers", "/answers/domain-escrow-services-compared", "/blog/what-a-domain-is-worth-2026-reported-sales", "/llms.txt", "/guides", "/es/guides/x"])
  assert.ok(!hit(p), `${p} stays indexable`);
console.log("noindex machine files: ok");
