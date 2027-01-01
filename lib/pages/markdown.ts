/**
 * Markdown copies of the non-article pages (AI layer 2026-12-29), served at /index.md, /about.md, /methodology.md,
 * /compare.md, /appraisal.md, /guides.md, /blog.md and /answers.md (app/pages-md/[page]/route.ts). Built from the same
 * copy and data as the HTML pages (lib/pages/copy.ts, lib/appraisal/page-copy.ts, GUIDES, posts, answers); the
 * interactive parts (search box, comparison charts, appraisal form) are left out or named by their URL.
 */
import type { PageMd } from "@/lib/ai/paths";
import { ANSWERS_PATH, PILLARS, answerPath, answersForPillar } from "@/lib/answers/answers";
import {
  APPRAISAL_FAQS,
  APPRAISAL_H1,
  EXAMPLES_COLUMNS,
  EXAMPLES_HEADING,
  EXAMPLES_NOTE,
  FAQ_HEADING,
  OTHER_HEADING,
  OTHER_SOURCE,
  OTHER_TEXT,
  RULES,
  RULES_HEADING,
  RULES_NOTE,
  TIERS_TEXT,
  appraisalIntro,
  exampleAppraisals,
  exampleWords,
} from "@/lib/appraisal/page-copy";
import { sellerProceedsMarkdown } from "@/lib/seller-proceeds/markdown";
import { BLANK_CELL_NOTE } from "@/lib/blank-cell";
import { fmtDate } from "@/lib/blog/facts";
import { BLOG_POSTS, blogPostPath, listPosts } from "@/lib/blog/posts";
import { relatedArticles } from "@/lib/blog/related";
import { GUIDES } from "@/lib/guides/guides";
import { OVERALL_SCORE_NOTE, SIGNAL_MODEL } from "@/lib/guides/signal-model";
import { getSiteUrl } from "@/lib/site";
import * as C from "./copy";

/** Absolute links so the Markdown works outside the site. */
function absolutize(md: string): string {
  const site = getSiteUrl();
  return md.replace(/\]\((\/[^)\s]*)\)/g, (_, p) => `](${site}${p})`);
}

const cell = (t: string) => t.replace(/\|/g, "\\|").replace(/\n/g, " ");
const table = (columns: string[], rows: string[][]) =>
  [`| ${columns.map(cell).join(" | ")} |`, `| ${columns.map(() => "---").join(" | ")} |`, ...rows.map((r) => `| ${r.map(cell).join(" | ")} |`)].join("\n");
const links = (items: C.LinkItem[]) => items.map((l) => `- [${l.label}](${l.href})`).join("\n");
const situations = (items: C.Situation[]) => items.map((g) => `- ${g.situation}: [${g.label}](${g.href})`).join("\n");

function doc(path: string, h1: string, parts: string[]): string {
  return absolutize([`# ${h1}`, `Canonical: ${getSiteUrl()}${path}`, ...parts.filter(Boolean)].join("\n\n")) + "\n";
}

function home(): string {
  const related = relatedArticles("/");
  return doc("/", C.HOME_H1, [
    C.HOME_INTRO,
    `## ${C.HOME_GUIDES_HEADING}`,
    situations(C.DECISION_GUIDES),
    links(C.HOME_GUIDES_LINKS),
    ...(related.length ? ["## Related articles", links(related.map((l) => ({ href: l.href, label: l.title }))), "[All blog posts](/blog)"] : []),
    `## ${C.HOME_MARKET_HEADING}`,
    situations(C.MARKET_LINKS),
    `[${C.HOME_MARKET_LINK.label}](${C.HOME_MARKET_LINK.href})`,
  ]);
}

function about(): string {
  return doc("/about", C.ABOUT_H1, [
    C.ABOUT_INTRO,
    ...C.ABOUT_SECTIONS.flatMap((s) => [`## ${s.heading}`, ...s.paragraphs]),
    `## ${C.ABOUT_START_HEADING}`,
    links(C.ABOUT_START),
  ]);
}

