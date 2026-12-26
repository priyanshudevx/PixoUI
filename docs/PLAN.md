# PixoUI plan

Built from a reference study of an existing AI-product design system:
structure, token model and component behaviour were studied, and PixoUI
is an original implementation with its own naming, copy, icons and code.

## Phases

- **Phase 1 — Extract (done).** Taste canvas, component inventory and
  foundation token notes, kept locally outside this repo.
- **Phase 2 — Setup (this commit).** Monorepo, tokens package, Button +
  Input/Field proof components, icons pattern, docs app with theme/style
  switch demo, registry skeleton.
- **Phase 3 — Build in batches.**
  1. Foundation hardening + Button family + Input/Field completion.
  2. Remaining core kit: selects/toggles, alerts, status, data display,
     overlays (dropdown, tabs, tooltip, dialog, drawer, popover).
  3. AI components: chat composer, prompt input, thinking/streaming,
     tool call, code block, approval/permission, agent status, step list,
     usage meter.
  4. Icons: first 100–200 original core icons, then category by category.
  5. Docs pages per component + full registry build + clean-app install
     test; llms.txt / MCP last.
- **Phase 4 — Verify and ship.** Typecheck, lint, build, visual and
  accessibility checks, batch-wise pushes with verified reports.

## Inventory summary (from Phase 1)

63 components planned: 27 AI components (chat, thinking/streaming,
models/context, tool calls/code, agent runs, human-in-the-loop) and a
36-item core kit (buttons, text fields, selects/toggles, alerts, status
and progress, data display, overlays). Detail is verified for 14 items;
the rest are listed with detail still to confirm before building.
Animated icons are a separate large set, built original in batches.

## Definition of done (per component)

Variants, sizes, states (hover/focus/disabled/error where relevant),
keyboard and focus behaviour, light/dark + lively/quiet, docs preview,
registry entry, and a visual check before it is called done.

## Pending

- Storybook, Playwright visual tests, Vitest, axe accessibility runs —
  planned for Phase 3 batch 1, not set up yet.
- Registry hosting URL and consumer `components.json` namespace
  (`@pixoui`) — skeleton only until docs hosting is decided.
- 49 inventory items still need detail verification.
- Product name review before any public launch.
