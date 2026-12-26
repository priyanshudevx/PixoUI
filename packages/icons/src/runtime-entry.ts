/*
 * "@pixoui/icons/runtime" — render animated icons from data and lazy-load
 * one group's artwork at a time (docs grids, icon pickers) without pulling
 * the full set into the bundle.
 */
export { loadAnimatedIconGroup } from "./generated/load-map";
export {
  type AnimatedIconData,
  type AnimatedIconProps,
  createAnimatedIcon,
  IconGlyph,
  type IconGlyphProps,
} from "./generated/runtime";
