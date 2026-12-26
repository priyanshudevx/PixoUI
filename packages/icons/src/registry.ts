import { createElement, type ReactElement } from "react";
import { renderIcon } from "./create-icon";
import { animatedIconData } from "./generated/all-data";
import { type IconName, iconCatalog, iconGroups } from "./generated/catalog";
import { type AnimatedIconProps, IconGlyph } from "./generated/runtime";
import { allOriginalDefinitions } from "./original-definitions";

export type { IconName };

/** Every catalog icon id (1,653 animated incl. 163 brand logos + 56 originals). */
export const iconNames = iconCatalog.map((entry) => entry.id) as IconName[];

/** Ids of the animated set (hover/state motion, unless rendered `still`). */
export const animatedIconNames: IconName[] = iconCatalog
  .filter((entry) => entry.source === "animated")
  .map((entry) => entry.id) as IconName[];

export interface IconCategory {
  id: string;
  label: string;
  icons: IconName[];
}

/** Catalog groups with their icon ids, in catalog order. */
export const iconCategories: IconCategory[] = iconGroups.map((group) => ({
  id: group.slug,
  label: group.label,
  icons: iconCatalog
    .filter((entry) => entry.groupSlug === group.slug)
    .map((entry) => entry.id) as IconName[],
}));

/**
 * Lightweight per-icon metadata by id (group, keywords, source). Artwork
 * lives in the generated group chunks; importing this file pulls the full
 * animated data map, so data-driven UIs that care about bundle size should
 * use "@pixoui/icons/catalog" + "@pixoui/icons/runtime" instead.
 */
export const iconDefinitions: Record<
  string,
  { category: string; keywords: string; source: "animated" | "original" }
> = Object.fromEntries(
  iconCatalog.map((entry) => [
    entry.id,
    {
      category: entry.groupSlug,
      keywords: entry.keywords,
      source: entry.source,
    },
  ]),
);

export interface GenericIconProps extends AnimatedIconProps {
  name: IconName;
}

/**
 * Generic icon by catalog id, for data-driven UIs. Pulls the full set;
 * import a named component (IconAbacus) to tree-shake to one icon, or use
 * the catalog + runtime subpaths to lazy-load one group at a time.
 */
export function Icon({ name, ...props }: GenericIconProps): ReactElement {
  const data = animatedIconData[name];
  if (data) return createElement(IconGlyph, { id: name, data, ...props });
  const definition = allOriginalDefinitions[name];
  if (definition) return renderIcon(name, definition, props);
  throw new Error(`Unknown icon: ${name}`);
}