function methodology(): string {
  return doc("/methodology", C.METHODOLOGY_H1, [
    `Updated ${fmtDate(C.METHODOLOGY_MODIFIED)}`,
    C.METHODOLOGY_INTRO,
    `## ${C.METHODOLOGY_SCORES_HEADING}`,
    ...Object.values(SIGNAL_MODEL).map((s) => `### ${s.label}\n\n${s.computedFrom}\n\n**${C.METHODOLOGY_LIMITS_LABEL}** ${s.limits}`),
    `## ${C.METHODOLOGY_OVERALL_HEADING}`,
    OVERALL_SCORE_NOTE,
    C.METHODOLOGY_WEIGHTS_NOTE,
    `## ${C.METHODOLOGY_CHECKS_HEADING}`,
    C.METHODOLOGY_CHECKS.map((c) => `- ${c}`).join("\n"),
    `## ${C.METHODOLOGY_TABLES_HEADING}`,
    `${C.METHODOLOGY_TABLES_TEXT} ${BLANK_CELL_NOTE}`,
  ]);
}

function compare(): string {
  return doc("/compare", C.COMPARE_H1, [
    C.COMPARE_INTRO,
    C.COMPARE_VIEWS.map((v) => `- ${v}`).join("\n"),
    C.COMPARE_NOTE,
    `[${C.COMPARE_EXAMPLE.label}](${C.COMPARE_EXAMPLE.href})`,
  ]);
}

function appraisal(): string {
  const examples = exampleAppraisals();
  return doc("/appraisal", APPRAISAL_H1, [
    appraisalIntro(examples),
    `Appraise a name: [/appraisal?d=example.com](/appraisal?d=example.com)`,
    `## ${EXAMPLES_HEADING}`,
    EXAMPLES_NOTE,
    table(EXAMPLES_COLUMNS, examples.map((a) => [`[${a.domain}](/appraisal?d=${encodeURIComponent(a.domain)})`, String(a.score), a.tier, exampleWords(a)])),
    `## ${RULES_HEADING}`,
    RULES.map((r) => `- **${r.lead}** ${r.text}`).join("\n"),
    TIERS_TEXT,
    RULES_NOTE,
    `## ${OTHER_HEADING}`,
    OTHER_TEXT,
    OTHER_SOURCE,
    `## ${FAQ_HEADING}`,
    ...APPRAISAL_FAQS.map((f) => `### ${f.q}\n\n${f.a}`),
  ]);
}

function guidesIndex(): string {
  const brokers = BLOG_POSTS.find((p) => p.slug === C.GUIDES_INDEX_BROKERS_SLUG)!;
  return doc("/guides", C.GUIDES_INDEX_H1, [
    C.GUIDES_INDEX_INTRO,
    GUIDES.map((g) => `- [${g.question}](/guides/${g.slug}): ${g.metaDescription}`).join("\n"),
    `## ${C.GUIDES_INDEX_COMPARISONS}`,
    `- [${brokers.title}](${blogPostPath(brokers.slug)}): ${brokers.description}`,
    C.GUIDES_INDEX_OUTRO,
  ]);
}

function blogIndex(): string | null {
  const posts = listPosts();
  if (!posts.length) return null;
  return doc("/blog", C.BLOG_INDEX_H1, [
    C.BLOG_INDEX_DESCRIPTION,
    posts.map((p) => `- [${p.title}](${blogPostPath(p.slug)}) (${fmtDate(p.datePublished)}${p.status === "draft" ? " · DRAFT" : ""}): ${p.description}`).join("\n"),
  ]);
}

function answersIndex(): string {
  return doc(ANSWERS_PATH, C.ANSWERS_INDEX_H1, [
    C.ANSWERS_INDEX_INTRO,
    ...PILLARS.flatMap((p) => [
      `## ${p.heading}`,
      `${C.ANSWERS_INDEX_FULL} [${p.title}](${p.href})`,
      answersForPillar(p.id).map((a) => `- [${a.question}](${answerPath(a.slug)}): ${a.metaDescription}`).join("\n"),
    ]),
  ]);
}

/** The HTML path each page copy stands for. */
export const PAGE_MD_PATH: Record<PageMd, string> = {
  index: "/",
  about: "/about",
  methodology: "/methodology",
  compare: "/compare",
  appraisal: "/appraisal",
  "seller-proceeds": "/seller-proceeds",
  guides: "/guides",
  blog: "/blog",
  answers: ANSWERS_PATH,
};

export function pageMarkdown(page: PageMd): string | null {
  switch (page) {
    case "index":
      return home();
    case "about":
      return about();
    case "methodology":
      return methodology();
    case "compare":
      return compare();
    case "appraisal":
      return appraisal();
    case "seller-proceeds":
      return sellerProceedsMarkdown();
    case "guides":
      return guidesIndex();
    case "blog":
      return blogIndex();
    case "answers":
      return answersIndex();
  }
}
