import type { ReactElement } from "react";
import { renderIcon } from "./create-icon";
import { actionsDefinitions } from "./definitions/actions";
import { aiDefinitions } from "./definitions/ai";
import { arrowsDefinitions } from "./definitions/arrows";
import { commerceDefinitions } from "./definitions/commerce";
import { communicationDefinitions } from "./definitions/communication";
import { filesDefinitions } from "./definitions/files";
import { layoutDefinitions } from "./definitions/layout";
import { mediaDefinitions } from "./definitions/media";
import { statusDefinitions } from "./definitions/status";
import type { IconCategoryId, IconDefinition, IconProps } from "./types";

const allDefinitions = {
  ...arrowsDefinitions,
  ...actionsDefinitions,
  ...filesDefinitions,
  ...mediaDefinitions,
  ...communicationDefinitions,
  ...layoutDefinitions,
  ...statusDefinitions,
  ...aiDefinitions,
  ...commerceDefinitions,
};

/** Every icon name, as a kebab-case string literal union. */
export type IconName = keyof typeof allDefinitions;

/**
 * All icon definitions by name. Importing this (or the generic Icon) pulls
 * the full set; import a named XIcon export to tree-shake to one icon.
 */
export const iconDefinitions: Record<IconName, IconDefinition> = allDefinitions;

export const iconNames = Object.keys(allDefinitions) as IconName[];

/** Names of icons that carry hover motion (unless rendered `still`). */
export const animatedIconNames: IconName[] = iconNames.filter(
  (name) => iconDefinitions[name].animation !== undefined,
);

export interface IconCategory {
  id: IconCategoryId;
  label: string;
  icons: IconName[];
}

const CATEGORY_LABELS: Record<IconCategoryId, string> = {
  arrows: "Arrows & directions",
  actions: "Actions",
  files: "Files & folders",
  media: "Media",
  communication: "Communication",
  layout: "Layout",
  status: "Status",
  ai: "AI & agent",
  commerce: "Commerce & misc",
};

export const iconCategories: IconCategory[] = (
  Object.keys(CATEGORY_LABELS) as IconCategoryId[]
).map((id) => ({
  id,
  label: CATEGORY_LABELS[id],
  icons: iconNames.filter((name) => iconDefinitions[name].category === id),
}));

export interface GenericIconProps extends IconProps {
  name: IconName;
}

/** Generic icon by name, for data-driven UIs (pickers, menus, docs). */
export function Icon({ name, ...props }: GenericIconProps): ReactElement {
  return renderIcon(name, iconDefinitions[name], props);
}
