# Registry

Skeleton for a shadcn-compatible registry. `registry.json` lists the
foundation token stylesheet plus the Button and Input items; the full
registry build (per-item JSON under `public/r/`) lands in Phase 3 once
docs hosting is decided.

Consumer setup, once hosted, will be a namespace in `components.json`:

```json
{
  "registries": {
    "@pixoui": "https://<docs-host>/r/{name}.json"
  }
}
```

then `npx shadcn@latest add @pixoui/button`. The host placeholder is
intentional — no URL is live yet.
