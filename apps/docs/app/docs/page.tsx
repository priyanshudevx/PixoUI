import Link from "next/link";
import { CATEGORIES, COMPONENTS, componentsInCategory } from "./_lib/metadata";
import { InlineCode, PageHeader, Prose, Section } from "./_lib/page-ui";

export default function DocsOverviewPage() {
  return (
    <article className="flex flex-col gap-10">
      <PageHeader
        eyebrow="Getting started"
        title="PixoUI documentation"
        description="An original, token-driven design system for AI products: a 36-item core kit plus 27 AI components, on one CSS-variable foundation with light/dark themes and lively/quiet styles."
      />

      <Section title="Start here">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            {
              href: "/docs/installation",
              title: "Installation",
              text: "Configure the @pixoui registry namespace and add your first component.",
            },
            {
              href: "/docs/foundation",
              title: "Foundation",
              text: "Colour roles, type, radii, shadows, spacing and motion tokens.",
            },
            {
              href: "/docs/icons",
              title: "Icons",
              text: "1,709 icons — 1,490 animated, 163 brand logos and 56 PixoUI originals, with hover motion.",
            },
          ].map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="flex flex-col gap-1 rounded-panel bg-surface p-4 shadow-resting hover:bg-surface-soft"
            >
              <span className="font-[var(--pixoui-weight-medium)]">
                {card.title}
              </span>
              <span className="text-secondary">{card.text}</span>
            </Link>
          ))}
        </div>
        <Prose>
          Components install as source into your app through a shadcn-compatible
          registry, for example{" "}
          <InlineCode>npx shadcn@latest add @pixoui/button</InlineCode>. Every
          component page has a live preview, the install command, a usage
          snippet and the main props. Use the toggle in the header for
          light/dark and the style switch in the sidebar for lively/quiet
          previews.
        </Prose>
      </Section>

      <Section title={`All ${COMPONENTS.length} components`}>
        <div className="flex flex-col gap-6">
          {CATEGORIES.map((category) => (
            <div key={category.label} className="flex flex-col gap-2">
              <h3 className="text-[length:var(--pixoui-text-caption)] font-[var(--pixoui-weight-medium)] tracking-wide text-muted uppercase">
                {category.section} · {category.label}
              </h3>
              <ul className="grid gap-2 sm:grid-cols-2">
                {componentsInCategory(category.label).map((component) => (
                  <li key={component.slug}>
                    <Link
                      href={`/docs/components/${component.slug}`}
                      className="flex flex-col gap-0.5 rounded-panel bg-surface p-3 shadow-resting hover:bg-surface-soft"
                    >
                      <span className="font-[var(--pixoui-weight-medium)]">
                        {component.name}
                      </span>
                      <span className="text-secondary">
                        {component.description}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>
    </article>
  );
}
