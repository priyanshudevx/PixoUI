// commerce icons: original geometry on the 24px grid (see ../types.ts).
import { createIcon } from "../create-icon";
import type { IconDefinition } from "../types";
import { c, dot, p, r } from "./shared";

export const commerceDefinitions = {
  "shopping-bag": {
    category: "commerce",
    animation: "swing",
    keywords: ["bag", "store", "buy", "purchase"],
    elements: [
      p(
        "M5.6 8h12.8l-.9 11.1a1.6 1.6 0 0 1-1.6 1.4H8.1a1.6 1.6 0 0 1-1.6-1.4z",
      ),
      p("M9 10.6V7a3 3 0 0 1 6 0v3.6"),
    ],
  },
  "shopping-cart": {
    category: "commerce",
    animation: "slide-right",
    keywords: ["cart", "store", "buy", "checkout"],
    elements: [
      p(
        "M3.6 4.6h2.2l2.2 10.8a1.9 1.9 0 0 0 1.9 1.5h8.2a1.9 1.9 0 0 0 1.9-1.4L21.4 8H6.4",
      ),
      c(10.2, 20.4, 1.3),
      c(17.4, 20.4, 1.3),
    ],
  },
  "credit-card": {
    category: "commerce",
    animation: "slide-right",
    keywords: ["payment", "card", "billing", "pay"],
    elements: [r(3.5, 6, 17, 12.5, 2), p("M3.5 10.2h17"), p("M7 15.2h4")],
  },
  wallet: {
    category: "commerce",
    animation: "scale",
    keywords: ["money", "payment", "balance"],
    elements: [
      r(3.5, 6.5, 17, 12, 2.6),
      p("M20.5 11h-4.1a2.2 2.2 0 0 0 0 4.4h4.1"),
      dot(16.8, 13.2, 1),
    ],
  },
  tag: {
    category: "commerce",
    animation: "swing",
    keywords: ["label", "price", "offer", "discount"],
    elements: [
      p(
        "M4.6 4.6h6.7L20 13.3a1.9 1.9 0 0 1 0 2.7l-4 4a1.9 1.9 0 0 1-2.7 0L4.6 11.3z",
      ),
      c(8.6, 8.6, 1.3),
    ],
  },
  gift: {
    category: "commerce",
    animation: "bob-up",
    keywords: ["present", "reward", "bonus"],
    elements: [
      r(4, 10.5, 16, 3.6, 0.8),
      p("M6.2 14.1v6.4h11.6v-6.4"),
      p("M12 10.5v10"),
      p(
        "M12 10.5c-3.9 0-5.4-1.6-5.4-3.3 0-2 1.4-3 2.7-2.4C11 5.6 12 8 12 10.5z",
      ),
      p(
        "M12 10.5c3.9 0 5.4-1.6 5.4-3.3 0-2-1.4-3-2.7-2.4C13 5.6 12 8 12 10.5z",
      ),
    ],
  },
  key: {
    category: "commerce",
    animation: "wiggle",
    keywords: ["password", "access", "unlock", "secret"],
    elements: [
      c(8.4, 15.6, 4.5),
      p("M11.7 12.3L20 4"),
      p("M16.6 7.4l2.9 2.9"),
      p("M13.9 10.1l2.1 2.1"),
    ],
  },
  map: {
    category: "commerce",
    animation: "scale",
    keywords: ["directions", "geography", "route"],
    elements: [
      p("M9 4.6L4.2 6.6v12.8L9 17.4l6 2 4.8-2V4.6L15 6.6z"),
      p("M9 4.6v12.8"),
      p("M15 6.6v12.8"),
    ],
  },
  briefcase: {
    category: "commerce",
    animation: "bob-up",
    keywords: ["work", "job", "business", "bag"],
    elements: [
      r(3.5, 8, 17, 11.5, 2),
      p("M9 8V6.2A2.2 2.2 0 0 1 11.2 4h1.6A2.2 2.2 0 0 1 15 6.2V8"),
      p("M3.5 13.2h17"),
    ],
  },
  "graduation-cap": {
    category: "commerce",
    animation: "bob-up",
    keywords: ["education", "degree", "school", "study"],
    elements: [
      p("M12 5.2L21.4 9.6 12 14 2.6 9.6z"),
      p("M6.6 11.9v4c0 1.7 2.4 3 5.4 3s5.4-1.3 5.4-3v-4"),
      p("M21.4 9.6v5.2"),
    ],
  },
  coffee: {
    category: "commerce",
    animation: "bob-up",
    keywords: ["drink", "cup", "cafe", "break"],
    elements: [
      p("M5.2 9.6h10.6v5.8a4.6 4.6 0 0 1-4.6 4.6H9.8a4.6 4.6 0 0 1-4.6-4.6z"),
      p("M15.8 11.2h1.7a2.9 2.9 0 0 1 0 5.8h-1.9"),
      p("M8.6 6.2c0-1 .8-1.2.8-2.2"),
      p("M12.2 6.2c0-1 .8-1.2.8-2.2"),
    ],
  },
  palette: {
    category: "commerce",
    animation: "rotate",
    keywords: ["color", "design", "paint", "theme"],
    elements: [
      p(
        "M12 4.2a7.8 7.8 0 1 0 0 15.6c1.2 0 1.8-.9 1.8-1.8 0-.8-.6-1.3-.6-2.1 0-.9.8-1.6 1.8-1.6h1.6a3.9 3.9 0 0 0 3.9-3.8C20.1 7 16.4 4.2 12 4.2z",
      ),
      dot(8, 10.2, 1.1),
      dot(12, 7.6, 1.1),
      dot(16.4, 10.2, 1.1),
    ],
  },
} as const satisfies Record<string, IconDefinition>;

export const ShoppingBagIcon = createIcon(
  "shopping-bag",
  commerceDefinitions["shopping-bag"],
);
export const ShoppingCartIcon = createIcon(
  "shopping-cart",
  commerceDefinitions["shopping-cart"],
);
export const CreditCardIcon = createIcon(
  "credit-card",
  commerceDefinitions["credit-card"],
);
export const WalletIcon = createIcon("wallet", commerceDefinitions.wallet);
export const TagIcon = createIcon("tag", commerceDefinitions.tag);
export const GiftIcon = createIcon("gift", commerceDefinitions.gift);
export const KeyIcon = createIcon("key", commerceDefinitions.key);
export const MapIcon = createIcon("map", commerceDefinitions.map);
export const BriefcaseIcon = createIcon(
  "briefcase",
  commerceDefinitions.briefcase,
);
export const GraduationCapIcon = createIcon(
  "graduation-cap",
  commerceDefinitions["graduation-cap"],
);
export const CoffeeIcon = createIcon("coffee", commerceDefinitions.coffee);
export const PaletteIcon = createIcon("palette", commerceDefinitions.palette);
