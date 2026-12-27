import type { Metadata } from "next";
import {
  CodeSnippet,
  InlineCode,
  PageHeader,
  Prose,
  Section,
} from "../_lib/page-ui";

export const metadata: Metadata = {
  title: "Foundation",
  description:
    "PixoUI foundation tokens: colour roles, type scale, radii, shadows, spacing and motion for light/dark and lively/quiet.",
};

const COLOUR_ROLES: { token: string; role: string }[] = [
  { token: "--pixoui-background", role: "Page background" },
  { token: "--pixoui-surface", role: "Cards and panels" },
  { token: "--pixoui-surface-raised", role: "Raised surfaces" },
  { token: "--pixoui-surface-muted", role: "Muted fills" },
  { token: "--pixoui-field", role: "Input fields" },
  { token: "--pixoui-surface-inverted", role: "Inverted surfaces" },
  { token: "--pixoui-foreground", role: "Primary text" },
  { token: "--pixoui-text-secondary", role: "Secondary text" },
  { token: "--pixoui-text-muted", role: "Muted text" },
  { token: "--pixoui-border", role: "Borders and dividers" },
  { token: "--pixoui-accent", role: "Accent fill" },
  { token: "--pixoui-accent-strong", role: "Accent text and icons" },
  { token: "--pixoui-accent-subtle", role: "Accent tint" },
  { token: "--pixoui-success", role: "Success" },
  { token: "--pixoui-warning", role: "Warning" },
  { token: "--pixoui-danger", role: "Danger" },
  { token: "--pixoui-info", role: "Info" },
];

