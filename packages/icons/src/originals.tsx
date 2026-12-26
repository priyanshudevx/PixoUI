/*
 * "@pixoui/icons/originals" — the PixoUI-original icons that remain in the
 * catalog (56 of the first 120; the other 64 names now resolve to the
 * animated set). Small enough to import eagerly.
 */
import type { ReactElement } from "react";
import { renderIcon } from "./create-icon";
import { iconCatalog } from "./generated/catalog";
import { allOriginalDefinitions } from "./original-definitions";
import type { IconProps } from "./types";

export const originalIconNames: string[] = iconCatalog
  .filter((entry) => entry.source === "original")
  .map((entry) => entry.id);

export interface OriginalIconProps extends IconProps {
  name: string;
}

/** Render a PixoUI-original icon by catalog id (e.g. "bell"). */
export function OriginalIcon({
  name,
  ...props
}: OriginalIconProps): ReactElement {
  const definition = allOriginalDefinitions[name];
  if (!definition) throw new Error(`Unknown original icon: ${name}`);
  return renderIcon(name, definition, props);
}
