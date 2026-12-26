# PixoUI

PixoUI is an original design system for AI products: compact, token-driven
React components with light/dark themes and two style personalities —
**lively** (filled, pill-shaped, soft shadows) and **quiet** (hairline,
flat, outlined) — switched from a single token layer.

## Status

All 63 planned components are built — the 36-item core kit plus the
full 27-item AI set — on hardened foundation tokens, with Storybook
stories, Vitest tests and a docs showcase (chat and agent-run
scenes). Phase 4 added the first original icons batch (120 line
icons across 9 categories, 112 with hover motion that respects
reduced-motion) and a working shadcn-compatible registry: 65 items
generated to `apps/docs/public/r/`, verified by installing
foundation, button, chat-composer and approval-card into a clean
Next.js app with the shadcn CLI and passing its production build.
Per-component docs pages (/docs, 63 static component pages) and a
generated llms.txt are in, plus Playwright e2e/visual tests and axe
accessibility scans over the docs app (light + dark, no
serious/critical violations). Next: registry hosting and MCP. See [docs/PLAN.md](docs/PLAN.md)
for phases and what is pending, and [registry/README.md](registry/README.md)
for consumer setup.

## Stack

- pnpm workspaces + Turborepo
- Next.js (App Router), React 19, TypeScript
- Tailwind CSS v4 with CSS-variable design tokens
- Radix primitives, class-variance-authority, clsx + tailwind-merge
- Geist / Geist Mono (open licence)
- Biome for lint/format

## Develop

```bash
corepack enable
pnpm install
pnpm dev           # docs app
pnpm build
pnpm typecheck
pnpm lint
pnpm test          # unit tests (Vitest)
pnpm test:e2e      # Playwright e2e + visual baselines (docs app, port 3100)
pnpm test:a11y     # axe accessibility scans (docs app, light + dark)
pnpm storybook     # Storybook component playground at http://localhost:6006
```

First Playwright run on a machine needs the browser once:
`pnpm exec playwright install chromium` (add `--with-deps` on Linux
CI images without browser libraries).

## Layout

```
apps/docs         Next.js docs + live preview
packages/tokens   foundation.css token layer (light/dark, lively/quiet)
packages/ui       React components
packages/icons    120 original SVG icons (animated, tree-shakeable)
registry/         shadcn registry catalog; build with pnpm registry:build
docs/PLAN.md      phases, inventory summary, pending work
```

## Theming

Set attributes on the root element; every component follows:

```html
<html data-theme="dark" data-style="quiet" data-accent="teal">
```

`data-theme`: `light` (default) or `dark`. `data-style`: `lively`
(default) or `quiet`. `data-accent`: blue (default), indigo, purple,
pink, orange, yellow, green, teal, ink.
