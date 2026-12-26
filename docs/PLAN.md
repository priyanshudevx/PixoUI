# PixoUI plan

Built from a reference study of an existing AI-product design system:
structure, token model and component behaviour were studied, and PixoUI
is an original implementation with its own naming, copy, icons and code.

## Phases

- **Phase 1 — Extract (done).** Taste canvas, component inventory and
  foundation token notes, kept locally outside this repo.
- **Phase 2 — Setup (done).** Monorepo, tokens package, Button +
  Input/Field proof components, icons pattern, docs app with theme/style
  switch demo, registry skeleton.
- **Phase 3 — Build in batches.**
  1. Foundation hardening + Button family + Input/Field completion
     (done): focus/disabled/status/overlay/chip/icon tokens with contrast
     checked in both themes; Button loading/icon/block/done, IconButton,
     ButtonGroup, SplitButton (menu is a callback placeholder until the
     Batch 2 dropdown), ActionButton, CopyButton, ConfirmButton
     (two-step + hold), SignInButtons with generic glyphs; Input sizes
     and valid/invalid/disabled states with prefix/suffix/status slots;
     Field label/hint/description/error/count wiring. Storybook with
     theme/style toolbar and Vitest + Testing Library tests are set up.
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

- Playwright visual tests and axe accessibility runs — not set up yet.
- SplitButton menu: callback placeholder until the Batch 2 dropdown.
- Registry hosting URL and consumer `components.json` namespace
  (`@pixoui`) — skeleton only until docs hosting is decided.
- 49 inventory items still need detail verification.
- Product name review before any public launch.
