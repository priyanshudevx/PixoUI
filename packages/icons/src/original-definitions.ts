import { actionsDefinitions } from "./definitions/actions";
import { aiDefinitions } from "./definitions/ai";
import { arrowsDefinitions } from "./definitions/arrows";
import { commerceDefinitions } from "./definitions/commerce";
import { communicationDefinitions } from "./definitions/communication";
import { filesDefinitions } from "./definitions/files";
import { layoutDefinitions } from "./definitions/layout";
import { mediaDefinitions } from "./definitions/media";
import { statusDefinitions } from "./definitions/status";
import type { IconDefinition } from "./types";

/**
 * All 120 original PixoUI icon definitions. 64 names overlap the animated
 * set and resolve to it in the catalog; the other 56 stay as originals.
 */
export const allOriginalDefinitions: Record<string, IconDefinition> = {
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
