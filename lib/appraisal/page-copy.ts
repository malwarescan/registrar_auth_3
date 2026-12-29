/**
 * /appraisal page copy, read by the page (app/(en)/appraisal/page.tsx) and its Markdown copy (lib/pages/markdown.ts).
 * Saw.com's free appraisal is described only from its recorded appraisal page (data/blog-facts.json
 * sources.sawAppraisals, Saw.com site source commit 67e3e18). Searches: "saw.com appraisal", "saw.com domain appraisal".
 */
import { appraise, TIERS, type Appraisal } from "./appraise";
import { FACTS, fmtDate } from "@/lib/blog/facts";

export const SAW = FACTS.sources.sawAppraisals;
export const SAW_CHECKED = fmtDate(SAW.checked);
export const SAW_FACTORS = FACTS.valuation.sawAppraisalMethod.value.replace(/^its own valuation model: /, "");
export const EXAMPLES = ["pizza.com", "cloud.io", "greenhome.net", "quantumleap.co", "blue-widgets-online.store", "xq7z.ai"];

/** The example names, scored on name factors only, highest first. */
export const exampleAppraisals = (): Appraisal[] => EXAMPLES.map((d) => appraise(d)!).sort((a, b) => b.score - a.score);

export const APPRAISAL_H1 = "Free domain appraisal: a value score you can check";
export const appraisalIntro = (examples: Appraisal[]) =>
  `Enter a domain name to get a 0–100 appraisal score. Every point comes from a published rule: the extension (up to 25 points), length (20), real words (20), characters (15), how easy it is to say (10) and, for registered names, age from the registry record (10). For example, pizza.com scores ${examples[0].score} before age is counted.`;

export const EXAMPLES_HEADING = "Example appraisals";
export const EXAMPLES_NOTE = "Name factors only (age not counted), scaled to 100.";
export const EXAMPLES_COLUMNS = ["Domain", "Score", "Tier", "Words found"];
export const exampleWords = (a: Appraisal) => (a.words ? a.words.join(" + ") : "none");

export const RULES_HEADING = "How the appraisal score is calculated";
export const RULES: { lead: string; text: string }[] = [
  { lead: "Extension, up to 25:", text: ".com 25; .net and .org 16; .io and .ai 15; .co 14; .app and .dev 12; .me 11; .tv 10; .xyz and .info 8; other country codes 7; other generic extensions 6." },
  { lead: "Length, up to 20:", text: "3 characters or fewer 20; 4: 18; 5: 16; 6–7: 13; 8–10: 9; 11–14: 5; 15 or more: 1. Half points when letters and digits are mixed." },
  { lead: "Words, up to 20:", text: "one common English word 13–20 by how common it is; two words 9–15; three words 7; four or more 3; not made of English words 4; three letters or fewer 12; digits only 12 (4 or fewer) or 4." },
  { lead: "Characters, up to 15:", text: "letters only 15; digits only 13 (4 or fewer) or 7; one or more hyphens 5; digits mixed with letters 4; both 1." },
  { lead: "Pronounceability, up to 10:", text: "ordinary words 10 (6 for four or more words); short enough to spell out 8; alternating vowels and consonants 8; a run of 3 consonants 5; longer runs 1." },
  { lead: "Age, up to 10:", text: "from the registration date in the registry's RDAP record; 20+ years 10, 10–19 8, 5–9 6, 1–4 4, under 1 year 2." },
];
export const TIERS_TEXT = `Tiers: ${TIERS.map(([min, t], i) => `${t} ${min}${i === 0 ? "+" : `–${TIERS[i - 1][0] - 1}`}`).join(", ")}.`;
export const RULES_NOTE =
  "Word list: common English words from wordfreq (Robyn Speer, CC BY-SA 4.0). Registry records from the RDAP servers listed by IANA. The same rules run on every name. The other NameMog scores are explained on [the methodology page](/methodology).";

export const OTHER_HEADING = "Other free domain appraisals and how they work";
export const OTHER_TEXT = `**Saw.com's free appraisal** gives a value from Saw.com's own valuation model. The model looks at ${SAW_FACTORS}, and Saw.com lists the reasons next to the value. Some results come from Estibot instead, and those carry the Estibot logo.`;
export const OTHER_SOURCE = `Source: [Saw.com's free domain appraisal page](${SAW.url}), checked ${SAW_CHECKED}.`;

export const FAQ_HEADING = "Questions";
export const APPRAISAL_FAQS = [
  { q: "Why doesn't this appraisal give a dollar value?", a: "A dollar figure from an automated appraisal is an estimate from past sales of names that look similar; what a name actually sells for depends on a buyer who wants it. This score shows the factors such estimates weigh and how the name does on each, so you can see why it scores the way it does." },
  { q: "How is this different from GoDaddy's domain appraisal?", a: "GoDaddy's appraisal tool returns an estimated dollar value from a model trained on domain sales. This page scores the same kinds of signals (extension, length, real words, characters, age) with fixed published rules and shows the points for each, without a price." },
  { q: "What makes a domain name valuable?", a: "Names that are short, made of one or two common words, free of hyphens and digits, easy to say, and on .com score highest. Age adds points: a name registered for many years has usually been renewed by someone who valued it." },
  { q: "Does the age of a domain affect its value?", a: "In this score, yes: up to 10 points, from the registration date in the registry's RDAP record (20 years or more: 10 points; 10 to 19: 8; 5 to 9: 6; 1 to 4: 4; under a year: 2)." },
  { q: "How does Saw.com's domain appraisal work?", a: `Saw.com's free appraisal comes from its own valuation model, which looks at ${SAW_FACTORS}, and lists the reasons next to the value. Some results come from Estibot instead and carry the Estibot logo. That is how Saw.com's appraisal page describes it (checked ${SAW_CHECKED}).` },
  { q: "What does the score not measure?", a: "Traffic, backlinks, past sales, how much advertisers pay for the keyword, and trademarks. Check trademarks before buying or selling a name." },
];
