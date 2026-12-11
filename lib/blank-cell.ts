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
