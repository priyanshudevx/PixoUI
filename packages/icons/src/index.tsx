import type { SVGProps } from "react";

/*
 * PixoUI icons: original drawings, 24px grid, 1.5 stroke, currentColor.
 * Pattern for the icon set: parent control drives hover/state motion;
 * `still` freezes it. Icons are decorative (aria-hidden); the parent
 * control carries the accessible name. More icons land category by category in Phase 3.
 */
export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number;
  still?: boolean;
}

function base({ size = 24, still: _still, ...props }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    ...props,
  };
}

export function SparkIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
      <circle cx="12" cy="12" r="2.4" />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 12h15M13.5 6l6 6-6 6" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4.5 12.5l5 5L19.5 7" />
    </svg>
  );
}
