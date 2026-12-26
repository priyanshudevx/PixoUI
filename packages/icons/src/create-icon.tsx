import type { ReactElement } from "react";
import { iconMotionCss } from "./motion";
import type { IconDefinition, IconElement, IconProps } from "./types";

function renderElement(element: IconElement, index: number): ReactElement {
  const key = `${element.tag}-${index}`;
  switch (element.tag) {
    case "path":
      return (
        <path
          key={key}
          d={element.d}
          fill={element.fill}
          stroke={element.stroke}
          pathLength={1}
        />
      );
    case "circle":
      return (
        <circle
          key={key}
          cx={element.cx}
          cy={element.cy}
          r={element.r}
          fill={element.fill}
          stroke={element.stroke}
        />
      );
    case "ellipse":
      return (
        <ellipse
          key={key}
          cx={element.cx}
          cy={element.cy}
          rx={element.rx}
          ry={element.ry}
          fill={element.fill}
          stroke={element.stroke}
        />
      );
    case "rect":
      return (
        <rect
          key={key}
          x={element.x}
          y={element.y}
          width={element.width}
          height={element.height}
          rx={element.rx}
          fill={element.fill}
          stroke={element.stroke}
        />
      );
    case "line":
      return (
        <line
          key={key}
          x1={element.x1}
          y1={element.y1}
          x2={element.x2}
          y2={element.y2}
        />
      );
    case "polyline":
      return <polyline key={key} points={element.points} />;
    case "polygon":
      return (
        <polygon
          key={key}
          points={element.points}
          fill={element.fill}
          stroke={element.stroke}
        />
      );
  }
}

/** Render one icon definition. Shared by named exports and the generic Icon. */
export function renderIcon(
  name: string,
  definition: IconDefinition,
  props: IconProps,
): ReactElement {
  const {
    size = 24,
    still,
    title,
    className,
    role,
    "aria-hidden": ariaHidden,
    ...rest
  } = props;
  const animation = still ? undefined : definition.animation;

  return (
    <svg
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
      viewBox="0 0 24 24"
      className={className ? `pixoui-icon ${className}` : "pixoui-icon"}
      data-icon={name}
      data-animated={animation}
      role={title ? "img" : role}
      aria-hidden={title ? undefined : (ariaHidden ?? true)}
    >
      {animation ? (
        <style href="pixoui-icon-motion" precedence="low">
          {iconMotionCss}
        </style>
      ) : null}
      {title ? <title>{title}</title> : null}
      {definition.elements.map(renderElement)}
    </svg>
  );
}

function toComponentName(name: string): string {
  return `${name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")}Icon`;
}

/**
 * Create a named icon component from its definition. Each component closes
 * over only its own definition, so importing one icon does not pull the set.
 */
export function createIcon(name: string, definition: IconDefinition) {
  // biome-ignore lint/correctness/noComponentHookFactories: factory runs once per icon at module scope, so component identity is stable
  function IconComponent(props: IconProps) {
    return renderIcon(name, definition, props);
  }
  IconComponent.displayName = toComponentName(name);
  return IconComponent;
}
