# PixoUI

PixoUI is an original design system for AI products: compact, token-driven
React components with light/dark themes and two style personalities —
**lively** (filled, pill-shaped, soft shadows) and **quiet** (hairline,
flat, outlined) — switched from a single token layer.

## Status

Phase 3 batch 4: all 63 planned components are built — the 36-item
core kit plus the full 27-item AI set (chat composer, prompt input,
AI field, thinking/streaming, tool call, code block, approval and
permission flows, agent status/avatar, step list, usage meter, and
the 12 larger agent pieces: chat card, chain of thought, context
window/compaction, terminal output, inline diff, file edits, agent
plan, background runs, agent steering, run controls and agent
handoff) — on hardened foundation tokens, with Storybook stories,
Vitest tests, a docs showcase (chat and agent-run scenes) and
registry entries for every component. Next: the original icons
batch, per-component docs pages and the registry install test.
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
