# Registry

shadcn-compatible registry for PixoUI. `registry.json` is the catalog:
92 items (the `foundation` token stylesheet, the `utils` cn helper,
63 components, the icons runtime and 26 icon groups), each with
repo-relative source `path`s, consumer
`target` paths, npm `dependencies`, and internal `registryDependencies`
(bare item names in the catalog).

## Build

```sh
pnpm registry:build   # node scripts/build-registry.mjs, no dependencies
```

This generates `apps/docs/public/r/`:

- `<name>.json` per item (92 files, plus `registry.json`) in the shadcn registry-item schema
  (`name`, `type`, `title`, `description`, `dependencies`,
  `registryDependencies`, `files[{path, type, target, content}]` with the
  source content embedded; `path` is the consumer path, same as `target`).
- `registry.json`, a catalog index of the same items without content.

The build validates before writing and exits non-zero listing every
problem: missing source files, duplicate names/targets, unknown
registryDependencies, external imports missing from `dependencies`, and
relative imports that would not resolve in the installed layout (see
below). Unused-but-listed dependencies are warnings, not errors. The
output directory is wiped and regenerated, so stale item JSON never
lingers. Regenerate and commit `apps/docs/public/r/` whenever a component
or the catalog changes.

## Import layout (no rewriting)

Installed files mirror the source layout, so the relative imports in the
sources resolve unchanged in a consumer app — nothing is rewritten:

| Source                       | Installed target               |
| ---------------------------- | ------------------------------ |
| `packages/ui/src/<name>.tsx` | `components/pixoui/<name>.tsx` |
| `packages/ui/src/lib/cn.ts`  | `components/pixoui/lib/cn.ts`  |
| `packages/tokens/src/*.css`  | `styles/pixoui-*.css`          |

`./lib/cn` and `./<sibling>` imports therefore work as-is. The `cn`
helper ships as its own `utils` item (`registry:lib`); every component
that imports it lists `utils` in `registryDependencies`, as it does for
every sibling component it imports and for `foundation`. The build
script checks this mapping against the actual imports.

One rewrite does happen: generated `registryDependencies` are
namespaced (`"@pixoui/button"`), because the shadcn CLI resolves bare
names against the default shadcn registry instead of the registry the
parent item came from. The catalog keeps bare names; only the generated
JSON is namespaced. Consequence: consumers must configure the
`@pixoui` namespace (below) — installing an item by raw URL without the
namespace configured will not resolve its internal dependencies.

## Consumer setup

Add the namespace to `components.json`, pointing at the live
registry:

```json
{
  "registries": {
    "@pixoui": "https://pixoui.priyanshu6310.workers.dev/r/{name}.json"
  }
}
```

Then:

```sh
npx shadcn@latest add @pixoui/button
npx shadcn@latest add @pixoui/chat-composer
```

Dependencies (foundation, utils, sibling components, npm packages) are
pulled in automatically. Import components from
`@/components/pixoui/<name>`.

The foundation item installs two stylesheets; import both in the app's
global CSS, after Tailwind:

```css
@import "tailwindcss";
@import "../styles/pixoui-foundation.css";
@import "../styles/pixoui-tailwind.css";
```

`pixoui-foundation.css` is the token layer (light/dark, lively/quiet,
accents). `pixoui-tailwind.css` is the Tailwind v4 `@theme` mapping that
turns tokens into utilities the components use (`text-muted`,
`shadow-control`, ...); without it those classes generate nothing.
Adjust the relative path to where the global CSS lives. Theme switching
is via `data-theme` / `data-style` / `data-accent` attributes on the
root element.

## Hosting

Live since 2026-12-26 on Cloudflare Workers Static Assets:
https://pixoui.priyanshu6310.workers.dev serves the docs site, the
registry JSON at `/r/<name>.json` and `llms.txt` at the root. Every
push to `main` auto-deploys. The generated files live in
`apps/docs/public/r/`; regenerate and commit them after component
changes. For local testing the registry can also be served from
`apps/docs/public/` with any static file server.

## Install test

Verified 2026-12-26 against shadcn CLI 4.24.1 twice: first with the
registry served locally (`python3 -m http.server` over
`apps/docs/public/`), then against the live registry at
https://pixoui.priyanshu6310.workers.dev/r/{name}.json. In a fresh
Next.js 16.5 / React 19.3 / Tailwind v4 app (src dir, shadcn init
defaults), the live install of foundation + button + chat-composer
landed 6 files (both foundation stylesheets, cn helper, button,
icon-button and chat-composer) plus `@radix-ui/react-slot`, `clsx`
and `tailwind-merge`; a page using Button and ChatComposer passed
the production build and the generated CSS carried the foundation
variables. The original local run:

```sh
npx shadcn@latest add @pixoui/foundation @pixoui/button @pixoui/chat-composer -y --overwrite
npx shadcn@latest add @pixoui/approval-card -y --overwrite
```

installed foundation (both CSS files), utils, button, icon-button
(transitive), chat-composer, confirm-button (transitive) and
approval-card, byte-identical to source, plus the npm dependencies
(`@radix-ui/react-slot`, `class-variance-authority`). A page using
`Button` and `ChatComposer` with the foundation CSS imported passed
`next build` (compile + TypeScript), and the generated CSS contained
the foundation variables and theme utilities.
