import type { Metadata } from "next";
import { IconsSection } from "../../icons-section";
import { CodeSnippet, PageHeader, Prose, Section } from "../_lib/page-ui";

export const metadata: Metadata = {
  title: "Icons",
  description:
    "120 original PixoUI line icons on a 24px grid, most with subtle hover motion.",
};

export default function IconsPage() {
  return (
    <article className="flex flex-col gap-10">
      <PageHeader
        eyebrow="Icons"
        title="Icon library"
        description="120 original line icons across nine categories — arrows, actions, files, media, communication, layout, status, AI/agent and commerce/misc — drawn on a 24px grid with a 1.5 stroke and currentColor."
      />

      <Section title="Usage">
        <Prose>
          Import a named export to tree-shake to a single icon, or the generic
          Icon component by name for data-driven UIs. Most icons move subtly on
          hover — their own, a parent button&apos;s, or a{" "}
          <code>data-icon-hover</code> ancestor&apos;s. The <code>still</code>{" "}
          prop freezes an instance, and prefers-reduced-motion turns the motion
          off globally.
        </Prose>
        <CodeSnippet
          language="tsx"
          code={`import { ArrowRightIcon, Icon } from "@pixoui/icons";

export function Example() {
  return (
    <>
      <ArrowRightIcon size={16} />
      <Icon name="arrow-right" size={20} still />
    </>
  );
}`}
        />
      </Section>

      <IconsSection />
    </article>
  );
}
