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
  2. Remaining core kit (done): Checkbox/RadioGroup/Switch/Segmented/
     ChipGroup, Textarea/SearchField/SecretField/InlineEdit, Toast/Alert/
     Banner, Badge/Chip/StatusDot/Meter, Avatar/AvatarGroup/ListRow/
     KeyValueList/Kbd, and overlays — DropdownMenu (SplitButton menu now
     wired to it, onMenuClick kept as fallback), Tabs, Tooltip, Dialog,
     Drawer, Popover — plus DataTable with sorting, selection and
     pagination. Stories and tests cover the batch.
  3. AI components, free set (done): ChatComposer (status-driven
     send/stop/queue, tray slots, attachments, effort), PromptInput,
     AIField, ThinkingState/ThinkingIndicator, StreamingText with hook,
     ToolCall with secret masking, CodeBlock, ApprovalCard
     (hold-to-approve, change list, receipt fold), ClarifyingQuestion,
     PermissionRequest + stack, AgentStatus/AgentAvatar, StepList and
     UsageMeter — 15/15, with stories, tests, a docs chat scene and
     registry entries.
  4. Larger AI pieces (done): chat card, chain of thought, context
     window/compaction, terminal output (safe ANSI mapping), inline
     diff (structured + unified parser, word highlight), file edits,
     agent plan, background runs, agent steering, run controls and
     agent handoff — 12/12 as original designs, with stories, tests,
     a docs agent-run scene and registry entries. That completes the
     63-component inventory: AI 27/27, core kit 36/36.
  5. Icons (done, first batch): 120 original line icons across 9
     categories (arrows 16, actions 18, files 12, media 12,
     communication 12, layout 14, status 12, AI/agent 12,
     commerce/misc 12), 24 grid / 1.5 stroke, data-driven definitions
     with named exports and a name-lookup `Icon`; 112 carry hover
     motion (reduced-motion safe), 8 are static. More categories can
     follow the same pattern.
  6. Registry build + clean-app install test (done): 65 items
     (foundation, utils, 63 components) generated to
     `apps/docs/public/r/` by `pnpm registry:build`; verified by
     installing foundation, button, chat-composer and approval-card
     into a clean Next.js app via the shadcn CLI (`@pixoui`
     namespace) and passing its production build. Hosting the docs
     app makes the registry live at `/r/<name>.json`.
  7. Docs pages per component; llms.txt / MCP last.
- **Phase 4 — Verify and ship (in progress).** Typecheck, lint, tests
  and builds run per batch; Playwright visual tests and axe
  accessibility runs still to set up.

## Inventory summary (from Phase 1)

63 components planned: 27 AI components (chat, thinking/streaming,
models/context, tool calls/code, agent runs, human-in-the-loop) and a
36-item core kit. Core kit status: 36/36 built (buttons 8, text fields 6,
selects/toggles 5, alerts 3, status/progress 4, data display 5,
dropdown/tabs/tooltip/data-table/foundation 5). AI status: 27/27 built
(free set 15/15 in Batch 3, larger pieces 12/12 in Batch 4), so the
planned inventory is 63/63. Animated icons are a separate large set,
built original in batches.

## Definition of done (per component)

Variants, sizes, states (hover/focus/disabled/error where relevant),
keyboard and focus behaviour, light/dark + lively/quiet, docs preview,
registry entry, and a visual check before it is called done.

## Pending

- Playwright visual tests and axe accessibility runs — not set up yet.
- Registry hosting: generated JSON is committed under
  `apps/docs/public/r/`; it goes live when the docs app is deployed,
  then consumers point `@pixoui` at `https://<docs-host>/r/{name}.json`.
  Regenerate with `pnpm registry:build` after component changes.
- Per-component docs pages, llms.txt and MCP — not built yet.
- Larger AI piece detail was unverified (public previews only); Batch 4
  built them as original designs from the inventory structure.
- Product name review before any public launch.
