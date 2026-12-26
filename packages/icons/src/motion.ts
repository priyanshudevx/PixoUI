import type { IconAnimation } from "./types";

/*
 * Hover motion for animated icons, as one small stylesheet. Components
 * inject it through a React-hoisted <style href precedence> tag, so it is
 * deduplicated, SSR-safe, and needs no CSS import from the consumer. The
 * string is also exported (iconMotionCss) for hosts that prefer to place
 * it themselves.
 *
 * Motion triggers on the icon's own hover, on a parent button/link hover
 * or focus-visible, or on any ancestor marked data-icon-hover.
 */

const TRANSFORMS: Partial<Record<IconAnimation, string>> = {
  "slide-right": "translateX(2px)",
  "slide-left": "translateX(-2px)",
  "slide-up": "translateY(-2px)",
  "slide-down": "translateY(2px)",
  nudge: "translate(1.5px,-1.5px)",
  scale: "scale(1.1)",
  rotate: "rotate(90deg)",
  blink: "scaleY(0.55)",
};

const KEYFRAMES: Partial<Record<IconAnimation, string>> = {
  "bob-up": "pixoui-icon-bob-up 0.5s ease",
  "bob-down": "pixoui-icon-bob-down 0.5s ease",
  pulse: "pixoui-icon-pulse 0.45s ease",
  spin: "pixoui-icon-spin 0.9s linear infinite",
  swing: "pixoui-icon-swing 0.6s ease",
  wiggle: "pixoui-icon-wiggle 0.45s ease",
};

function hoverSelectors(kind: IconAnimation): string {
  const icon = `.pixoui-icon[data-animated="${kind}"]`;
  return [
    `${icon}:hover`,
    `:is(button,a,[data-icon-hover]):hover ${icon}`,
    `:is(button,a):focus-visible ${icon}`,
  ].join(",");
}

function buildIconMotionCss(): string {
  const rules: string[] = [
    ".pixoui-icon[data-animated]{transform-origin:center;transition:transform 0.25s ease}",
    '.pixoui-icon[data-animated="swing"]{transform-origin:50% 0}',
    '.pixoui-icon[data-animated="rotate"]{transition-duration:0.35s}',
  ];

  for (const [kind, transform] of Object.entries(TRANSFORMS)) {
    rules.push(
      `${hoverSelectors(kind as IconAnimation)}{transform:${transform}}`,
    );
  }
  for (const [kind, animation] of Object.entries(KEYFRAMES)) {
    rules.push(
      `${hoverSelectors(kind as IconAnimation)}{animation:${animation}}`,
    );
  }
  // Check-style icons redraw their stroke on hover (paths carry pathLength=1).
  rules.push(
    `${hoverSelectors("draw")
      .split(",")
      .map((selector) => `${selector} path`)
      .join(",")}{animation:pixoui-icon-draw 0.45s ease}`,
  );

  rules.push(
    "@keyframes pixoui-icon-bob-up{0%,100%{transform:translateY(0)}40%{transform:translateY(-2px)}}",
    "@keyframes pixoui-icon-bob-down{0%,100%{transform:translateY(0)}40%{transform:translateY(2px)}}",
    "@keyframes pixoui-icon-pulse{0%{transform:scale(1)}45%{transform:scale(1.16)}100%{transform:scale(1.05)}}",
    "@keyframes pixoui-icon-spin{to{transform:rotate(360deg)}}",
    "@keyframes pixoui-icon-swing{0%,100%{transform:rotate(0)}25%{transform:rotate(10deg)}55%{transform:rotate(-8deg)}80%{transform:rotate(4deg)}}",
    "@keyframes pixoui-icon-wiggle{0%,100%{transform:rotate(0)}30%{transform:rotate(-6deg)}65%{transform:rotate(6deg)}}",
    "@keyframes pixoui-icon-draw{from{stroke-dasharray:1;stroke-dashoffset:1}to{stroke-dasharray:1;stroke-dashoffset:0}}",
    "@media (prefers-reduced-motion:reduce){.pixoui-icon[data-animated]{transform:none!important;transition:none!important;animation:none!important}.pixoui-icon[data-animated] path{animation:none!important}}",
  );

  return rules.join("\n");
}

export const iconMotionCss: string = buildIconMotionCss();
