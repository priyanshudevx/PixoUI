"use client";

import { SparkIcon } from "@pixoui/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useState } from "react";
import { ThemeStyleSwitch } from "../../theme-switch";

export interface NavItem {
  name: string;
  href: string;
}

export interface NavGroup {
  section?: string;
  label: string;
  items: NavItem[];
}

function NavList({
  groups,
  query,
  onNavigate,
}: {
  groups: NavGroup[];
  query: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const needle = query.trim().toLowerCase();
  let lastSection: string | undefined;

  return (
    <nav aria-label="Documentation" className="flex flex-col gap-5">
      {groups.map((group) => {
        const items = needle
          ? group.items.filter((item) =>
              item.name.toLowerCase().includes(needle),
            )
          : group.items;
        if (items.length === 0) return null;
        const showSection = group.section && group.section !== lastSection;
        lastSection = group.section;
        return (
          <div key={group.label} className="flex flex-col gap-1">
            {showSection ? (
              <p className="px-2 pt-2 pb-1 text-[length:var(--pixoui-text-caption)] font-[var(--pixoui-weight-medium)] tracking-wide text-accent-strong uppercase">
                {group.section}
              </p>
            ) : null}
            <p className="px-2 pb-1 text-[length:var(--pixoui-text-caption)] font-[var(--pixoui-weight-medium)] tracking-wide text-muted uppercase">
              {group.label}
            </p>
            {items.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "rounded-row bg-accent-subtle px-2 py-1.5 text-accent-strong"
                      : "rounded-row px-2 py-1.5 text-secondary hover:bg-fill-soft hover:text-foreground"
                  }
                >
                  {item.name}
                </Link>
              );
            })}
          </div>
        );
      })}
      {needle &&
      groups.every(
        (group) =>
          !group.items.some((item) => item.name.toLowerCase().includes(needle)),
      ) ? (
        <p className="px-2 text-secondary">No pages match “{query}”.</p>
      ) : null}
    </nav>
  );
}

function SidebarBody({
  groups,
  onNavigate,
}: {
  groups: NavGroup[];
  onNavigate?: () => void;
}) {
  const [query, setQuery] = useState("");
  return (
    <div className="flex flex-col gap-4">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Filter pages…"
        aria-label="Filter documentation pages"
        className="w-full rounded-field border border-line bg-field px-3 py-2 text-[length:var(--pixoui-text-body)] text-foreground outline-none placeholder:text-muted focus:border-accent"
      />
      <NavList groups={groups} query={query} onNavigate={onNavigate} />
    </div>
  );
}

export function DocsShell({
  groups,
  children,
}: {
  groups: NavGroup[];
  children: ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 sm:px-6">
      <header className="flex flex-wrap items-center gap-3 border-b border-line py-4">
        <button
          type="button"
          className="rounded-control border border-line px-3 py-1.5 text-secondary md:hidden"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen((open) => !open)}
        >
          Menu
        </button>
        <Link
          href="/"
          className="flex items-center gap-2 font-[var(--pixoui-weight-medium)] text-foreground"
        >
          <SparkIcon size={16} /> PixoUI
        </Link>
        <Link href="/docs" className="text-secondary hover:text-foreground">
          Docs
        </Link>
        <div className="ml-auto">
          <ThemeStyleSwitch />
        </div>
      </header>

      {drawerOpen ? (
        <div className="border-b border-line py-4 md:hidden">
          <SidebarBody
            groups={groups}
            onNavigate={() => setDrawerOpen(false)}
          />
        </div>
      ) : null}

      <div className="flex flex-1 items-start gap-10">
        <aside className="sticky top-0 hidden max-h-screen w-60 shrink-0 overflow-y-auto py-8 pr-2 md:block">
          <SidebarBody groups={groups} />
        </aside>
        <main className="min-w-0 flex-1 py-8 pb-20">{children}</main>
      </div>
    </div>
  );
}