function SwatchPanel({ theme }: { theme: "light" | "dark" }) {
  return (
    <div
      data-theme={theme}
      className="flex flex-col gap-3 rounded-panel bg-background p-4 text-foreground shadow-resting"
    >
      <h3 className="font-[var(--pixoui-weight-medium)] capitalize">{theme}</h3>
      <ul className="flex flex-col gap-2">
        {COLOUR_ROLES.map(({ token, role }) => (
          <li key={token} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-6 w-10 shrink-0 rounded-control border border-line"
              style={{ background: `var(${token})` }}
            />
            <span className="flex min-w-0 flex-col">
              <code className="truncate font-mono text-[length:var(--pixoui-text-caption)]">
                {token}
              </code>
              <span className="text-[length:var(--pixoui-text-caption)] text-muted">
                {role}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Nested-scope demo: the outer panel pins one theme, the card inside
 * pins the opposite. Both read the same token utilities — only the
 * data-theme attribute on each wrapper differs.
 */
function NestedScopeDemo({
  outer,
  inner,
}: {
  outer: "light" | "dark";
  inner: "light" | "dark";
}) {
  return (
    <div
      data-theme={outer}
      className="flex flex-col gap-3 rounded-panel bg-background p-4 text-foreground shadow-resting"
    >
      <p className="text-[length:var(--pixoui-text-caption)] font-[var(--pixoui-weight-medium)] tracking-wide text-muted uppercase">
        {outer} page
      </p>
      <div
        data-theme={inner}
        className="flex flex-col items-start gap-2 rounded-panel bg-surface p-4 text-foreground shadow-resting"
      >
        <h3 className="font-[var(--pixoui-weight-medium)] capitalize">
          {inner} preview
        </h3>
        <p className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-secondary">
          Surface, text and accent inside this card resolve against the {inner}{" "}
          theme, whatever the page around it is set to.
        </p>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-subtle px-2.5 py-1 text-[length:var(--pixoui-text-caption)] font-[var(--pixoui-weight-medium)] text-accent-strong">
          <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
          Accent
        </span>
      </div>
    </div>
  );
}

const TYPE_SCALE: { token: string; label: string }[] = [
  { token: "display", label: "Display · 36/40" },
  { token: "heading", label: "Heading · 24/30" },
  { token: "subheading", label: "Subheading · 20/26" },
  { token: "title", label: "Title · 16/22" },
  { token: "body", label: "Body · 14/20" },
  { token: "caption", label: "Caption · 13/18" },
];

const RADII: { token: string; label: string }[] = [
  { token: "--pixoui-radius-button", label: "Button" },
  { token: "--pixoui-radius-field", label: "Field" },
  { token: "--pixoui-radius-control", label: "Control" },
  { token: "--pixoui-radius-panel", label: "Panel" },
  { token: "--pixoui-radius-surface", label: "Surface" },
  { token: "--pixoui-radius-floating", label: "Floating" },
  { token: "--pixoui-radius-row", label: "Row" },
];

const SHADOWS: { token: string; label: string }[] = [
  { token: "--pixoui-shadow-resting", label: "Resting" },
  { token: "--pixoui-shadow-control", label: "Control" },
  { token: "--pixoui-shadow-raised", label: "Raised" },
  { token: "--pixoui-shadow-floating", label: "Floating" },
];

const SPACING: { token: string; value: string }[] = [
  { token: "--pixoui-space-1", value: "2px" },
  { token: "--pixoui-space-2", value: "4px" },
  { token: "--pixoui-space-3", value: "6px" },
  { token: "--pixoui-space-4", value: "8px" },
  { token: "--pixoui-space-5", value: "10px" },
  { token: "--pixoui-space-6", value: "12px" },
  { token: "--pixoui-space-7", value: "14px" },
  { token: "--pixoui-space-8", value: "16px" },
  { token: "--pixoui-space-10", value: "20px" },
  { token: "--pixoui-space-12", value: "24px" },
];

export default function FoundationPage() {
  return (
    <article className="flex flex-col gap-10">
      <PageHeader
        eyebrow="Foundation"
        title="Tokens & theming"
        description="One CSS-variable layer drives every component. Switch theme (light/dark), style (lively/quiet) and accent from the root element; components never hard-code colour, radius or shadow values."
      />

      <Section title="Switching">
        <CodeSnippet
          language="html"
          code={`<html data-theme="dark" data-style="quiet" data-accent="teal">`}
        />
        <Prose>
          Defaults are light, lively and blue. Accents: blue, indigo, purple,
          pink, orange, yellow, green, teal, ink — each defines an accent fill,
          a strong variant for text and icons, and a subtle tint, in both
          themes. Try the header switch on this page: the swatches below are
          pinned per theme, everything else follows.
        </Prose>
      </Section>

      <Section title="Colour roles">
        <Prose>
          Semantic roles, not raw colours: components reference{" "}
          <InlineCode>var(--pixoui-surface)</InlineCode>, never a hex value, so
          a theme flip is a variable swap. Status colours come in four forms —
          solid, subtle tint, strong (text on tint) and on-solid (text on solid)
          — contrast-checked in both themes.
        </Prose>
        <div className="grid gap-4 lg:grid-cols-2">
          <SwatchPanel theme="light" />
          <SwatchPanel theme="dark" />
        </div>
      </Section>

      <Section title="Nested theme scopes">
        <Prose>
          The attributes work on any subtree, not just the root: pin{" "}
          <InlineCode>data-theme</InlineCode> on a wrapper and everything inside
          re-resolves against that theme — a light preview inside a dark page,
          or the reverse. <InlineCode>data-style</InlineCode> and{" "}
          <InlineCode>data-accent</InlineCode> nest the same way.
        </Prose>
        <CodeSnippet
          language="html"
          code={`<div data-theme="dark">\n  <div data-theme="light">\n    Light preview on a dark page\n  </div>\n</div>`}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <NestedScopeDemo outer="dark" inner="light" />
          <NestedScopeDemo outer="light" inner="dark" />
        </div>
      </Section>

      <Section title="Type scale">
        <Prose>
          Geist Sans for UI text and Geist Mono for code, with variable weights
          (regular 390, medium 490). Sizes and line heights are tokens:{" "}
          <InlineCode>--pixoui-text-*</InlineCode> and{" "}
          <InlineCode>--pixoui-leading-*</InlineCode>.
        </Prose>
        <div className="flex flex-col gap-3 rounded-panel bg-surface p-[var(--pixoui-card-padding)] shadow-resting">
          {TYPE_SCALE.map(({ token, label }) => (
            <p
              key={token}
              style={{
                fontSize: `var(--pixoui-text-${token})`,
                lineHeight: `var(--pixoui-leading-${token})`,
              }}
            >
              {label}
            </p>
          ))}
        </div>
      </Section>

      <Section title="Radii">
        <Prose>
          Radius is part of the style personality: lively uses pill buttons and
          fields with generous panel corners; quiet tightens everything to small
          radii. Flip the header switch to quiet and watch these boxes change.
        </Prose>
        <div className="flex flex-wrap gap-3">
          {RADII.map(({ token, label }) => (
            <figure key={token} className="flex flex-col items-center gap-2">
              <span
                aria-hidden="true"
                className="h-14 w-20 bg-accent-subtle shadow-[inset_0_0_0_1px_var(--pixoui-border)]"
                style={{ borderRadius: `var(${token})` }}
              />
              <figcaption className="text-[length:var(--pixoui-text-caption)] text-muted">
                {label}
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section title="Shadows">
        <Prose>
          Four elevation steps. Lively leans on soft shadows; quiet replaces
          most of them with hairline borders, keeping floating panels readable
          over content.
        </Prose>
        <div className="flex flex-wrap gap-4">
          {SHADOWS.map(({ token, label }) => (
            <figure key={token} className="flex flex-col items-center gap-2">
              <span
                aria-hidden="true"
                className="h-14 w-20 rounded-panel bg-surface"
                style={{ boxShadow: `var(${token})` }}
              />
              <figcaption className="text-[length:var(--pixoui-text-caption)] text-muted">
                {label}
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section title="Spacing & control sizes">
        <Prose>
          A 4px-based spacing scale (<InlineCode>--pixoui-space-*</InlineCode>)
          plus control heights from xs to xl (
          <InlineCode>--pixoui-control-*</InlineCode>: 24/28/32/36/44px in
          lively, 2px tighter in quiet) so buttons, fields and chips align on
          one grid. Card padding is a token too: 20px lively, 16px quiet.
        </Prose>
        <ul className="flex flex-col gap-1.5">
          {SPACING.map(({ token, value }) => (
            <li key={token} className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-3 rounded-sm bg-accent"
                style={{ width: `var(${token})` }}
              />
              <code className="font-mono text-[length:var(--pixoui-text-caption)] text-secondary">
                {token} · {value}
              </code>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Motion">
        <Prose>
          Motion is tokenised as named easings and durations: arrive (240ms),
          leave (180ms), pop (160ms), hover in/out (120/240ms) and press (150ms
          with a 0.96 scale in lively, 0.98 in quiet). Components reference{" "}
          <InlineCode>--pixoui-ease-*</InlineCode> and{" "}
          <InlineCode>--pixoui-duration-*</InlineCode>, so the whole system
          shares one feel. Under <InlineCode>prefers-reduced-motion</InlineCode>
          , durations collapse and press scaling turns off at the token level —
          no per-component opt-in needed.
        </Prose>
      </Section>

      <Section title="Tailwind mapping">
        <Prose>
          The second foundation stylesheet maps roles to Tailwind v4 utilities (
          <InlineCode>bg-surface</InlineCode>,{" "}
          <InlineCode>text-muted</InlineCode>,{" "}
          <InlineCode>border-line</InlineCode>,{" "}
          <InlineCode>rounded-panel</InlineCode>,{" "}
          <InlineCode>shadow-resting</InlineCode>), so your own markup can sit
          on the same tokens as the components. Focus rings use{" "}
          <InlineCode>--pixoui-focus-ring</InlineCode> with a 2px width and a
          style-dependent offset.
        </Prose>
      </Section>
    </article>
  );
}
