/** /seller-proceeds.md: the calculator page's preset tables and copy (the form is named by its URL). */
import { SRC, fmtDate } from "@/lib/answers/facts";
import { getSiteUrl } from "@/lib/site";
import { PRESET_PRICES, money, type SaleRoute } from "./venues";
import {
  ANSWER_LINK,
  FAQS,
  FAQ_HEADING,
  INTRO,
  METHOD,
  METHOD_HEADING,
  PAYS,
  PRESET_HEADING,
  SELLER_PROCEEDS_H1,
  SELLER_PROCEEDS_PATH,
  SOURCES,
  presetCaption,
  presetRows,
} from "./page-copy";

const cell = (t: string) => t.replace(/\|/g, "\\|").replace(/\n/g, " ");
const row = (cells: string[]) => `| ${cells.map(cell).join(" | ")} |`;

function preset(route: SaleRoute): string {
  const rows = presetRows(route);
  return [
    `## ${PRESET_HEADING[route]}`,
    presetCaption(route),
    [
      row(["Venue and option", ...PRESET_PRICES.map((p) => `${money(p)} sale`)]),
      row(["---", ...PRESET_PRICES.map(() => "---")]),
      ...rows.map((r) =>
        row([
          `${r.option.venue} ${r.option.option} (${r.option.rule}; ${r.option.sources.map((s) => `[${new URL(SRC[s].url).hostname.replace(/^www\./, "")}](${SRC[s].url}), checked ${fmtDate(SRC[s].checked)}`).join("; ")})`,
          ...r.cells.map((c) => `${money(c.keeps)} (fee ${money(c.fee)}, ${c.rateText})${c.most ? " most kept" : ""}`),
        ]),
      ),
    ].join("\n"),
  ].join("\n\n");
}

export function sellerProceedsMarkdown(): string {
  const site = getSiteUrl();
  const parts = [
    `# ${SELLER_PROCEEDS_H1}`,
    `Canonical: ${site}${SELLER_PROCEEDS_PATH}`,
    INTRO,
    `Calculate for your price: [${SELLER_PROCEEDS_PATH}?price=20000](${SELLER_PROCEEDS_PATH}?price=20000) (add &via=marketplace or &via=broker, and &term=12, 24, 36 or 60 for lease to own or a payment plan).`,
    ANSWER_LINK,
    preset("marketplace"),
    preset("broker"),
    `## ${PAYS.heading}`,
    PAYS.items.map((t) => `- ${t}`).join("\n"),
    `## ${METHOD_HEADING}`,
    ...METHOD,
    SOURCES.map((s) => `- [${SRC[s].label}](${SRC[s].url}), checked ${fmtDate(SRC[s].checked)}`).join("\n"),
    `## ${FAQ_HEADING}`,
    ...FAQS.map((f) => `### ${f.q}\n\n${f.a}`),
  ];
  return parts.join("\n\n").replace(/\]\((\/[^)\s]*)\)/g, (_, p) => `](${site}${p})`) + "\n";
}
