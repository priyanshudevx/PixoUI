"use client";

import {
  IconBrandGithub,
  IconClose,
  IconMagicWand,
  IconMenu,
} from "@pixoui/icons";
import { Button, IconButton } from "@pixoui/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useId, useState } from "react";
import { StyleSwitch, ThemePillToggle } from "./theme-switch";

export const GITHUB_URL = "https://github.com/priyanshudevx/PixoUI";

const focusClasses =
  "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]";

/** Original PixoUI mark: a wand glyph on a solid rounded square. */
export function Logo({ suffix }: { suffix?: string }) {
  return (
    <span className="flex items-center gap-2 text-[length:var(--pixoui-text-title)] leading-none">
      <span
        aria-hidden="true"
        className="flex size-7 shrink-0 items-center justify-center rounded-[8px] bg-[var(--pixoui-foreground)] text-[var(--pixoui-background)]"
      >
        <IconMagicWand size={16} />
      </span>
      <span className="font-[var(--pixoui-weight-medium)] tracking-[var(--pixoui-tracking-heading)]">
        PixoUI
      </span>
      {suffix ? (
        <span className="hidden text-[var(--pixoui-text-muted)] min-[480px]:inline">
          {suffix}
        </span>
      ) : null}
    </span>
  );
}

const NAV_LINKS = [
  { label: "Components", href: "/docs" },
  { label: "Icons", href: "/docs/icons" },
  { label: "Docs", href: "/docs" },
] as const;

function isNavActive(label: string, pathname: string): boolean {
  if (label === "Components") return pathname.startsWith("/docs/components");
  if (label === "Icons") return pathname.startsWith("/docs/icons");
  if (label === "Docs")
    return (
      pathname === "/docs" ||
      pathname.startsWith("/docs/installation") ||
      pathname.startsWith("/docs/foundation")
    );
  return false;
}

/**
 * Site header, shared by the landing page and the docs: logo left,
 * centred nav, and on the right a pill theme toggle, a muted tagline
 * and the blue Get started pill. Below lg the nav collapses into a
 * menu panel (which can carry extra content, e.g. the docs sidebar).
 * The header CTA only appears from 480px: logo + theme pill + CTA +
 * hamburger need ~430px, so in the 360–430px band the CTA lives in the
 * menu panel instead of overflowing the bar.
 */
