import { blankCell } from "../blank-cell";
import type { Guide, GuideSection, GuideTable, MicroTable } from "./guides";
import { REGISTRARS, REGISTRAR_ORDER, fmtDate, registrarRows } from "./facts";
import { SIGNAL_MODEL } from "./signal-model";
import { getSiteUrl } from "@/lib/site";

/**
 * Guides that use the harness layout show a "Copy page" button and a "View as Markdown" link. Every guide has a Markdown
 * copy at /guides/<slug>.md (AI layer 2026-12-29); the button stays on the harness guides only, so no page gains visible content.
 */
export function hasCopyPageButton(guide: Guide): boolean {
  return Boolean(guide.shortVersion);
}

const cell = (t: string) => t.replace(/\|/g, "\\|").replace(/\n/g, " ");

function table(columns: string[], rows: string[][], caption?: string): string {
  const out = [`| ${columns.map(cell).join(" | ")} |`, `| ${columns.map(() => "---").join(" | ")} |`];
  for (const r of rows) out.push(`| ${r.map((c, i) => cell(i === 0 ? c : blankCell(c))).join(" | ")} |`);
  return (caption ? `${caption}\n\n` : "") + out.join("\n");
}

const section = (s: GuideSection, level = "##") =>
  [
    `${level} ${s.heading}`,
    s.paragraphs.join("\n\n"),
    ...(s.steps?.length ? [s.steps.map((x, i) => `${i + 1}. ${x}`).join("\n")] : []),
    ...(s.table ? [table(s.table.columns, s.table.rows, `*${s.table.caption}*`)] : []),
  ].join("\n\n");
const gtable = (t: GuideTable) => table(t.columns, t.rows, `*${t.caption}*`);
const micro = (t: MicroTable) => table(t.columns, t.rows, `*${t.caption}*`);

/** Absolute links so the copied Markdown works outside the site. */
function absolutize(md: string): string {
  const site = getSiteUrl();
  return md.replace(/\]\((\/[^)\s]*)\)/g, (_, p) => `](${site}${p})`);
}

export function guideToMarkdown(guide: Guide): string {
  const url = `${getSiteUrl()}/guides/${guide.slug}`;
  const parts: string[] = [];
  const answer = Array.isArray(guide.answer) ? guide.answer : [guide.answer];

  parts.push(`# ${guide.question}`);
  parts.push(`Source: ${url} · Updated ${fmtDate(guide.dateModified)}`);
  parts.push(answer.join("\n\n"));

  if (guide.howTo) {
    parts.push(`## ${guide.howTo.heading}`);
    parts.push(guide.howTo.steps.map((x, i) => `${i + 1}. ${x}`).join("\n"));
  }

  if (guide.shortVersion) {
    const sv = guide.shortVersion;
    parts.push(`## ${sv.heading}`);
    parts.push(table(sv.columns, sv.rows, `*${sv.caption}*`));
    parts.push(sv.picks.map((p) => `- ${p}`).join("\n"));
  }

  if (guide.options?.length) {
    parts.push(`## ${guide.optionsHeading ?? "Options"}`);
    if (guide.optionsIntro) parts.push(guide.optionsIntro);
    for (const o of guide.options) {
      parts.push(`### ${o.name}`);
      const chips = [...o.chips.map((c) => `**${c.label}:** ${c.value}`), `**Who it's for:** ${o.whoFor}`, `**Who it isn't for:** ${o.whoNotFor}`];
      parts.push(chips.map((c) => `- ${c}`).join("\n"));
      parts.push(o.what);
      parts.push(o.capabilities.map((c) => `- **${c.lead}** ${c.text}`).join("\n"));
      parts.push(`#### ${o.compareHeading}`);
      parts.push(micro(o.compare));
      parts.push(`**Main differences:**\n\n${o.differences.map((x) => `- ${x}`).join("\n")}`);
      if (o.similarities?.length) parts.push(`**Main similarities:**\n\n${o.similarities.map((x) => `- ${x}`).join("\n")}`);
      parts.push(`**Bottom line:** ${o.bottomLine}`);
    }
  }

  const registrar = () => {
    const rt = guide.registrarTable!;
    const { rows, sources } = registrarRows(rt.columns);
    parts.push(`## ${rt.heading}`);
    parts.push(rt.intro);
    parts.push(table(["Registrar", ...rt.columns.map((c) => c.label)], rows, `*${rt.caption}*`));
    parts.push(
      REGISTRAR_ORDER.map((k) => {
        const r = REGISTRARS[k];
        return `- **${r.name}** — Who it's for: ${r.whoFor} Who it isn't for: ${r.whoNotFor}`;
      }).join("\n"),
    );
    parts.push(`Sources for this table:\n\n${sources.map((s) => `- [${s.label}](${s.url}), checked ${fmtDate(s.checked)}`).join("\n")}`);
  };

  if (guide.registrarTable?.placement === "afterOptions") registrar();
  for (const s of guide.sections ?? []) parts.push(section(s));
  // Order follows the page (app/(en)/guides/[slug]/page.tsx): framework, steps and table come before the example.
  if (guide.framework) {
    parts.push(`## ${guide.framework.heading}`);
    parts.push(guide.framework.intro);
    parts.push(table(["Criterion", "What to check", "What the scores cover"], guide.framework.criteria.map((c) => [c.name, c.check, c.inApp])));
  }
  if (guide.steps) {
    parts.push(`## ${guide.steps.heading}`);
    parts.push(guide.steps.items.map((x, i) => `${i + 1}. ${x}`).join("\n"));
  }
  if (guide.table) {
    parts.push(`## ${guide.table.heading}`);
    parts.push(gtable(guide.table));
  }
  if (guide.example) {
    parts.push(`## ${guide.example.heading}`);
    parts.push(guide.example.intro);
    parts.push(gtable(guide.example.table));
    parts.push(guide.example.verdict);
  }
  if (guide.registrarTable?.placement === "afterExample") registrar();
  for (const s of guide.closing ?? []) parts.push(section(s));
  if (guide.conditions) parts.push(section(guide.conditions));
  if (guide.signalNotes?.length) {
    parts.push(`## ${guide.signalsHeading}`);
    parts.push(guide.signalNotes.map(({ key, note }) => `- [${SIGNAL_MODEL[key].label}](/methodology#${key}): ${note}`).join("\n"));
    parts.push("Scores are 0–100 heuristics computed from the name and your search words, not traffic or ranking data. [Full definitions of every score](/methodology).");
  }
  if (guide.whenNot?.length) {
    parts.push(`## ${guide.whenNotHeading}`);
    parts.push(guide.whenNot.map((x) => `- ${x}`).join("\n"));
  }
  if (guide.mistakes?.length) {
    parts.push(`## ${guide.mistakesHeading}`);
    parts.push(guide.mistakes.map((x) => `- ${x}`).join("\n"));
  }
  if (!hasCopyPageButton(guide)) {
    // The harness guides' Markdown has always ended at the sources; the other guides carry the page's next step and FAQ.
    parts.push(`## Next step\n\n${guide.nextStep.text}\n\n${guide.nextStep.links.map((l) => `- [${l.label}](${l.href})`).join("\n")}`);
    if (guide.faqs.length) parts.push(`## Frequently asked questions\n\n${guide.faqs.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}`);
  }
  if (guide.sources.length) {
    parts.push(`## Sources\n\n${guide.sources.map((s) => `- [${s.label}](${s.href})`).join("\n")}`);
  }
  return absolutize(parts.join("\n\n")) + "\n";
}
