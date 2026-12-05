import type { Guide } from "./guides";
import { mentionsIn } from "@/lib/entities";
import { getSiteUrl, jsonLdString, ORG_ID, WEBSITE_ID, OG_IMAGE } from "@/lib/site";

export { getSiteUrl, jsonLdString };

/** Strip [label](url) to label for JSON-LD text. */
const plain = (t: string) => t.replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1");

/** Visible Q&A pairs: explicit FAQs plus question sections flagged faq (heading + first paragraph). */
export function guideFaqs(guide: Guide): { q: string; a: string }[] {
  return [
    ...(guide.sections ?? []).filter((s) => s.faq).map((s) => ({ q: s.heading, a: plain(s.paragraphs[0]) })),
    ...guide.faqs,
  ];
}

/** External URLs the guide links: inline [label](url) in its text, plus every GuideLink href (sources, tables). */
export function guideLinkedUrls(guide: Guide): string[] {
  const json = JSON.stringify(guide);
  const inline = [...json.matchAll(/\]\((https?:\/\/[^)\s"]+)\)/g)].map((m) => m[1]);
  const hrefs = [...json.matchAll(/"href":"(https?:\/\/[^"]+)"/g)].map((m) => m[1]);
  return [...new Set([...inline, ...hrefs])];
}

export function guideJsonLd(guide: Guide) {
  const faqs = guideFaqs(guide);
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/guides/${guide.slug}`;
  const org = { "@id": ORG_ID() };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: guide.question,
        isPartOf: { "@id": WEBSITE_ID() },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        inLanguage: "en",
      },
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: guide.question,
        description: guide.metaDescription,
        datePublished: guide.datePublished,
        dateModified: guide.dateModified,
        mainEntityOfPage: { "@id": url },
        isPartOf: { "@id": WEBSITE_ID() },
        url,
        image: `${siteUrl}${OG_IMAGE.path}`,
        inLanguage: "en",
        author: org,
        publisher: org,
        citation: guideLinkedUrls(guide),
        ...(mentionsIn(plain(JSON.stringify(guide))).length ? { mentions: mentionsIn(plain(JSON.stringify(guide))) } : {}),
      },
      ...(faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              isPartOf: { "@id": url },
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Guides", item: `${siteUrl}/guides` },
          { "@type": "ListItem", position: 3, name: guide.question, item: url },
        ],
      },
    ],
  };
}

export function guidesIndexJsonLd(guides: Guide[]) {
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/guides`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": url,
        name: "Domain name decision guides",
        url,
        isPartOf: { "@id": WEBSITE_ID() },
        publisher: { "@id": ORG_ID() },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: guides.map((g, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${siteUrl}/guides/${g.slug}`,
            name: g.question,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Guides", item: url },
        ],
      },
    ],
  };
}
