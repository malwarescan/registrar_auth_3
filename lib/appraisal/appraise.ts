/**
 * Domain appraisal score (/appraisal, 2026-12-27). A transparent 0–100 score from fixed rules on the name itself plus,
 * when the registry has a record, the registration age. No dollar estimate: every point comes from a factor the page
 * prints, so the same name always gets the same score and anyone can check it.
 *
 * Factors and maximum points: extension 25, length 20, words 20, characters 15, pronounceability 10, age 10.
 * Without an age (unregistered name, or the registry gave no date) the other five factors are scaled from 90 to 100.
 *
 * Word list: data/words-en.json, the common English words of wordfreq (Robyn Speer, CC BY-SA 4.0) with their Zipf
 * frequency, kept where the word is among the 40,000 most frequent, or among the 80,000 most frequent and in the Webster's word list.
 */
import wordsJson from "@/data/words-en.json";

const WORDS = wordsJson as Record<string, number>;

export type Factor = { key: string; label: string; found: string; points: number; max: number };
export type Appraisal = {
  domain: string; label: string; tld: string; words: string[] | null; factors: Factor[]; score: number; tier: string;
  ageYears: number | null; scaled: boolean;
};

// Extension points: the extensions with the deepest aftermarket first; country codes used as generic (.io, .ai, .co, .me,
// .tv) above other country codes; every other generic extension gets the base.
const TLD_POINTS: Record<string, number> = {
  com: 25, net: 16, org: 16, io: 15, ai: 15, co: 14, app: 12, dev: 12, me: 11, tv: 10, xyz: 8, info: 8,
};
const TLD_REASON: Record<number, string> = {
  25: ".com, the extension with the largest resale market",
  16: "one of the original generic extensions",
  15: "a country code widely used for tech startups",
  14: "a country code widely used as a generic extension",
  12: "a newer generic extension with strong developer use",
  11: "a country code often used as a generic extension",
  10: "a country code often used as a generic extension",
  8: "a widely registered generic extension",
};
const isCcTld = (tld: string) => /^[a-z]{2}$/.test(tld);
export function tldPoints(tld: string): { points: number; reason: string } {
  const p = TLD_POINTS[tld];
  if (p !== undefined) return { points: p, reason: TLD_REASON[p] };
  return isCcTld(tld) ? { points: 7, reason: "a country-code extension, valued mostly in its own country" } : { points: 6, reason: "a newer generic extension with a smaller resale market" };
}

export function lengthPoints(n: number): number {
  if (n <= 3) return 20;
  if (n === 4) return 18;
  if (n === 5) return 16;
  if (n <= 7) return 13;
  if (n <= 10) return 9;
  if (n <= 14) return 5;
  return 1;
}

// plurals: "widgets" counts as a word when "widget" is in the list
const lookup = (w: string): number | undefined => WORDS[w] ?? (w.length > 3 && w.endsWith("s") ? WORDS[w.slice(0, -1)] : undefined);
const zipf = (w: string) => lookup(w) ?? 0;

/** Split a label into the fewest common words, preferring more frequent words; null when it can't be split completely. */
export function segment(label: string): string[] | null {
  const s = label.toLowerCase();
  if (!/^[a-z]+$/.test(s)) return null;
  // best[i] = [word count, -sum of Zipf, words] for s.slice(0, i)
  const best: ([number, number, string[]] | null)[] = Array(s.length + 1).fill(null);
  best[0] = [0, 0, []];
  for (let i = 1; i <= s.length; i++) {
    for (let j = Math.max(0, i - 15); j < i; j++) {
      const prev = best[j];
      const w = s.slice(j, i);
      const z = lookup(w);
      if (!prev || z === undefined) continue;
      const cand: [number, number, string[]] = [prev[0] + 1, prev[1] - z, [...prev[2], w]];
      const cur = best[i];
      if (!cur || cand[0] < cur[0] || (cand[0] === cur[0] && cand[1] < cur[1])) best[i] = cand;
    }
  }
  return best[s.length]?.[2] ?? null;
}



function wordsFactor(label: string, words: string[] | null): Factor {
  const max = 20;
  const letters = label.replace(/-/g, "");
  if (/^[0-9]+$/.test(letters)) return { key: "words", label: "Words", found: "all digits (a numeric name)", points: letters.length <= 4 ? 12 : 4, max };
  if (letters.length <= 3) return { key: "words", label: "Words", found: "a 3-letter-or-shorter name, valued as letters or an acronym", points: 12, max };
  if (!words) return { key: "words", label: "Words", found: "not made of common English words (an invented or foreign word)", points: 4, max };
  const avg = words.reduce((s, w) => s + zipf(w), 0) / words.length;
  const freq = avg >= 5 ? "very common" : avg >= 4 ? "common" : avg >= 3 ? "less common" : "rare";
  if (words.length === 1) return { key: "words", label: "Words", found: `one ${freq} English word ("${words[0]}")`, points: avg >= 5 ? 20 : avg >= 4 ? 17 : avg >= 3 ? 13 : 9, max };
  if (words.length === 2) return { key: "words", label: "Words", found: `two ${freq} English words (${words.map((w) => `"${w}"`).join(" + ")})`, points: avg >= 4.5 ? 15 : avg >= 3.5 ? 12 : 9, max };
  if (words.length === 3) return { key: "words", label: "Words", found: `three English words (${words.map((w) => `"${w}"`).join(" + ")})`, points: 7, max };
  return { key: "words", label: "Words", found: `${words.length} English words joined together`, points: 3, max };
}

