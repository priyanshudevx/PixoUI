"use client";

import {
  animatedIconNames,
  Icon,
  type IconName,
  iconCategories,
  iconDefinitions,
  iconNames,
} from "@pixoui/icons";
import { useState } from "react";

function matches(name: IconName, query: string): boolean {
  if (!query) return true;
  const definition = iconDefinitions[name];
  const haystack = [
    name,
    definition.category,
    ...(definition.keywords ?? []),
  ].join(" ");
  return haystack.toLowerCase().includes(query.toLowerCase());
}

export function IconsSection() {
  const [query, setQuery] = useState("");
  const visible = iconNames.filter((name) => matches(name, query));

  return (
    <section className="flex flex-col gap-4 rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)] p-[var(--pixoui-card-padding)] shadow-[var(--pixoui-shadow-resting)]">
      <h2 className="text-[length:var(--pixoui-text-title)] leading-[var(--pixoui-leading-title)] font-[var(--pixoui-weight-medium)]">
        Icons
      </h2>
      <p className="max-w-[65ch] text-[var(--pixoui-text-secondary)]">
        {iconNames.length} original line icons on a 24px grid, 1.5 stroke,
        currentColor — {animatedIconNames.length} of them move subtly on hover
        (their own, a parent button&apos;s, or a data-icon-hover
        ancestor&apos;s). The still prop freezes an instance, and
        prefers-reduced-motion turns the motion off. Import a named export like
        ArrowRightIcon to tree-shake, or the generic Icon by name.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search icons…"
          aria-label="Search icons"
          className="w-64 rounded-[var(--pixoui-radius-panel)] border border-[var(--pixoui-border)] bg-[var(--pixoui-background)] px-3 py-2 text-[length:var(--pixoui-text-body)] text-[var(--pixoui-foreground)] outline-none placeholder:text-[var(--pixoui-text-muted)]"
        />
        <p className="text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
          Showing {visible.length} of {iconNames.length}
        </p>
      </div>

      {iconCategories.map((category) => {
        const names = category.icons.filter((name) => matches(name, query));
        if (names.length === 0) return null;
        return (
          <div key={category.id} className="flex flex-col gap-3">
            <h3 className="text-[length:var(--pixoui-text-caption)] font-[var(--pixoui-weight-medium)] tracking-wide text-[var(--pixoui-text-muted)] uppercase">
              {category.label} ({names.length})
            </h3>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
              {names.map((name) => (
                <div
                  key={name}
                  data-icon-hover
                  className="flex flex-col items-center gap-2 rounded-[var(--pixoui-radius-panel)] border border-[var(--pixoui-border)] px-2 py-3"
                >
                  <Icon name={name} size={24} />
                  <span className="text-center text-[11px] leading-tight break-all text-[var(--pixoui-text-muted)]">
                    {name}
                    {iconDefinitions[name].animation ? " ·" : ""}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {visible.length === 0 ? (
        <p className="text-[var(--pixoui-text-secondary)]">
          No icons match “{query}”.
        </p>
      ) : null}
    </section>
  );
}
