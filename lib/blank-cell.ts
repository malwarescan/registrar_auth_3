/**
 * TAGS-SPEC rule 4: a comparison table never disclaims what a registrar or company lacks. A fact that no source we
 * could read states is a blank cell, not "Not verified" filler. The data keeps its NOT_VERIFIED sentinels so the
 * truth gates still see which values are unsourced; only the printed cell is blanked, here, for every output
 * (HTML, .md mirrors, PDFs, JSON datasets).
 */

/** Filler that must never be printed as a table cell (the start of the cell, case-insensitive). */
export const CELL_FILLER = /^\s*(not verified|not listed|not stated|no record|not published|not disclosed|unverified|unknown|n\/a)\b/i;

/** Same phrases anywhere in a cell, for the tests. */
export const CELL_FILLER_ANYWHERE = /\b(not verified|not listed|not stated|no record|not published|not disclosed|unverified)\b/i;

/** The once-per-site explanation, printed on /methodology. */
export const BLANK_CELL_NOTE = "A blank cell means no source we could read states it.";

/** A table cell as printed: filler becomes "". */
export const blankCell = (cell: string): string => (CELL_FILLER.test(cell) ? "" : cell);

/**
 * Lack and fetch-block wording that no printed page, .md copy, llms.txt or PDF may carry (owner rules 2026-12-14/16:
 * say only what is known; never say a page refused us or didn't state something). "A registrar may refuse a transfer"
 * is a policy fact and stays allowed.
 */
export const LACK_WORDING =
  /.{0,60}(not verified|refuses? automated|refused the (plain )?(request|GET)|\bHTTP 403\b|returned (a )?(HTTP )?403|bot challenge|could not (verify|confirm|read|check|be read|re-?fetch)|we could not|does not say|doesn't say|without saying|not stated|pages? we could read|could be reached|we could reach|page loaded|no recourse|states? no separate|doesn't publish|does not publish|states? no rate).{0,30}/i;