export function SiteHeader({
  suffix,
  mobileExtra,
}: {
  suffix?: string;
  mobileExtra?: (closeMenu: () => void) => ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const pathname = usePathname();

  // Navigating from the menu (or anywhere) closes the panel.
  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname is the trigger, not a value the effect reads
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const navLinkClasses = (active: boolean) =>
    `inline-flex items-center gap-1.5 min-h-11 rounded-full px-3 py-2 text-[length:var(--pixoui-text-body)] lg:min-h-0 transition-colors duration-[var(--pixoui-duration-hover-in)] hover:bg-[var(--pixoui-fill-soft)] hover:text-[var(--pixoui-foreground)] ${focusClasses} ${
      active
        ? "font-[var(--pixoui-weight-medium)] text-[var(--pixoui-foreground)]"
        : "text-[var(--pixoui-text-secondary)]"
    }`;

  const links = (
    <>
      {NAV_LINKS.map((link) => {
        const active = isNavActive(link.label, pathname);
        return (
          <Link
            key={link.label}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={navLinkClasses(active)}
          >
            {link.label}
          </Link>
        );
      })}
      <a href={GITHUB_URL} className={navLinkClasses(false)}>
        <IconBrandGithub size={18} aria-hidden="true" />
        GitHub
      </a>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--pixoui-border-subtle)] bg-[var(--pixoui-background)]/90 backdrop-blur">
      <div className="grid h-16 w-full min-w-0 grid-cols-[auto_1fr_auto] items-center gap-2 px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr] lg:gap-3 lg:px-8">
        <Link
          href="/"
          className={`flex min-h-11 items-center justify-self-start rounded-full py-1 pr-2 ${focusClasses}`}
        >
          <Logo suffix={suffix} />
        </Link>

        <nav
          aria-label="Site"
          className="hidden items-center gap-1 justify-self-center lg:flex"
        >
          {links}
        </nav>

        <div className="flex min-w-0 items-center gap-2 justify-self-end sm:gap-3 lg:gap-4">
          <ThemePillToggle />
          <span className="hidden text-[length:var(--pixoui-text-caption)] whitespace-nowrap text-[var(--pixoui-text-secondary)] xl:block">
            Components for AI products
          </span>
          {/* Wrapper carries the breakpoint: the Button's own
              inline-flex would win over a base `hidden` utility. */}
          <span className="hidden min-[480px]:flex">
            <Button
              asChild
              size="lg"
              variant="primary"
              className="min-h-11 px-5 lg:min-h-9"
            >
              <Link href="/docs/installation">Get started</Link>
            </Button>
          </span>
          {/* Wrapper carries lg:hidden and the button an important
              min-width: IconButton's own display/min-width utilities
              otherwise win over plain overrides in the cascade. */}
          <span className="flex shrink-0 lg:hidden">
            <IconButton
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              variant="ghost"
              className="min-h-11 min-w-11!"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <IconClose /> : <IconMenu />}
            </IconButton>
          </span>
        </div>
      </div>

      {menuOpen ? (
        <div
          id={menuId}
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[var(--pixoui-border-subtle)] px-4 py-4 sm:px-6 lg:hidden"
        >
          <nav
            aria-label="Mobile"
            className="flex flex-col items-stretch gap-1 [&>a]:w-full"
          >
            {links}
          </nav>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button
              asChild
              size="lg"
              variant="primary"
              className="min-h-11 px-5 lg:min-h-9"
            >
              <Link href="/docs/installation">Get started</Link>
            </Button>
            <div className="flex items-center gap-3">
              <span className="text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
                Style
              </span>
              <StyleSwitch />
            </div>
          </div>
          {mobileExtra ? (
            <div className="mt-5 border-t border-[var(--pixoui-border-subtle)] pt-5">
              {mobileExtra(() => setMenuOpen(false))}
            </div>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

const FOOTER_COLUMNS: { heading: string; links: FooterLink[] }[] = [
  {
    heading: "Components",
    links: [
      { label: "Core kit", href: "/docs" },
      { label: "AI components", href: "/docs" },
      { label: "Chat composer", href: "/docs/components/chat-composer" },
      { label: "Approval card", href: "/docs/components/approval-card" },
      { label: "Data table", href: "/docs/components/data-table" },
    ],
  },
  {
    heading: "Site",
    links: [
      { label: "Docs", href: "/docs" },
      { label: "Installation", href: "/docs/installation" },
      { label: "Foundation", href: "/docs/foundation" },
      { label: "llms.txt", href: "/llms.txt" },
    ],
  },
  {
    heading: "Elsewhere",
    links: [{ label: "GitHub", href: GITHUB_URL, external: true }],
  },
];

const ICON_GROUP_LINKS: FooterLink[] = [
  { label: "AI jobs", href: "/docs/icons#group=ai-jobs" },
  { label: "AI actions", href: "/docs/icons#group=ai-actions" },
  { label: "AI tools and ops", href: "/docs/icons#group=ai-tools-and-ops" },
  { label: "Developer", href: "/docs/icons#group=developer" },
  { label: "Everyday", href: "/docs/icons#group=everyday" },
  { label: "Commerce", href: "/docs/icons#group=commerce" },
  { label: "Brands", href: "/docs/icons#group=brands" },
  { label: "All icons", href: "/docs/icons" },
];

const footerLinkClasses = `inline-flex min-h-11 items-center rounded-[var(--pixoui-radius-control)] lg:min-h-0 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-text-secondary)] transition-colors duration-[var(--pixoui-duration-hover-in)] hover:text-[var(--pixoui-foreground)] ${focusClasses}`;

function FooterLinkItem({ link }: { link: FooterLink }) {
  if (link.external || link.href.endsWith(".txt")) {
    return (
      <a href={link.href} className={footerLinkClasses}>
        {link.label === "GitHub" ? (
          <span className="inline-flex items-center gap-1.5">
            <IconBrandGithub size={16} aria-hidden="true" />
            {link.label}
          </span>
        ) : (
          link.label
        )}
      </a>
    );
  }
  return (
    <Link href={link.href} className={footerLinkClasses}>
      {link.label}
    </Link>
  );
}

function FooterColumn({
  heading,
  links,
}: {
  heading: string;
  links: FooterLink[];
}) {
  return (
    <nav
      aria-label={
        heading === "Site" ? "Footer pages" : `Footer ${heading.toLowerCase()}`
      }
    >
      <h2 className="mb-4 text-[length:var(--pixoui-text-body)] font-[var(--pixoui-weight-medium)] text-[var(--pixoui-foreground)]">
        {heading}
      </h2>
      <ul className="flex flex-col gap-1 sm:gap-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <FooterLinkItem link={link} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Site footer, shared by the landing page and the docs: brand column
 * with description and CTA, then link columns with generous spacing
 * over a hairline border.
 */
export function SiteFooter() {
  const iconColumns = [ICON_GROUP_LINKS.slice(0, 4), ICON_GROUP_LINKS.slice(4)];

  return (
    <footer className="border-t border-[var(--pixoui-border-subtle)]">
      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.4fr_1fr_0.8fr] lg:gap-10">
          <div className="flex flex-col items-start gap-5 sm:col-span-2 lg:col-span-1">
            <Link
              href="/"
              className={`flex min-h-11 items-center rounded-full py-1 pr-2 ${focusClasses}`}
            >
              <Logo />
            </Link>
            <p className="max-w-[38ch] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-text-secondary)]">
              A token-driven design system for AI products: 63 components and
              1,709 icons, installed as source into your app through a
              shadcn-compatible registry.
            </p>
            <Button
              asChild
              size="lg"
              variant="primary"
              className="min-h-11 px-5 lg:min-h-9"
            >
              <Link href="/docs/installation">Get started</Link>
            </Button>
          </div>

          <FooterColumn {...FOOTER_COLUMNS[0]} />

          <nav aria-label="Footer icons">
            <h2 className="mb-4 text-[length:var(--pixoui-text-body)] font-[var(--pixoui-weight-medium)] text-[var(--pixoui-foreground)]">
              Icons
            </h2>
            <div className="grid grid-cols-2 gap-x-6">
              {iconColumns.map((column) => (
                <ul
                  key={column[0].label}
                  className="flex flex-col gap-1 sm:gap-2.5"
                >
                  {column.map((link) => (
                    <li key={link.label}>
                      <FooterLinkItem link={link} />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </nav>

          <FooterColumn {...FOOTER_COLUMNS[1]} />
          <FooterColumn {...FOOTER_COLUMNS[2]} />
        </div>

        <div className="mt-16 flex flex-col gap-2 border-t border-[var(--pixoui-border-subtle)] pt-6 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]">
          <p>© 2026 PixoUI. Components install as source you own.</p>
          <p>
            Animated icons by PixilUI, MIT — keep the license notice with copied
            files. Brand logos are trademarks of their respective owners and are
            not covered by that license.
          </p>
        </div>
      </div>
    </footer>
  );
}
