import type { IconElement } from "../types";

/** Compact element constructors for icon definitions. */
export const p = (d: string): IconElement => ({ tag: "path", d });

export const c = (cx: number, cy: number, r: number): IconElement => ({
  tag: "circle",
  cx,
  cy,
  r,
});

/** Filled dot (no stroke), for eyes, markers and overflow dots. */
export const dot = (cx: number, cy: number, r: number): IconElement => ({
  tag: "circle",
  cx,
  cy,
  r,
  fill: "currentColor",
  stroke: "none",
});

export const e = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
): IconElement => ({ tag: "ellipse", cx, cy, rx, ry });

export const r = (
  x: number,
  y: number,
  width: number,
  height: number,
  rx?: number,
): IconElement => ({ tag: "rect", x, y, width, height, rx });

export const pg = (points: string): IconElement => ({
  tag: "polygon",
  points,
});
