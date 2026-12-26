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
  5. Icons (done): 1,709 icons in the catalog — 1,490 animated icons
     and 163 brand logos from the upstream MIT animated icon pack
     (animated icons by PixilUI, MIT; brand logos are trademarks of
     their owners, not MIT-covered, kept in their own Brands group
     with that note; license in packages/icons/LICENSE, notices in
     packages/icons/THIRD-PARTY-NOTICES.md) plus 56 PixoUI originals
     (the other 64 of the first 120 original icons overlapped animated
     names and now resolve to the animated version; legacy XIcon names
     keep working). Generated per-group chunks
     (scripts/generate-icons.mjs), named tree-shakeable components,
     generic `Icon` lookup, and catalog/runtime subpaths for lazy
     per-group loading in docs/Storybook grids.
  6. Registry build + clean-app install test (done): 92 items
     (foundation, utils, 63 components, icons runtime + 26 icon groups) generated to
     `apps/docs/public/r/` by `pnpm registry:build`; verified by
     installing foundation, button, chat-composer and approval-card
     into a clean Next.js app via the shadcn CLI (`@pixoui`
     namespace) and passing its production build. The docs app is
     deployed (see Pending → Registry hosting, done), so the registry
     is live at `/r/<name>.json` on the production origin.
  7. Docs pages per component + llms.txt (done): /docs overview,
     installation, foundation tokens, icons and 63 static component
     pages (live preview, install command, usage, props) driven by
     apps/docs/app/docs/_lib/metadata.ts + demos.tsx; llms.txt is
     generated from the same metadata by `pnpm docs:llms`. MCP last.
- **Phase 4 — Verify and ship (in progress).** Typecheck, lint, tests
  and builds run per batch. Playwright + axe are set up at the repo
  root (`playwright.config.ts`, `e2e/`): interaction tests (navigation,
  sidebar search, theme/style switch, dialog, composer, approval card),
  8 visual baselines (home, /docs, button, chat-composer × light/dark,
  1280×800 viewport, committed as base64 text under
  `e2e/__screenshots__/` and decoded by `e2e/global-setup.ts`, because
  the repo's snapshot push path is UTF-8 only) and axe
  WCAG 2.0/2.1 AA scans of 8 pages × light/dark plus the open dialog,
  failing on serious/critical violations. First axe run found only
  color-contrast (default blue accent/strong and danger too light for
  4.5:1 text) and two label-in-name issues (InlineEdit, FileEdits
  toggle); all fixed, scans now report zero violations at every
  impact level on the scanned pages. Storybook stays the manual
  component playground (`pnpm storybook`, port 6006).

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

- Playwright/axe in CI — suites exist (`pnpm test:e2e`,
  `pnpm test:a11y`); CI still needs a job that runs
  `pnpm exec playwright install --with-deps chromium` before them
  (the config builds and starts the docs app itself on port 3100).
  Visual baselines are Linux/Chromium screenshots; regenerate with
  `pnpm exec playwright test e2e/visual.spec.ts --update-snapshots`
  after intentional visual changes, then
  `node scripts/encode-screenshots.mjs` to refresh the committed
  base64 copies, and re-run to confirm stability.
  Non-default accents (orange/green/teal/pink/purple) have not been
  axe-scanned; their white-on-accent contrast likely needs the same
  darkening the default blue got.
- Registry hosting (done 2026-12-26): deployed on Cloudflare Workers
  Static Assets at https://pixoui.priyanshu6310.workers.dev (free plan
  allows commercial use; paid plans are planned, which ruled out
  Vercel Hobby). Consumers point `@pixoui` at
  `https://pixoui.priyanshu6310.workers.dev/r/{name}.json`; llms.txt
  is live at the site root. Every push to `main` auto-deploys
  (static export via `pnpm deploy:build`, `wrangler.jsonc` at repo
  root, `_headers`/`_redirects` in `apps/docs/public/`). Regenerate
  registry JSON with `pnpm registry:build` after component changes
  and commit `apps/docs/public/r/`. A custom domain can be added
  later in the Cloudflare dashboard; then update the live URL in
  README, the installation docs page, `registry/README.md` and
  `scripts/generate-llms.mjs`.
- MCP — not built yet. (Per-component docs pages and llms.txt are done; see Phase 3.7.)
- Larger AI piece detail was unverified (public previews only); Batch 4
  built them as original designs from the inventory structure.
- Product name: PixoUI, decided final by Priyanshu on 2026-12-26
  (closeness to the reference name was flagged and accepted).
