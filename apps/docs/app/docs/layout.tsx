import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CATEGORIES, componentsInCategory } from "./_lib/metadata";
import { DocsShell, type NavGroup } from "./_lib/shell";

export const metadata: Metadata = {
  title: { default: "PixoUI docs", template: "%s · PixoUI docs" },
  description:
    "Documentation for PixoUI: installation, foundation tokens, icons and all 63 components.",
};

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Getting started",
    items: [
      { name: "Overview", href: "/docs" },
      { name: "Installation", href: "/docs/installation" },
    ],
  },
  {
    label: "Foundation",
    items: [{ name: "Tokens & theming", href: "/docs/foundation" }],
  },
  ...CATEGORIES.map((category) => ({
    section: category.section,
    label: category.label,
    items: componentsInCategory(category.label).map((component) => ({
      name: component.name,
      href: `/docs/components/${component.slug}`,
    })),
  })),
  {
    label: "Icons",
    items: [{ name: "Icon library", href: "/docs/icons" }],
  },
];

export default function DocsLayout({ children }: { children: ReactNode }) {
  return <DocsShell groups={NAV_GROUPS}>{children}</DocsShell>;
}
