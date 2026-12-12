import type { AnyLocale } from "./config";
import { formatDate, formatList, formatNumber, formatPercent, formatUsd, type DateStyle } from "./format";
import { LOCALE_INFO } from "./config";
import { properNouns } from "./names";

/**
 * Segment translation memory with placeholder masking.
 *
 * Every visible English text run (a block's inline content, an attribute, a JSON-LD string or a
 * Markdown line) becomes a catalog key in which the values that must never change are replaced by
 * ICU arguments: prices {p0}, numbers {x0}, percentages {pc0}, dates {d0}, date ranges {dr0},
 * ordinals {o0}, proper nouns {n0} (registrars, registries, publishers), extensions {t0}, URLs,
 * domains, paths and e-mail addresses {u0}, and conjunction lists of names or extensions {l0}.
 * Inline elements become ICU tags <g0>…</g0> (empty for atomic elements such as code).
 *
 * The translation is an ICU message over the same arguments. At render time the arguments are
 * re-inserted from the live English text, formatted for the locale, so a translation can't change a
 * number, price, date, URL or registrar name, and a price refresh never invalidates a translation.
 */

export type Arg =
  | { type: "p"; raw: string; amount: number; digits: number; sign: string }
  | { type: "x"; raw: string; value: number; digits: number; grouping: boolean }
  | { type: "pc"; raw: string; value: number; digits: number; space: boolean }
  | { type: "d"; raw: string; iso: string; style: DateStyle | "md" }
  | { type: "dr"; raw: string; from: string; to: string }
  | { type: "o"; raw: string; value: number }
  | { type: "n" | "t" | "u"; raw: string }
  | { type: "l"; raw: string; items: string[] }
  /** A verbatim source quote: stays English, rendered with a labelled translation beside it. */
  | { type: "q"; raw: string; inner: string };

export type QuoteRenderer = (arg: { raw: string; inner: string }) => string;

export type Part =
  | { kind: "text"; s: string }
  | { kind: "arg"; arg: Arg }
  | { kind: "open"; g: number }
  | { kind: "close"; g: number };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const M = MONTHS.join("|");
const S = `${SHORT.join("|")}|Sept`;

const pad = (n: number) => String(n).padStart(2, "0");
const monthIndex = (name: string) => {
  const long = MONTHS.indexOf(name);
  if (long >= 0) return long + 1;
  return SHORT.indexOf(name === "Sept" ? "Sep" : name.replace(/\.$/, "")) + 1;
};
const iso = (y: string | number, m: number, d: string | number) => `${y}-${pad(m)}-${pad(Number(d))}`;

