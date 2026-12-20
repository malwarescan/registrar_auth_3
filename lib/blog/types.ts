import type { BadgePlan, TagSlug } from "@/lib/tags/tags";

/**
 * Blog posts (BLOG-HARNESS.md, adapted to the decision layout the owner set on 3 December 2026).
 * Every post walks the reader through one decision: lead rule, "Answer by situation" table, inputs,
 * ordered steps, a computed threshold, what would change the answer, contrastive FAQ, sources, disclosure.
 */
export type Archetype = "explainer_guide";

/** Inline text supports [label](href) and **bold**. Numbers must come from data/blog-facts.json (gate 5). */
export type BlogBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string; id: string }
  | { type: "list"; ordered?: boolean; items: string[] }
  | {
      type: "table";
      caption: string;
      columns: string[];
      rows: string[][];
      /**
       * Rule-based row tags (lib/tags): every tag each row earns (`rows`, also on the row's data-tags) and where the badges go
       * (`plan`, from planBadges: at most one per cell, right after the value it is about).
       */
      tags?: { rows: TagSlug[][]; plan: BadgePlan };
    }
  | { type: "faq"; items: Array<{ question: string; answer: string }> };

/** A number the post states that is not in the facts file: where it came from, and when. */
export type EvidenceNumber = { label: string; value: string; source: string; date: string };

export type EvidencePack = {
  trigger: string;
  numbers: EvidenceNumber[];
  rejectedAlternatives: Array<{ option: string; why: string }>;
  /** Real artifacts the post is built from (paths, URLs). */
  artifacts: string[];
};

export type BlogBody = {
  blocks: BlogBlock[];
  /** Source ids from data/blog-facts.json, in the order they are listed under the post. */
  sources: string[];
};

/** A post's machine-readable table, served at /data/<slug>.json and /data/<slug>.csv (app/data/[file]/route.ts). Aggregates only. */
export type DatasetFile = {
  title: string;
  description: string;
  dateModified: string;
  method: string;
  sampleFrame: string;
  n: number;
  columns: Array<{ name: string; unit: string; definition: string }>;
  rows: Array<Record<string, string | number>>;
  sources: Array<{ url: string; checked: string }>;
  license: string;
  url: string;
};

export type PostDataset = {
  /** ISO 8601 interval, e.g. "2025-12-22/2026-11-29". */
  temporalCoverage: string;
  variableMeasured: string[];
  build: (slug: string) => DatasetFile;
};

export type BlogPost = {
  slug: string;
  /** Sentence case; states the decision. The on-page H1 and the related-article link text. */
  title: string;
  description: string;
  /** Search <title>: main entity first, ≤ 60 characters with the " | NameMog" suffix if it fits (lib/site.ts searchTitle). */
  seoTitle: string;
  /** Meta description: 135–155 characters, the figure or verdict first; every number in it appears on the page. */
  metaDescription: string;
  archetype: Archetype;
  primaryChannel: "seo_aeo";
  /** YYYY-MM-DD. Planned date for drafts; the real one once approved. */
  datePublished: string;
  /**
   * draft = served only in development or with BLOG_PREVIEW=1. approved = live; needs the owner's
   * per-post approval and a clean critic pass (scripts/qa-blog.tsx).
   */
  status: "draft" | "approved";
  approval?: { by: string; date: string };
  critic?: { date: string; passes: number; result: string };
  evidence: EvidencePack;
  /**
   * Live links to namesilo.com/saw.com deep pages. Default false: owner sources are named in plain text.
   * Set on 25-35% of approved posts, only where namesilo.com is the primary source of a rule or fact,
   * and only on posts that also link 2 or more neutral authorities (scripts/qa-blog.tsx).
   */
  linkOwner?: boolean;
  /** Optional dataset published with the post (JSON + CSV) and described by a schema.org Dataset node. */
  dataset?: PostDataset;
  build: () => BlogBody;
};

/** owner = namesilo.com/saw.com (and their videos); neutral = standards bodies, registries, Google docs; vendor = other companies' own pages. */
export type SourceKind = "owner" | "neutral" | "vendor";

/** linked = false: an owner source on a post without linkOwner, listed as plain text. */
export type ResolvedSource = { id: string; url: string; label: string; checked: string; kind: SourceKind; linked: boolean };

export type RenderedPost = Omit<BlogPost, "build"> & {
  blocks: BlogBlock[];
  sources: ResolvedSource[];
  /** Newest check date among the post's sources (never build time), and never before datePublished. */
  dateModified: string;
  path: string;
};