function charactersFactor(label: string): Factor {
  const max = 15;
  const hy = label.includes("-"), dg = /[0-9]/.test(label), allDigits = /^[0-9]+$/.test(label);
  if (allDigits) return { key: "chars", label: "Characters", found: "digits only", points: label.length <= 4 ? 13 : 7, max };
  if (!hy && !dg) return { key: "chars", label: "Characters", found: "letters only: no hyphens or digits", points: 15, max };
  if (hy && dg) return { key: "chars", label: "Characters", found: "hyphens and digits mixed with letters", points: 1, max };
  if (hy) return { key: "chars", label: "Characters", found: `${(label.match(/-/g) ?? []).length} hyphen${(label.match(/-/g) ?? []).length > 1 ? "s" : ""}, which people often leave out when typing`, points: 5, max };
  return { key: "chars", label: "Characters", found: "digits mixed with letters, which are easy to mishear", points: 4, max };
}

export function longestConsonantRun(s: string): number {
  let run = 0, best = 0;
  for (const c of s.toLowerCase()) { if (/[bcdfghjklmnpqrstvwxz]/.test(c)) { run++; best = Math.max(best, run); } else run = 0; }
  return best;
}

function pronounceFactor(label: string, words: string[] | null): Factor {
  const max = 10;
  const letters = label.replace(/[^a-z]/gi, "");
  if (!letters.length) return { key: "say", label: "Pronounceability", found: "read out as digits", points: 6, max };
  if (label.replace(/-/g, "").length <= 3 && /[a-z]/i.test(label)) return { key: "say", label: "Pronounceability", found: "short enough to say or spell out", points: 8, max };
  if (words && words.length >= 4) return { key: "say", label: "Pronounceability", found: `spoken as ${words.length} ordinary words, long to say`, points: 6, max };
  if (words) return { key: "say", label: "Pronounceability", found: "spoken as ordinary words", points: 10, max };
  const run = longestConsonantRun(letters);
  const vowels = (letters.match(/[aeiouy]/gi) ?? []).length / letters.length;
  if (run <= 2 && vowels >= 0.3 && vowels <= 0.65) return { key: "say", label: "Pronounceability", found: "easy to say: vowels and consonants alternate", points: 8, max };
  if (run <= 3) return { key: "say", label: "Pronounceability", found: `sayable, with a run of ${run} consonants`, points: 5, max };
  return { key: "say", label: "Pronounceability", found: `hard to say: a run of ${run} consonants`, points: 1, max };
}

export function agePoints(years: number): number {
  if (years >= 20) return 10;
  if (years >= 10) return 8;
  if (years >= 5) return 6;
  if (years >= 1) return 4;
  return 2;
}

export const TIERS: [number, string][] = [[85, "Exceptional"], [70, "Strong"], [50, "Moderate"], [30, "Limited"], [0, "Weak"]];
export const tierOf = (score: number) => TIERS.find(([min]) => score >= min)![1];

/** Normalize input such as "https://www.Example.com/path" to { label, tld }; null if it isn't a domain name. */
export function parseInput(input: string): { domain: string; label: string; tld: string } | null {
  const d = input.trim().toLowerCase().replace(/^[a-z]+:\/\//, "").replace(/[/?#].*$/, "").replace(/:\d+$/, "").replace(/^www\./, "").replace(/\.+$/, "");
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d) || d.length > 253) return null;
  const parts = d.split(".");
  const label = parts[parts.length - 2];
  if (!label || label.startsWith("-") || label.endsWith("-") || label.length > 63) return null;
  return { domain: `${label}.${parts[parts.length - 1]}`, label, tld: parts[parts.length - 1] };
}

export function appraise(domain: string, created: string | null = null, now = new Date()): Appraisal | null {
  const p = parseInput(domain);
  if (!p) return null;
  // hyphenated names: each part is split on its own (blue-widgets -> "blue" + "widgets")
  const parts = p.label.split("-").filter(Boolean).map(segment);
  const words = parts.length && parts.every(Boolean) ? (parts as string[][]).flat() : null;
  const t = tldPoints(p.tld);
  const mixed = /[0-9]/.test(p.label) && /[a-z]/.test(p.label);
  const factors: Factor[] = [
    { key: "tld", label: "Extension", found: `.${p.tld}: ${t.reason}`, points: t.points, max: 25 },
    { key: "length", label: "Length", found: `${p.label.length} character${p.label.length === 1 ? "" : "s"}${mixed ? " (half points: letters and digits mixed)" : ""}`, points: mixed ? Math.floor(lengthPoints(p.label.length) / 2) : lengthPoints(p.label.length), max: 20 },
    wordsFactor(p.label, words),
    charactersFactor(p.label),
    pronounceFactor(p.label, words),
  ];
  let ageYears: number | null = null;
  if (created && !Number.isNaN(Date.parse(created))) {
    ageYears = Math.floor((now.getTime() - Date.parse(created)) / (365.25 * 86_400_000));
    factors.push({ key: "age", label: "Age", found: `registered ${created.slice(0, 10)} (${ageYears} year${ageYears === 1 ? "" : "s"} ago)`, points: agePoints(ageYears), max: 10 });
  }
  const got = factors.reduce((s, f) => s + f.points, 0), max = factors.reduce((s, f) => s + f.max, 0);
  const score = Math.round((got / max) * 100);
  return { domain: p.domain, label: p.label, tld: p.tld, words, factors, score, tier: tierOf(score), ageYears, scaled: max !== 100 };
}
