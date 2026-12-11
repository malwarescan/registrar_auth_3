import { tagDef, type TagSlug } from "@/lib/tags/tags";

/** Rule-based tag badge(s), rendered right after the value they are about: <span class="tag" data-tag="no-listing-fee" data-tone="positive">. */
export function TagBadges({ tags }: { tags: TagSlug[] | undefined }) {
  if (!tags?.length) return null;
  return (
    <>
      {tags.map((t) => (
        <span key={t}>
          {" "}
          <span className="tag" data-tag={t} data-tone={tagDef(t).tone}>
            {tagDef(t).label}
          </span>
        </span>
      ))}
    </>
  );
}

/** Row attributes: data-tags="a b" plus one data-tag-<slug> flag per tag. */
export function tagRowAttrs(tags: TagSlug[] | undefined): Record<string, string> {
  if (!tags?.length) return {};
  return { "data-tags": tags.join(" "), ...Object.fromEntries(tags.map((t) => [`data-tag-${t}`, ""])) };
}
