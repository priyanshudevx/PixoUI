import type { Metadata } from "next";
import { IconsSection } from "../../icons-section";
import {
  CodeSnippet,
  InlineCode,
  PageHeader,
  Prose,
  Section,
} from "../_lib/page-ui";

export const metadata: Metadata = {
  title: "Icons",
  description:
    "1,709 icons: 1,490 animated MIT icons, 163 brand logos and 56 PixoUI originals, with subtle hover motion.",
};

export default function IconsPage() {
  return (
    <article className="flex flex-col gap-10">
      <PageHeader
        eyebrow="Icons"
        title="Icon library"
        description="1,709 icons in one catalog: 1,490 animated MIT icons, 163 brand logos and 56 PixoUI originals. Icons are drawn for a 24px grid with currentColor and move subtly on hover."
      />

      <Section title="Usage">
        <Prose>
          Import a named export to tree-shake to a single icon, or the generic{" "}
          <InlineCode>Icon</InlineCode> component by name for data-driven UIs.
          Icons move subtly on hover — their own, a parent button or
          link&apos;s, or any <InlineCode>data-pxi</InlineCode> ancestor&apos;s.
          The <InlineCode>still</InlineCode> prop freezes an instance, and
          prefers-reduced-motion turns the motion off globally.
        </Prose>
        <CodeSnippet
          language="tsx"
          code={`import { Icon, IconAbacus } from "@pixoui/icons";

export function Example() {
  return (
    <>
      <IconAbacus size={20} />
      <Icon name="abacus" size={20} still />
    </>
  );
}`}
        />
      </Section>

      <Section title="Install a category">
        <Prose>
          Animated icons install by category through the shadcn-compatible
          registry, so you only pull in the group you use. Replace{" "}
          <InlineCode>&lt;groupSlug&gt;</InlineCode> with a group slug from the
          catalog below — each tile&apos;s “Copy install” button gives the exact
          command for its category. The 56 PixoUI originals are imported by name
          from <InlineCode>@pixoui/icons</InlineCode> and have no category
          install.
        </Prose>
        <CodeSnippet
          language="bash"
          code="npx shadcn@latest add @pixoui/icons-<groupSlug>"
        />
      </Section>

      <IconsSection />

      <Section title="Licensing and attribution">
        <Prose>
          Animated icons by PixilUI, MIT. The 56 PixoUI originals are part of
          PixoUI. Brand logos are not covered by the MIT license: each logo is a
          trademark of its respective company, so check the brand&apos;s usage
          rules before using one.
        </Prose>
      </Section>
    </article>
  );
}
