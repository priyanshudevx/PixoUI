#!/usr/bin/env node
/**
 * Generate apps/docs/public/llms.txt from the docs metadata
 * (apps/docs/app/docs/_lib/metadata.ts).
 *
 * The metadata file is TypeScript, so this script parses the four plain
 * string fields it needs (slug, name, category, description) out of each
 * component entry instead of importing it. It fails loudly if the entry
 * count or field shape drifts, so llms.txt can never silently go stale:
 * regenerate with `pnpm docs:llms` after editing the metadata.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const metadataPath = join(repoRoot, "apps/docs/app/docs/_lib/metadata.ts");
const outPath = join(repoRoot, "apps/docs/public/llms.txt");
const EXPECTED_COMPONENTS = 63;

const source = readFileSync(metadataPath, "utf8");
const entryPattern =
  /slug:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*category:\s*"([^"]+)",\s*description:\s*"([^"]+)",/g;
const components = [...source.matchAll(entryPattern)].map(
  ([, slug, name, category, description]) => ({
    slug,
    name,
    category,
    description,
  }),
);

if (components.length !== EXPECTED_COMPONENTS) {
  console.error(
    `generate-llms: expected ${EXPECTED_COMPONENTS} components in metadata.ts, parsed ${components.length}. ` +
      "Keep slug/name/category/description as plain double-quoted strings on consecutive lines.",
  );
  process.exit(1);
}
const slugs = new Set(components.map((component) => component.slug));
if (slugs.size !== components.length) {
  console.error("generate-llms: duplicate component slugs in metadata.ts");
  process.exit(1);
}

const categories = [];
for (const component of components) {
  let group = categories.find((entry) => entry.label === component.category);
  if (!group) {
    group = { label: component.category, items: [] };
    categories.push(group);
  }
  group.items.push(component);
}

const lines = [
  "# PixoUI",
  "",
  "> An original, token-driven design system for AI products: a 36-item core kit plus 27 AI components (63 total) and 1,709 icons (1,490 animated, 163 brand logos, 56 PixoUI originals), on one CSS-variable foundation with light/dark themes and lively/quiet styles. Components install as source through a shadcn-compatible registry.",
  "",
  "Paths below are relative to the docs host. The host is a placeholder until the docs site is deployed; prepend the origin serving this file (for example https://<docs-host>) to make absolute URLs. The registry JSON is served from the same origin at /r/<name>.json.",
  "",
  "## Install",
  "",
  'Add the registry namespace to components.json: { "registries": { "@pixoui": "https://<docs-host>/r/{name}.json" } }',
  "",
  "Install the foundation token layer first, import both stylesheets (pixoui-foundation.css, then pixoui-tailwind.css) after Tailwind in the global CSS, then add components:",
  "",
  "    npx shadcn@latest add @pixoui/foundation",
  "    npx shadcn@latest add @pixoui/<component-slug>",
  "",
  "Dependencies (foundation, the cn helper, sibling components, npm packages) are pulled in automatically. Import installed components from @/components/pixoui/<component-slug>. Theme via root attributes: data-theme=light|dark, data-style=lively|quiet, data-accent=blue|indigo|purple|pink|orange|yellow|green|teal|ink.",
  "",
  "## Docs",
  "",
  "- [Overview](/docs): getting started and the full component index.",
  "- [Installation](/docs/installation): registry setup, foundation install and the verified clean-app flow.",
  "- [Foundation](/docs/foundation): colour roles, type scale, radii, shadows, spacing and motion tokens.",
  "- [Icons](/docs/icons): the 1,709-icon library with search, category filter and copy actions. Animated icons by PixilUI, MIT; brand logos are trademarks of their owners and are not covered by that license.",
  "",
];

for (const group of categories) {
  lines.push(`## ${group.label}`, "");
  for (const component of group.items) {
    lines.push(
      `- [${component.name}](/docs/components/${component.slug}): ${component.description} Install: npx shadcn@latest add @pixoui/${component.slug}`,
    );
  }
  lines.push("");
}

lines.push(
  "## Icons",
  "",
  "1,709 icons: 1,490 animated icons (CSS-only hover/state motion, still prop, reduced-motion safe), 163 brand logos (trademarks of their owners, not MIT-covered; check brand rules before use) and 56 PixoUI originals. Animated icons by PixilUI, MIT; keep the license notice with copied files. Named React components tree-shake to one icon (for example IconAbacus); each animated group also installs as source through the registry:",
  "",
);
for (const slug of [
  "everyday",
  "ai",
  "ai-actions",
  "ai-jobs",
  "ai-tools-and-ops",
  "developer",
  "layout-and-navigation",
  "editing",
  "media",
  "files",
  "time-and-status",
  "commerce",
  "ui",
  "places-and-devices",
  "people",
  "messages",
  "data",
  "objects",
  "security",
  "food",
  "home",
  "sport",
  "health",
  "animals",
  "tools",
  "brands",
]) {
  lines.push(`    npx shadcn@latest add @pixoui/icons-${slug}`);
}
lines.push("");

writeFileSync(outPath, `${lines.join("\n").trimEnd()}\n`);
console.log(
  `generate-llms: wrote ${outPath} with ${components.length} component links across ${categories.length} categories`,
);
