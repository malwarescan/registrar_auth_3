/**
 * Renders an enabled route in English or in a locale (page tree + metadata) outside Next, for the
 * collector and scripts/qa-i18n.tsx. The page HTML is rendered from the localized element tree; client
 * components that need the app router (the home page's search tool) are replaced by their server slots.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { createElement, isValidElement, cloneElement, type ReactNode, type ReactElement } from "react";
import type { Metadata } from "next";
import HomePage, { metadata as homeMetadata } from "../app/(en)/page";
import BlogPostPage, { generateMetadata as blogMetadata } from "../app/(en)/blog/[slug]/page";
import GuidePage, { generateMetadata as guideMetadata } from "../app/(en)/guides/[slug]/page";
import LocalizedHome, { generateMetadata as locHomeMeta } from "../app/[locale]/page";
import LocalizedBlog, { generateMetadata as locBlogMeta } from "../app/[locale]/blog/[slug]/page";
import LocalizedGuide, { generateMetadata as locGuideMeta } from "../app/[locale]/guides/[slug]/page";
import { SearchPageClient } from "../components/search/SearchPageClient";
import type { Locale } from "../lib/i18n/config";

export type Rendered = { tree: ReactNode; metadata: Metadata };
const p = <T,>(value: T) => Promise.resolve(value);

export async function renderEnglishPage(path: string): Promise<Rendered> {
  const [kind, slug] = path.split("/").filter(Boolean);
  if (path === "/") return { tree: HomePage(), metadata: homeMetadata };
  if (kind === "blog") return { tree: await BlogPostPage({ params: p({ slug }) }), metadata: await blogMetadata({ params: p({ slug }) }) };
  if (kind === "guides") return { tree: await GuidePage({ params: p({ slug }) }), metadata: await guideMetadata({ params: p({ slug }) }) };
  throw new Error(`No English renderer for ${path}`);
}

export async function renderLocalePage(locale: Locale, path: string): Promise<Rendered> {
  const [kind, slug] = path.split("/").filter(Boolean);
  if (path === "/") return { tree: await LocalizedHome({ params: p({ locale }) }), metadata: await locHomeMeta({ params: p({ locale }) }) };
  if (kind === "blog") return { tree: await LocalizedBlog({ params: p({ locale, slug }) }), metadata: await locBlogMeta({ params: p({ locale, slug }) }) };
  if (kind === "guides") return { tree: await LocalizedGuide({ params: p({ locale, slug }) }), metadata: await locGuideMeta({ params: p({ locale, slug }) }) };
  throw new Error(`No localized renderer for ${path}`);
}

/** Static markup of a tree, with SearchPageClient reduced to its server slots (intro, guides). */
export function markup(tree: ReactNode): string {
  const strip = (node: ReactNode): ReactNode => {
    if (Array.isArray(node)) return node.map(strip);
    if (!isValidElement(node)) return node;
    const el = node as ReactElement<Record<string, unknown> & { children?: ReactNode }>;
    if (el.type === SearchPageClient) return createElement("div", { "data-search-tool": "" }, el.props.intro as ReactNode, el.props.guides as ReactNode);
    if (el.props.children === undefined) return el;
    return cloneElement(el, undefined, strip(el.props.children));
  };
  return renderToStaticMarkup(strip(tree) as ReactElement);
}
