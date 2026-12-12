/** Date the committed catalogs were last translated or revised. */
export const TRANSLATED_ON = "2026-12-12";

/**
 * Who reviewed the committed catalogs. An AI editorial pass (accuracy against the English, fluency,
 * terminology, grammar, search wording, titles and meta lengths) was run on every segment of every
 * locale; the log is citations/i18n-2026-12-11/qa/namemog/REVIEW-LOG.md. No native-speaker (human)
 * review has been done, so no page, disclosure or data file may claim one.
 */
export const REVIEW_STATUS = "AI editorial review";

/** Native-speaker (human) review per locale. Still pending; pages ship indexable. */
export const NATIVE_REVIEW = { es: "pending", "pt-br": "pending", de: "pending" } as const;
