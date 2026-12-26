import type { SVGProps } from "react";

/*
 * PixoUI icons: original drawings on a 24px grid, 1.5 stroke, round caps
 * and joins, currentColor. Every icon is data (an elements array) plus a
 * category and an optional hover-motion kind; components are thin wrappers
 * created from that data, so each named export tree-shakes on its own.
 */

export type IconCategoryId =
  | "arrows"
  | "actions"
  | "files"
  | "media"
  | "communication"
  | "layout"
  | "status"
  | "ai"
  | "commerce";

/**
 * Hover motion kinds. Motion runs when the icon itself, a parent button or
 * link, or any ancestor marked `data-icon-hover` is hovered (or the parent
 * control is focus-visible). `still` on the component opts out, and
 * prefers-reduced-motion disables all of it.
 */
export type IconAnimation =
  | "slide-right"
  | "slide-left"
  | "slide-up"
  | "slide-down"
  | "nudge"
  | "bob-up"
  | "bob-down"
  | "pulse"
  | "scale"
  | "rotate"
  | "spin"
  | "swing"
  | "wiggle"
  | "blink"
  | "draw";

export type IconElement =
  | { tag: "path"; d: string; fill?: string; stroke?: string }
  | {
      tag: "circle";
      cx: number;
      cy: number;
      r: number;
      fill?: string;
      stroke?: string;
    }
  | {
      tag: "ellipse";
      cx: number;
      cy: number;
      rx: number;
      ry: number;
      fill?: string;
      stroke?: string;
    }
  | {
      tag: "rect";
      x: number;
      y: number;
      width: number;
      height: number;
      rx?: number;
      fill?: string;
      stroke?: string;
    }
  | { tag: "line"; x1: number; y1: number; x2: number; y2: number }
  | { tag: "polyline"; points: string }
  | { tag: "polygon"; points: string; fill?: string; stroke?: string };

export interface IconDefinition {
  category: IconCategoryId;
  animation?: IconAnimation;
  /** Extra search terms for icon pickers, beyond the name and category. */
  keywords?: readonly string[];
  elements: readonly IconElement[];
}

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "title"> {
  /** Rendered width and height in px (or any CSS length). Default 24. */
  size?: number | string;
  /** Freeze hover motion for this instance. */
  still?: boolean;
  /**
   * Accessible name. When set, the icon renders role="img" with an SVG
   * <title>; without it the icon is decorative (aria-hidden) and the
   * parent control carries the accessible name.
   */
  title?: string;
}