function escapeRe(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

let tokenRe: RegExp | null = null;
function tokenizer(): RegExp {
  if (tokenRe) return tokenRe;
  const names = properNouns()
    .sort((a, b) => b.length - a.length)
    .map(escapeRe)
    .join("|");
  const parts = [
    `(?<quote>"[A-Za-z][^"]{9,}"|“[A-Za-z][^”]{9,}”)`,
    `(?<url>https?:\\/\\/[^\\s<>"'\\])]+)`,
    `(?<email>[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+)`,
    `(?<dr1>(?:${M}) \\d{1,2}–\\d{1,2}, \\d{4})`,
    `(?<dr2>(?:${M}) \\d{1,2} – (?:${M}) \\d{1,2}, \\d{4})`,
    `(?<dlong>(?:${M}) \\d{1,2}, \\d{4})`,
    `(?<dmed>(?:${S})\\.? \\d{1,2}, \\d{4})`,
    `(?<dsmy>\\d{1,2} (?:${S})\\.? \\d{4})`,
    `(?<ddmy>\\d{1,2} (?:${M}) \\d{4})`,
    `(?<dmy>(?:${M}) \\d{4})`,
    `(?<dmd>(?:${M}) \\d{1,2}(?![\\d,]))`,
    `(?<diso>\\d{4}-\\d{2}-\\d{2}(?:[T ]\\d{2}:\\d{2}(?::\\d{2})?(?:\\.\\d+)?Z?(?: UTC)?)?)`,
    ...(names ? [`(?<name>(?<![\\w])(?:${names})(?![\\w]))`] : []),
    `(?<domain>(?<![\\w@.\\/-])(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\\.)+(?:[a-z]{2,})(?:\\/[^\\s<>"'\\])]*)?(?![\\w-]))`,
    `(?<path>(?<![\\w.\\/])\\/[a-z0-9][\\w\\-./:*]*)`,
    `(?<price>[-−+]?US\\$\\s?\\d[\\d,]*(?:\\.\\d+)?|[-−+]?\\$\\d[\\d,]*(?:\\.\\d+)?)`,
    `(?<pct>\\d+(?:\\.\\d+)?\\s?%)`,
    `(?<ord>\\b\\d+(?:st|nd|rd|th)\\b)`,
    `(?<num>\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)`,
    `(?<tld>(?<![\\w.\\/])\\.(?:[a-z]{2,}|xn--[a-z0-9-]+)(?:\\.[a-z]{2,})?(?![\\w-]))`,
  ];
  tokenRe = new RegExp(parts.join("|"), "g");
  return tokenRe;
}

function toArg(groups: Record<string, string | undefined>, raw: string): Arg | null {
  if (groups.quote) return { type: "q", raw, inner: raw.slice(1, -1) };
  if (groups.url || groups.email || groups.domain || groups.path) return { type: "u", raw };
  if (groups.name) return { type: "n", raw };
  if (groups.tld) return { type: "t", raw };
  if (groups.dr1) {
    const m = raw.match(/^(\w+) (\d+)–(\d+), (\d{4})$/)!;
    return { type: "dr", raw, from: iso(m[4], monthIndex(m[1]), m[2]), to: iso(m[4], monthIndex(m[1]), m[3]) };
  }
  if (groups.dr2) {
    const m = raw.match(/^(\w+) (\d+) – (\w+) (\d+), (\d{4})$/)!;
    return { type: "dr", raw, from: iso(m[5], monthIndex(m[1]), m[2]), to: iso(m[5], monthIndex(m[3]), m[4]) };
  }
  if (groups.dlong) {
    const m = raw.match(/^(\w+) (\d+), (\d{4})$/)!;
    return { type: "d", raw, iso: iso(m[3], monthIndex(m[1]), m[2]), style: "long" };
  }
  if (groups.dmed) {
    const m = raw.match(/^(\w+)\.? (\d+), (\d{4})$/)!;
    return { type: "d", raw, iso: iso(m[3], monthIndex(m[1]), m[2]), style: "medium" };
  }
  if (groups.dsmy) {
    const m = raw.match(/^(\d+) (\w+)\.? (\d{4})$/)!;
    return { type: "d", raw, iso: iso(m[3], monthIndex(m[2]), m[1]), style: "medium" };
  }
  if (groups.ddmy) {
    const m = raw.match(/^(\d+) (\w+) (\d{4})$/)!;
    return { type: "d", raw, iso: iso(m[3], monthIndex(m[2]), m[1]), style: "long" };
  }
  if (groups.dmy) {
    const m = raw.match(/^(\w+) (\d{4})$/)!;
    return { type: "d", raw, iso: `${m[2]}-${pad(monthIndex(m[1]))}`, style: "month-year" };
  }
  if (groups.dmd) {
    const m = raw.match(/^(\w+) (\d+)$/)!;
    return { type: "d", raw, iso: `2000-${pad(monthIndex(m[1]))}-${pad(Number(m[2]))}`, style: "md" };
  }
  if (groups.diso) return { type: "d", raw, iso: raw, style: "iso" };
  if (groups.price) {
    const sign = /^[-−]/.test(raw) ? "-" : raw.startsWith("+") ? "+" : "";
    const digits = raw.replace(/^[-−+]?(US)?\$\s?/, "");
    return { type: "p", raw, amount: Number(digits.replace(/,/g, "")), digits: digits.split(".")[1]?.length ?? 0, sign };
  }
  if (groups.pct) {
    const value = raw.replace(/\s?%$/, "");
    return { type: "pc", raw, value: Number(value), digits: value.split(".")[1]?.length ?? 0, space: /\s%$/.test(raw) };
  }
  if (groups.ord) return { type: "o", raw, value: Number(raw.replace(/\D/g, "")) };
  if (groups.num) return { type: "x", raw, value: Number(raw.replace(/,/g, "")), digits: raw.split(".")[1]?.length ?? 0, grouping: raw.includes(",") };
  return null;
}

/** Split one English text piece into text and argument parts. */
export function tokenize(text: string): Part[] {
  const out: Part[] = [];
  const re = tokenizer();
  re.lastIndex = 0;
  let last = 0;
  for (let match = re.exec(text); match; match = re.exec(text)) {
    let raw = match[0];
    const groups = (match.groups ?? {}) as Record<string, string | undefined>;
    if (groups.url || groups.domain || groups.path) {
      const trimmed = raw.replace(/[.,;:!?]+$/, "");
      raw = trimmed;
      re.lastIndex = match.index + raw.length;
    }
    const arg = toArg(groups, raw);
    if (!arg) continue;
    if (match.index > last) out.push({ kind: "text", s: text.slice(last, match.index) });
    out.push({ kind: "arg", arg });
    last = match.index + raw.length;
  }
  if (last < text.length) out.push({ kind: "text", s: text.slice(last) });
  return out;
}

/** "A, B and C" / "A and B" (names or extensions) → one list argument formatted by Intl.ListFormat. */
function compressLists(parts: Part[]): Part[] {
  const out: Part[] = [];
  let i = 0;
  const listable = (part: Part | undefined, type?: string) =>
    part?.kind === "arg" && (part.arg.type === "n" || part.arg.type === "t") && (!type || part.arg.type === type);
  while (i < parts.length) {
    const first = parts[i];
    if (!listable(first)) {
      out.push(first);
      i += 1;
      continue;
    }
    const type = (first as { arg: Arg }).arg.type;
    const items = [(first as { arg: Arg }).arg.raw];
    let j = i + 1;
    let closed = false;
    while (j + 1 < parts.length) {
      const sep = parts[j];
      const next = parts[j + 1];
      if (sep.kind !== "text" || !listable(next, type)) break;
      if (sep.s === ", ") {
        items.push((next as { arg: Arg }).arg.raw);
        j += 2;
        continue;
      }
      if (sep.s === " and " || sep.s === ", and ") {
        items.push((next as { arg: Arg }).arg.raw);
        j += 2;
        closed = true;
      }
      break;
    }
    // "X and X" (the same name twice, e.g. "at catch.club and catch.club catches it") is a sentence, not a list.
    if (closed && items.length >= 2 && new Set(items).size === items.length) {
      const raw = parts
        .slice(i, j)
        .map((part) => (part.kind === "text" ? part.s : part.kind === "arg" ? part.arg.raw : ""))
        .join("");
      out.push({ kind: "arg", arg: { type: "l", raw, items } });
      i = j;
    } else {
      out.push(first);
      i += 1;
    }
  }
  return out;
}

const ESCAPES: Array<[RegExp, string]> = [
  [/&/g, "&amp;"],
  [/</g, "&lt;"],
  [/>/g, "&gt;"],
  [/\{/g, "&#123;"],
  [/\}/g, "&#125;"],
];
export const escapeText = (s: string) => ESCAPES.reduce((acc, [re, rep]) => acc.replace(re, rep), s);
export const unescapeText = (s: string) =>
  s.replace(/&#123;/g, "{").replace(/&#125;/g, "}").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

export type Segment = { key: string; args: Record<string, Arg>; hasWords: boolean };

/** Build the catalog key and argument table for a sequence of parts. */
export function buildSegment(rawParts: Part[]): Segment {
  const parts = compressLists(rawParts);
  const counters: Record<string, number> = {};
  const args: Record<string, Arg> = {};
  let key = "";
  for (const part of parts) {
    if (part.kind === "text") key += escapeText(part.s);
    else if (part.kind === "open") key += `<g${part.g}>`;
    else if (part.kind === "close") key += `</g${part.g}>`;
    else {
      const n = counters[part.arg.type] ?? 0;
      counters[part.arg.type] = n + 1;
      const name = `${part.arg.type}${n}`;
      args[name] = part.arg;
      key += `{${name}}`;
    }
  }
  key = key.replace(/\s+/g, " ").trim();
  const words = key.replace(/\{[a-z]+\d+\}/g, "").replace(/<\/?g\d+>/g, "").replace(/&[#\w]+;/g, "");
  return { key, args, hasWords: /\p{L}{2,}/u.test(words) };
}

/** A plain string (attribute, JSON-LD, metadata) as a segment. */
export function segmentOf(text: string): Segment {
  return buildSegment(tokenize(text));
}

function ordinal(value: number, locale: AnyLocale) {
  if (locale === "de") return `${value}.`;
  if (locale === "es") return `${value}.º`;
  if (locale === "pt-br") return `${value}º`;
  return String(value);
}

/** Format one argument for the locale (prices stay USD; names, URLs and extensions verbatim). */
export function formatArg(arg: Arg, locale: AnyLocale, quote?: QuoteRenderer): string {
  if (arg.type === "q") return quote ? quote(arg) : arg.raw;
  if (locale === "en") return arg.raw;
  switch (arg.type) {
    case "p": {
      const value = formatUsd(arg.amount, locale, arg.digits);
      return arg.sign === "-" ? `−${value}` : arg.sign === "+" ? `+${value}` : value;
    }
    case "x":
      // Codes and zero-padded parts ("04" in a date-like slug, phone numbers) keep their digits as written.
      if (/^0\d/.test(arg.raw) || (!arg.grouping && arg.digits === 0 && arg.raw.length > 4)) return arg.raw;
      return formatNumber(arg.value, locale, { fractionDigits: arg.digits, grouping: arg.grouping });
    case "pc":
      return formatPercent(arg.value, locale, arg.digits);
    case "d":
      if (arg.style === "md") {
        return new Intl.DateTimeFormat(LOCALE_INFO[locale].intl, { month: "long", day: "numeric", timeZone: "UTC" }).format(
          new Date(`${arg.iso}T00:00:00Z`)
        );
      }
      return formatDate(arg.iso, locale, arg.style);
    case "dr": {
      const fmt = new Intl.DateTimeFormat(LOCALE_INFO[locale].intl, { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
      return fmt.formatRange(new Date(`${arg.from}T00:00:00Z`), new Date(`${arg.to}T00:00:00Z`));
    }
    case "o":
      return ordinal(arg.value, locale);
    case "l":
      return formatList(arg.items, locale);
    default:
      return arg.raw;
  }
}

export type TemplateNode = { kind: "text"; s: string } | { kind: "arg"; name: string } | { kind: "tag"; g: number; children: TemplateNode[] };

/** Parse an ICU-subset message: text, {arg} and <gN>…</gN>. Throws on malformed input. */
export function parseTemplate(template: string): TemplateNode[] {
  let i = 0;
  function parse(until: number | null): TemplateNode[] {
    const nodes: TemplateNode[] = [];
    let text = "";
    const flush = () => {
      if (text) nodes.push({ kind: "text", s: unescapeText(text) });
      text = "";
    };
    while (i < template.length) {
      const rest = template.slice(i);
      const close = rest.match(/^<\/g(\d+)>/);
      if (close) {
        if (until === null || Number(close[1]) !== until) throw new Error(`Unbalanced </g${close[1]}> in: ${template}`);
        i += close[0].length;
        flush();
        return nodes;
      }
      const open = rest.match(/^<g(\d+)>/);
      if (open) {
        flush();
        i += open[0].length;
        nodes.push({ kind: "tag", g: Number(open[1]), children: parse(Number(open[1])) });
        continue;
      }
      const arg = rest.match(/^\{([a-z]+\d+)\}/);
      if (arg) {
        flush();
        i += arg[0].length;
        nodes.push({ kind: "arg", name: arg[1] });
        continue;
      }
      if (rest[0] === "{" || rest[0] === "}" || rest[0] === "<") throw new Error(`Stray "${rest[0]}" in: ${template}`);
      text += rest[0];
      i += 1;
    }
    if (until !== null) throw new Error(`Unclosed <g${until}> in: ${template}`);
    flush();
    return nodes;
  }
  return parse(null);
}

/** Placeholder signature of a key or translation: sorted args and tags, for preservation checks. */
export function signature(template: string): string {
  const args = [...template.matchAll(/\{([a-z]+\d+)\}/g)].map((m) => m[1]).sort();
  const tags = [...template.matchAll(/<g(\d+)>/g)].map((m) => `g${m[1]}`).sort();
  return [...args, ...tags].join(",");
}

/** Render a template to plain text (attributes, JSON-LD, metadata, Markdown). */
export function renderText(
  template: string,
  args: Record<string, Arg>,
  locale: AnyLocale,
  tagText?: (g: number, inner: string) => string,
  quote?: QuoteRenderer
): string {
  const render = (nodes: TemplateNode[]): string =>
    nodes
      .map((node) => {
        if (node.kind === "text") return node.s;
        if (node.kind === "arg") {
          const arg = args[node.name];
          return arg ? formatArg(arg, locale, quote) : `{${node.name}}`;
        }
        const inner = render(node.children);
        return tagText ? tagText(node.g, inner) : inner;
      })
      .join("");
  return render(parseTemplate(template));
}
