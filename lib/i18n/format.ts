import { LOCALE_INFO, type AnyLocale } from "./config";

/**
 * Shared formatters. Prices are always the registrar's published USD (never converted); only the
 * display format follows the locale ("19,99 US$" es, "US$ 19,99" pt-BR, "19,99 $" de). Machine
 * values (JSON-LD, /data, CSV) keep dot decimals and priceCurrency "USD".
 */

const intl = (locale: AnyLocale) => LOCALE_INFO[locale].intl;

export function formatUsd(amount: number, locale: AnyLocale, fractionDigits?: number): string {
  const digits = fractionDigits ?? (Number.isInteger(amount) ? 0 : 2);
  return new Intl.NumberFormat(intl(locale), {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
}

export function formatNumber(value: number, locale: AnyLocale, options: { fractionDigits?: number; grouping?: boolean } = {}): string {
  const digits = options.fractionDigits ?? 0;
  return new Intl.NumberFormat(intl(locale), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    useGrouping: options.grouping ?? false,
  }).format(value);
}

export function formatPercent(value: number, locale: AnyLocale, fractionDigits = 0): string {
  return new Intl.NumberFormat(intl(locale), {
    style: "percent",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value / 100);
}

export type DateStyle = "long" | "medium" | "month-year" | "iso";

export function formatDate(iso: string, locale: AnyLocale, style: DateStyle = "long"): string {
  if (style === "iso") return iso;
  const date = new Date(iso.length === 7 ? `${iso}-01T00:00:00Z` : iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(date.getTime())) return iso;
  const options: Intl.DateTimeFormatOptions =
    style === "month-year"
      ? { month: "long", year: "numeric", timeZone: "UTC" }
      : style === "medium"
        ? { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }
        : { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" };
  return new Intl.DateTimeFormat(intl(locale), options).format(date);
}

export function formatList(items: string[], locale: AnyLocale, type: "conjunction" | "disjunction" = "conjunction"): string {
  return new Intl.ListFormat(intl(locale), { style: "long", type }).format(items);
}
