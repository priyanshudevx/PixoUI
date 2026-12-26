# PixoUI

PixoUI is an original design system for AI products: compact, token-driven
React components with light/dark themes and two style personalities —
**lively** (filled, pill-shaped, soft shadows) and **quiet** (hairline,
flat, outlined) — switched from a single token layer.

## Status

Phase 3 batch 2: the full 36-item core kit is built — Button family,
Input/Field and the rest of the text fields, selects/toggles, alerts,
status/display, overlays (dropdown, tabs, tooltip, dialog, drawer,
popover) and a sortable/selectable DataTable — on hardened foundation
tokens, with Storybook stories, Vitest tests, a docs showcase and
registry entries for every component. AI components are next (batch 3).
See [docs/PLAN.md](docs/PLAN.md) for phases and what is pending.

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
pnpm dev        # docs app
pnpm build
pnpm typecheck
pnpm lint
pnpm test
pnpm storybook
```

## Layout

```
apps/docs         Next.js docs + live preview
packages/tokens   foundation.css token layer (light/dark, lively/quiet)
packages/ui       React components
packages/icons    original SVG icon components
registry/         shadcn-compatible registry skeleton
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
