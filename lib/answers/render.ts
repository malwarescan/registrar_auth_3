import { blankCell } from "../blank-cell";
import { mentionsIn } from "@/lib/entities";
import { getSiteUrl, ORG_ID, WEBSITE_ID, OG_IMAGE } from "@/lib/site";
import { AHEAD_FEES_HEADING, ANSWERS, ANSWERS_PATH, PILLARS, answerBadges, answerPath, answerRowTags, answerSources, answerTagSummaries, answersForPillar, getAnswer, pillar, type Answer } from "./answers";
import { SRC, fmtDate, type SrcId } from "./facts";
import { aheadLinks } from "./cross-links";
import { LOWEST_LISTING_PCT } from "@/lib/tags/marketplace";
import { TAG_DEFS, TAG_PLACEMENT_NOTE, cellBadge, tagsAsText, type TagSlug } from "@/lib/tags/tags";

/** "How this was checked" opening line (HTML and Markdown). */
export const CHECKED_TEXT =
  "Each value comes from the marketplace's own page, fetched with a plain request on the date shown beside each source. NameSilo's Marketplace support page was read in a browser on 11 December 2026.";

/** CHECKED_TEXT plus, on pages citing a rendered-page capture, which companies' pages were read that way and when. */
export function checkedText(a: Answer): string {
  const base = a.checkedNote ?? CHECKED_TEXT;
  const rendered = answerSources(a).filter((id) => (SRC[id] as { method?: string }).method);
  if (!rendered.length) return base;
  const who = [...new Set(rendered.map((id) => SRC[id].label.split(":")[0].replace(/ help$/, "")))];
  const list = who.length < 2 ? who.join("") : `${who.slice(0, -1).join(", ")} and ${who.at(-1)}`;
  const dates = [...new Set(rendered.map((id) => fmtDate(SRC[id].checked)))].join(" and ");
  return `${base} The ${list} pages dated ${dates} were read from a rendered capture of the page on that date.`;
}

/** "How tags are assigned": one line per tag that the page's table uses (name, rule, data used). */
export function answerTagMethod(a: Answer): { slug: TagSlug; label: string; rule: string; data: SrcId[] }[] {
  if (a.tagCols === undefined) return [];
  const tags = answerRowTags(a);
  const used = new Set(tags.flat());
  // Data used = the pages whose statements fired the tag on this table (lowest commission: the page stating the lowest rate).
  const fromRows = (slug: Exclude<TagSlug, "lowest-commission">) => [
    ...new Set(a.rows.flatMap((r, i) => (tags[i].includes(slug) && r.tag?.evidence?.[slug] ? (Object.keys(SRC) as SrcId[]).filter((k) => SRC[k].url === r.tag!.evidence![slug]!.url) : []))),
  ];
  const data: Partial<Record<TagSlug, SrcId[]>> = {
    "lowest-commission": ["porkbunMarketplaceTerms"],
    "no-escrow-fee": fromRows("no-escrow-fee"),
    "no-listing-fee": fromRows("no-listing-fee"),
    "no-minimum": fromRows("no-minimum"),
  };
  const rules: Partial<Record<TagSlug, string>> = {
    "lowest-commission": `the seller listing commission equals the lowest listing commission stated by the marketplaces on our selling pages (Porkbun, NameSilo Marketplace, Atom, Saw.com, Dynadot, Namecheap, Sedo and Afternic), currently ${LOWEST_LISTING_PCT}%; every marketplace at that rate is tagged, including when the table shows only some of them.`,
    "no-escrow-fee": "the marketplace's own page states there is no escrow or transaction fee on marketplace sales.",
    "no-listing-fee": "the marketplace's own page states there is no fee to list (Atom: Standard and Plus listings).",
    "no-minimum": "the marketplace's own page states there is no minimum commission or fee (Sedo: .com and other Category I extensions).",
  };
  return TAG_DEFS.filter((d) => used.has(d.slug) || d.slug === "lowest-commission").map((d) => ({ slug: d.slug, label: d.label, rule: rules[d.slug] ?? d.rule, data: data[d.slug] ?? [] }));
}

const plain = (t: string) => t.replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1");

/** Checked date of a row: the latest check date among its sources. */
export const rowChecked = (sources: (keyof typeof SRC)[]) => sources.map((s) => SRC[s].checked).sort().at(-1)!;

/** External URLs the page links (every row source). */
export const answerCitations = (a: Answer) => answerSources(a).map((id) => SRC[id].url);

export const relatedAnswers = (a: Answer) => a.related.map(getAnswer).filter((x): x is Answer => Boolean(x));

