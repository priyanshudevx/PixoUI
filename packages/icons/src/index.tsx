/*
 * @pixoui/icons — 1,709 icons on a 24-unit grid, currentColor:
 *   1,490 animated icons + 163 brand logos (animated set, MIT for the
 *   icon motion/code; logos are trademarks of their owners) and 56
 *   PixoUI-original line icons.
 *
 * Animated icons by PixilUI, MIT. See ../LICENSE and
 * ../THIRD-PARTY-NOTICES.md; keep the license notice with copied files.
 *
 * Import a named component (IconAbacus) to tree-shake to one icon, the
 * generic Icon by catalog id for data-driven UIs (pulls the full set), or
 * the "@pixoui/icons/catalog" + "@pixoui/icons/runtime" subpaths to
 * lazy-load one group at a time. Legacy XIcon names from the original
 * 120-icon set keep working; overlapping names use the animated version.
 * Hover/focus on a parent button, link or [data-pxi] ancestor plays the
 * motion; `still` freezes an instance and prefers-reduced-motion
 * disables it globally.
 */

export * from "./generated/barrel";
export {
  ANIMATED_ICON_COUNT,
  BRAND_ICON_COUNT,
  type IconCatalogEntry,
  iconCatalog,
  iconGroups,
  ORIGINAL_ICON_COUNT,
  TOTAL_ICON_COUNT,
} from "./generated/catalog";
export * from "./generated/legacy";
export { loadAnimatedIconGroup } from "./generated/load-map";
export {
  type AnimatedIconData,
  type AnimatedIconProps,
  IconGlyph,
  type IconGlyphProps,
} from "./generated/runtime";
export { iconMotionCss } from "./motion";
export {
  animatedIconNames,
  type GenericIconProps,
  Icon,
  type IconCategory,
  type IconName,
  iconCategories,
  iconDefinitions,
  iconNames,
} from "./registry";
export type {
  IconAnimation,
  IconCategoryId,
  IconDefinition,
  IconElement,
  IconProps,
} from "./types";
