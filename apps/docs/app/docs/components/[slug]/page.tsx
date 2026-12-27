import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoPreview } from "../../_lib/demos";
import {
  COMPONENTS,
  type ComponentSlug,
  componentBySlug,
} from "../../_lib/metadata";
import { CodeSnippet, PageHeader, Prose, Section } from "../../_lib/page-ui";

export function generateStaticParams() {
  return COMPONENTS.map((component) => ({ slug: component.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const component = componentBySlug(slug);
  if (!component) return {};
  return {
    title: component.name,
    description: component.description,
  };
}

export default async function ComponentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const component = componentBySlug(slug);
  if (!component) notFound();

  const index = COMPONENTS.findIndex((item) => item.slug === slug);
  const previous = index > 0 ? COMPONENTS[index - 1] : undefined;
  const next =
    index < COMPONENTS.length - 1 ? COMPONENTS[index + 1] : undefined;

  return (
    <article className="flex flex-col gap-10">
      <PageHeader
        eyebrow={component.category}
        title={component.name}
        description={component.description}
      />

      <Section title="Preview">
        <div className="rounded-panel bg-surface p-[var(--pixoui-card-padding)] shadow-resting">
          <DemoPreview slug={component.slug as ComponentSlug} />
        </div>
        <Prose>
          The preview is the real component. Use the header toggle for
          light/dark and the sidebar style switch for lively/quiet — both apply
          here exactly as they will in your app.
        </Prose>
      </Section>

      <Section title="Installation">
        <CodeSnippet
          code={`npx shadcn@latest add @pixoui/${component.slug}`}
          language="sh"
        />
        <Prose>
          The <code>@pixoui</code> namespace must be configured first — see{" "}
          <Link
            href="/docs/installation"
            className="text-accent-strong underline"
          >
            Installation
          </Link>
          . Foundation tokens, the <code>cn</code> helper and any sibling
          components are pulled in automatically.
        </Prose>
      </Section>

      <Section title="Usage">
        <CodeSnippet code={component.usage} language="tsx" />
      </Section>

      <Section title="Props">
        <div className="overflow-x-auto rounded-panel bg-surface shadow-resting">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-line text-[length:var(--pixoui-text-caption)] tracking-wide text-muted uppercase">
                <th
                  scope="col"
                  className="px-4 py-3 font-[var(--pixoui-weight-medium)]"
                >
                  Prop
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-[var(--pixoui-weight-medium)]"
                >
                  Type
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-[var(--pixoui-weight-medium)]"
                >
                  Default
                </th>
              </tr>
            </thead>
            <tbody>
              {component.props.map(([name, type, defaultValue]) => (
                <tr key={name} className="border-b border-line last:border-0">
                  <td className="px-4 py-2.5 font-mono text-[length:var(--pixoui-text-caption)] whitespace-nowrap">
                    {name}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[length:var(--pixoui-text-caption)] text-secondary">
                    {type}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[length:var(--pixoui-text-caption)] text-secondary whitespace-nowrap">
                    {defaultValue ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Prose>
          Main props only. Every component also accepts <code>className</code>,
          and form controls accept the native attributes of the element they
          wrap unless noted above.
        </Prose>
      </Section>

      {component.notes ? (
        <Section title="Variants & states">
          <Prose>{component.notes}</Prose>
        </Section>
      ) : null}

      <nav
        aria-label="More components"
        className="flex items-center justify-between gap-4 border-t border-line pt-6"
      >
        {previous ? (
          <Link
            href={`/docs/components/${previous.slug}`}
            className="inline-flex min-h-11 items-center rounded-row px-2 text-secondary hover:bg-fill-soft hover:text-foreground lg:min-h-0"
          >
            ← {previous.name}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/docs/components/${next.slug}`}
            className="inline-flex min-h-11 items-center rounded-row px-2 text-secondary hover:bg-fill-soft hover:text-foreground lg:min-h-0"
          >
            {next.name} →
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