export function answerJsonLd(a: Answer) {
  const site = getSiteUrl();
  const url = `${site}${answerPath(a.slug)}`;
  const org = { "@id": ORG_ID() };
  const text = plain([a.question, a.answer, ...a.notes, ...a.faqs.flatMap((f) => [f.q, f.a])].join(" "));
  const mentions = mentionsIn(text);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: a.question,
        description: a.metaDescription,
        abstract: a.answer,
        datePublished: a.datePublished,
        dateModified: a.dateModified,
        mainEntityOfPage: { "@id": url },
        isPartOf: { "@id": WEBSITE_ID() },
        url,
        image: `${site}${OG_IMAGE.path}`,
        inLanguage: "en",
        author: org,
        publisher: org,
        citation: answerCitations(a),
        ...(mentions.length ? { mentions } : {}),
      },
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: a.question,
        isPartOf: { "@id": WEBSITE_ID() },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        inLanguage: "en",
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        isPartOf: { "@id": url },
        mainEntity: a.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${site}/` },
          { "@type": "ListItem", position: 2, name: "Answers", item: `${site}${ANSWERS_PATH}` },
          { "@type": "ListItem", position: 3, name: a.question, item: url },
        ],
      },
    ],
  };
}

export function answersIndexJsonLd() {
  const site = getSiteUrl();
  const url = `${site}${ANSWERS_PATH}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": url,
        name: "Domain marketplace answers",
        url,
        isPartOf: { "@id": WEBSITE_ID() },
        publisher: { "@id": ORG_ID() },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: PILLARS.flatMap((p) => answersForPillar(p.id)).map((a, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${site}${answerPath(a.slug)}`,
            name: a.question,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${site}/` },
          { "@type": "ListItem", position: 2, name: "Answers", item: url },
        ],
      },
    ],
  };
}

const cell = (t: string) => t.replace(/\|/g, "\\|").replace(/\n/g, " ");

/** Markdown twin, served at /answers/<slug>.md. Same content as the HTML page; links absolute. */
export function answerToMarkdown(a: Answer): string {
  const site = getSiteUrl();
  const up = pillar(a.pillar);
  const cols = [a.rowHeader ?? "Marketplace", ...a.columns, "Checked", "Source"];
  const parts = [
    `# ${a.question}`,
    `Source: ${site}${answerPath(a.slug)} · Updated ${fmtDate(a.dateModified)}`,
    a.answer,
    ...(a.scoreboard ? [`**${a.scoreboard}**`] : []),
    `Full comparison: [${up.title}](${site}${up.href})`,
    ...(a.seeAlso ? [`${a.seeAlso.lead ?? "Broker comparison"}: [${a.seeAlso.label}](${site}${a.seeAlso.href})`] : []),
    ...(a.ahead
      ? [
          `## ${a.ahead.heading}\n\n${a.paysFor ? `### ${a.paysFor.heading}\n\n${a.paysFor.items.map((t) => `- ${t}`).join("\n")}\n\n### ${AHEAD_FEES_HEADING}\n\n` : ""}${a.ahead.items.map((t) => `- ${t}`).join("\n")}${
            aheadLinks(a).length ? `\n\nHead to head: ${aheadLinks(a).map((x) => `[${x.question}](${site}${answerPath(x.slug)}.md)`).join(" · ")}` : ""
          }`,
        ]
      : []),
    ...(a.paysFor && !a.ahead ? [`## ${a.paysFor.heading}\n\n${a.paysFor.items.map((t) => `- ${t}`).join("\n")}`] : []),
    `## ${a.tableHeading}`,
    `*${a.tableCaption}*`,
    [
      `| ${cols.join(" | ")} |`,
      `| ${cols.map(() => "---").join(" | ")} |`,
      ...a.rows.map(
        (r, i) =>
          `| ${[r.name + tagsAsText(cellBadge(answerBadges(a), i, -1)), ...r.cells.map((c, j) => (r.lower?.cells.includes(j) ? `**${blankCell(c)}**` : blankCell(c)) + tagsAsText(cellBadge(answerBadges(a), i, j))), fmtDate(rowChecked(r.sources)), r.sources.map((s) => `[${SRC[s].label}](${SRC[s].url})`).join("; ")].map(cell).join(" | ")} |`,
      ),
    ].join("\n"),
    ...(a.extraTables ?? []).map((x) =>
      [
        `### ${x.heading}`,
        `*${x.caption}*`,
        [`| ${[x.rowHeader, ...x.columns].join(" | ")} |`, `| ${[x.rowHeader, ...x.columns].map(() => "---").join(" | ")} |`, ...x.rows.map((r) => `| ${[r.name, ...r.cells.map(blankCell)].map(cell).join(" | ")} |`)].join("\n"),
      ].join("\n\n"),
    ),
    ...(answerTagSummaries(a).length ? [answerTagSummaries(a).join(" ")] : []),
    ...a.notes,
  ];
  if (a.steps) parts.push(`## ${a.steps.heading}`, a.steps.items.map((s, i) => `${i + 1}. ${s}`).join("\n"));
  parts.push("## Frequently asked questions", ...a.faqs.map((f) => `### ${f.q}\n\n${f.a}`));
  parts.push(
    "## How this was checked",
    checkedText(a),
    ...(answerTagMethod(a).length
      ? [
          `### How tags are assigned\n\nEach tag is the output of a rule over the sourced values, and the same rule runs on every row; a row gets a tag only from a value its own page states. ${TAG_PLACEMENT_NOTE}\n\n${answerTagMethod(a)
            .map((t) => `- **${t.label}**: ${t.rule} Data: ${t.data.map((s) => `[${SRC[s].label}](${SRC[s].url})`).join("; ")}.`)
            .join("\n")}`,
        ]
      : []),
    `## Sources\n\n${answerSources(a)
      .map((s) => `- [${SRC[s].label}](${SRC[s].url}), checked ${fmtDate(SRC[s].checked)}`)
      .join("\n")}`,
  );
  const related = relatedAnswers(a);
  if (related.length) parts.push(`## Related answers\n\n${related.map((r) => `- [${r.question}](${site}${answerPath(r.slug)}.md)`).join("\n")}`);
  parts.push(`Full comparison: [${up.title}](${site}${up.href})`);
  return parts.join("\n\n") + "\n";
}

export { ANSWERS };
