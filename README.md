# PixoUI

PixoUI is an original design system for AI products: compact, token-driven
React components with light/dark themes and two style personalities —
**lively** (filled, pill-shaped, soft shadows) and **quiet** (hairline,
flat, outlined) — switched from a single token layer.

## Status

All 63 planned components are built — the 36-item core kit plus the
full 27-item AI set — on hardened foundation tokens, with Storybook
stories, Vitest tests and a docs showcase (chat and agent-run
scenes). The icon library now holds 1,709 icons: 1,490 animated
icons and 163 brand logos (animated icons by PixilUI, MIT; logos are
trademarks of their owners and are not covered by that license — see
packages/icons/THIRD-PARTY-NOTICES.md) plus 56 PixoUI originals, all
searchable on the docs icons page with copy actions. The
shadcn-compatible registry has 92 items (63 components, foundation,
utils, icons runtime and 26 icon groups)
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

## Deploy on Cloudflare Pages

The docs site is fully static, so production hosting is a Next.js
static export on Cloudflare Pages (free plan, commercial use allowed,
unlimited bandwidth). One-time setup in the Cloudflare dashboard:

1. **Workers & Pages → Create → Pages → Connect to Git** and pick the
   `priyanshudevx/PixoUI` repository (production branch: `main`).
2. Build settings:
   - **Framework preset:** None
   - **Build command:**
     `npx --yes pnpm@10.28.0 install --frozen-lockfile && npx --yes pnpm@10.28.0 deploy:build`
   - **Build output directory:** `apps/docs/out`
   - **Root directory:** leave empty (repo root)
3. **Save and Deploy.** Every push to `main` then redeploys
   automatically; pull requests get preview URLs.
4. Custom domain later: project → **Custom domains → Set up a domain**
   and follow the DNS prompts.

Notes: Node is pinned by `.nvmrc` (22). `deploy:build` sets
`NEXT_OUTPUT_EXPORT=1`, which switches `apps/docs/next.config.ts` to
`output: "export"`; local `next start` and Playwright are unaffected.
Headers and redirects ship from `apps/docs/public/_headers` and
`_redirects` (registry JSON gets JSON content type, 1-hour cache and
open CORS; hashed assets are immutable). After deploy, consumers point
the `@pixoui` registry namespace at
`https://<your-pages-domain>/r/{name}.json` and `llms.txt` is live at
the site root.

## Layout

```
apps/docs         Next.js docs + live preview
packages/tokens   foundation.css token layer (light/dark, lively/quiet)
packages/ui       React components
packages/icons    1,709 icons (animated set + brand logos + originals)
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
