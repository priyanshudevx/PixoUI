import {
  animatedIconNames,
  BellIcon,
  CheckIcon,
  DownloadIcon,
  HeartIcon,
  Icon,
  iconCategories,
  iconDefinitions,
  iconNames,
  PlusIcon,
  RefreshIcon,
  SparkIcon,
} from "@pixoui/icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

interface IconGalleryProps {
  size: number;
  still: boolean;
}

function matches(name: (typeof iconNames)[number], query: string): boolean {
  if (!query) return true;
  const definition = iconDefinitions[name];
  const haystack = [
    name,
    definition.category,
    ...(definition.keywords ?? []),
  ].join(" ");
  return haystack.toLowerCase().includes(query.toLowerCase());
}

function IconGallery({ size, still }: IconGalleryProps) {
  const [query, setQuery] = useState("");
  const visible = iconNames.filter((name) => matches(name, query));

  return (
    <div className="flex w-[56rem] max-w-full flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search icons…"
          aria-label="Search icons"
          className="w-64 rounded-[var(--pixoui-radius-panel)] border border-[var(--pixoui-border)] bg-[var(--pixoui-background)] px-3 py-2 text-sm text-[var(--pixoui-foreground)] outline-none placeholder:text-[var(--pixoui-text-muted)]"
        />
        <p className="text-sm text-[var(--pixoui-text-secondary)]">
          {visible.length} of {iconNames.length} icons ·{" "}
          {animatedIconNames.length} animated on hover
        </p>
      </div>

      {iconCategories.map((category) => {
        const names = category.icons.filter((name) => matches(name, query));
        if (names.length === 0) return null;
        return (
          <section key={category.id} className="flex flex-col gap-3">
            <h3 className="text-sm font-medium text-[var(--pixoui-foreground)]">
              {category.label}{" "}
              <span className="text-[var(--pixoui-text-muted)]">
                ({names.length})
              </span>
            </h3>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8">
              {names.map((name) => (
                <div
                  key={name}
                  data-icon-hover
                  className="flex flex-col items-center gap-2 rounded-[var(--pixoui-radius-panel)] border border-[var(--pixoui-border)] bg-[var(--pixoui-surface)] px-2 py-3 text-[var(--pixoui-foreground)]"
                >
                  <Icon name={name} size={size} still={still} />
                  <span className="text-center text-[11px] leading-tight break-all text-[var(--pixoui-text-muted)]">
                    {name}
                    {iconDefinitions[name].animation ? " ·" : ""}
                  </span>
                </div>
              ))}
            </div>
          </section>
        );
      })}

      {visible.length === 0 ? (
        <p className="text-sm text-[var(--pixoui-text-secondary)]">
          No icons match “{query}”.
        </p>
      ) : null}
    </div>
  );
}

const meta = {
  title: "Icons/All icons",
  component: IconGallery,
  args: { size: 24, still: false },
  argTypes: {
    size: { control: { type: "range", min: 12, max: 48, step: 2 } },
    still: { control: "boolean" },
  },
} satisfies Meta<typeof IconGallery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllIcons: Story = {};

export const Motion: Story = {
  render: () => (
    <div className="flex flex-col gap-4 text-[var(--pixoui-foreground)]">
      <p className="max-w-[60ch] text-sm text-[var(--pixoui-text-secondary)]">
        Animated icons move on their own hover, on a parent button or link
        hover/focus, or inside any data-icon-hover ancestor. The still prop
        freezes one instance; prefers-reduced-motion disables all motion.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {[
          { label: "Spark", icon: <SparkIcon /> },
          { label: "Add", icon: <PlusIcon /> },
          { label: "Download", icon: <DownloadIcon /> },
          { label: "Refresh", icon: <RefreshIcon /> },
          { label: "Alerts", icon: <BellIcon /> },
          { label: "Like", icon: <HeartIcon /> },
          { label: "Done", icon: <CheckIcon /> },
          { label: "Still bell", icon: <BellIcon still /> },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            className="flex items-center gap-2 rounded-[var(--pixoui-radius-panel)] border border-[var(--pixoui-border)] bg-[var(--pixoui-surface)] px-3 py-2 text-sm"
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>
    </div>
  ),
};
