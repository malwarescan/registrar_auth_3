// QA for /appraisal (2026-12-27): the score is the sum of printed factor points scaled to 100, rules give the documented
// points, and the page metadata fits the site's title and description rules.
import assert from "node:assert/strict";
import { appraise, segment, parseInput, lengthPoints, agePoints, tldPoints, tierOf } from "@/lib/appraisal/appraise";
import { APPRAISAL_DESCRIPTION as DESCRIPTION, APPRAISAL_TITLE } from "@/lib/appraisal/meta";
import { fullSearchTitle, META_DESCRIPTION_RANGE, TITLE_MAX } from "@/lib/site";
import rdap from "@/data/rdap-dns.json";
import { FACTS } from "@/lib/blog/facts";
import { readFileSync } from "node:fs";

const now = new Date("2026-12-27T00:00:00Z");
for (const d of ["pizza.com", "cloud.io", "greenhome.net", "blue-widgets-online.store", "xq7z.ai", "123.com", "ibm.com"]) {
  for (const created of [null, "2001-05-01T00:00:00Z"]) {
    const a = appraise(d, created, now)!;
    const got = a.factors.reduce((s, f) => s + f.points, 0), max = a.factors.reduce((s, f) => s + f.max, 0);
    assert.equal(a.score, Math.round((got / max) * 100), d);
    assert.equal(max, created ? 100 : 90, d);
    assert.equal(a.tier, tierOf(a.score));
    for (const f of a.factors) assert.ok(f.points >= 0 && f.points <= f.max, `${d} ${f.key}`);
  }
}
assert.deepEqual(segment("greenhome"), ["green", "home"]);
assert.deepEqual(segment("pizza"), ["pizza"]);
assert.equal(segment("xqzt"), null);
assert.deepEqual(appraise("blue-widgets-online.store")!.words, ["blue", "widgets", "online"]);
assert.deepEqual(parseInput("https://WWW.Example.com/path?q=1"), { domain: "example.com", label: "example", tld: "com" });
assert.equal(parseInput("not a domain"), null);
assert.equal(parseInput("-bad.com"), null);
assert.equal(lengthPoints(4), 18);
assert.equal(agePoints(25), 10);
assert.equal(agePoints(0), 2);
assert.equal(tldPoints("com").points, 25);
assert.equal(tldPoints("de").points, 7);
assert.equal(tldPoints("shop").points, 6);
assert.equal(appraise("pizza.com", "1994-08-04T00:00:00Z", now)!.factors.find((f) => f.key === "age")!.points, 10);
// registry servers only, https, never NameSilo's
for (const u of Object.values((rdap as { servers: Record<string, string> }).servers)) { assert.match(u, /^https:\/\//); assert.doesNotMatch(u, /namesilo/i); }
// title and description rules (lib/site.ts)
assert.ok(fullSearchTitle(APPRAISAL_TITLE).length <= TITLE_MAX);
assert.ok(DESCRIPTION.length >= META_DESCRIPTION_RANGE[0] && DESCRIPTION.length <= META_DESCRIPTION_RANGE[1], `description ${DESCRIPTION.length}`);
assert.doesNotMatch(DESCRIPTION, /\bbest\b/i);
// Saw.com appraisal section and FAQ (2026-12-28): every claim is in the recorded saw.com/appraisals quote.
const sawQuote = FACTS.sources.sawAppraisals.quote;
assert.equal(FACTS.sources.sawAppraisals.url, "https://saw.com/appraisals");
const factors = FACTS.valuation.sawAppraisalMethod.value.replace(/^its own valuation model: /, "");
assert.ok(sawQuote.includes(`looks at ${factors}`), "factors match the quote");
for (const claim of ["own valuation model", "lists the reasons next to the value", "Some results come from Estibot instead", "carry the Estibot logo"]) assert.ok(sawQuote.includes(claim), claim);
// The page copy lives in lib/appraisal/page-copy.ts (shared with /appraisal.md, AI layer 2026-12-29).
const page = readFileSync("app/(en)/appraisal/page.tsx", "utf8") + readFileSync("lib/appraisal/page-copy.ts", "utf8");
assert.match(page, /How does Saw\.com's domain appraisal work\?/);
assert.match(page, /Other free domain appraisals and how they work/);
assert.doesNotMatch(page, /\bbest\b/i);
console.log("qa:appraisal OK");
