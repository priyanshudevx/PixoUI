# @pixoui/icons

1,709 icons on a 24-unit grid, `currentColor`:

- **1,490 animated icons** — CSS-only hover/state motion, `still` prop,
  reduced-motion safe. Animated icons by PixilUI, MIT (see
  [LICENSE](./LICENSE) and [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md);
  keep the license notice with copied files).
- **163 brand logos** (`brand-*`, "Brands" group) — trademarks of their
  owners, **not** covered by the MIT license; check each company's brand
  rules before use.
- **56 PixoUI originals** — original line icons from the first PixoUI set.

## Use

```tsx
import { IconAbacus, Icon } from "@pixoui/icons";

<IconAbacus size={20} />          {/* named: tree-shakes to one icon */}
<Icon name="abacus" size={20} />  {/* generic by id: pulls the full set */}
```

Hover or focus-visible on a parent button, link, `[role="button"]` or
`[data-pxi]` ancestor plays the motion. `still` freezes an instance,
`prefers-reduced-motion` disables motion globally, and `--pxi-stroke`
sets the stroke width (default 1.5).

For pickers/grids that should not bundle every icon:

```tsx
import { iconCatalog, iconGroups } from "@pixoui/icons/catalog";
import { IconGlyph, loadAnimatedIconGroup } from "@pixoui/icons/runtime";

const data = await loadAnimatedIconGroup("ai"); // one group, code-split
<IconGlyph id="abacus" data={data.abacus} size={24} />;
```

Legacy `XIcon` names from the original 120-icon set (e.g. `ArrowRightIcon`,
`BellIcon`) keep working; names that overlap the animated set use the
animated version.

## Install via the registry

Each animated group is a shadcn registry item that installs the group's
components plus the runtime and LICENSE into your app:

```bash
npx shadcn@latest add @pixoui/icons-ai
npx shadcn@latest add @pixoui/icons-brands   # logos: see brand note above
```

## Regenerate

The files in `src/generated/` are generated from the upstream icon pack;
do not edit them by hand:

```bash
unzip pixilui-icons.zip -d /tmp/icons
node scripts/generate-icons.mjs /tmp/icons/pixilui-icons
```
