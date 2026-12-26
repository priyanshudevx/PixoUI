import type { Metadata } from "next";
import Link from "next/link";
import {
  CodeSnippet,
  InlineCode,
  PageHeader,
  Prose,
  Section,
} from "../_lib/page-ui";

export const metadata: Metadata = {
  title: "Installation",
  description:
    "Configure the @pixoui registry namespace, install the foundation tokens, then add components.",
};

export default function InstallationPage() {
  return (
    <article className="flex flex-col gap-10">
      <PageHeader
        eyebrow="Getting started"
        title="Installation"
        description="PixoUI components install as source into your app through a shadcn-compatible registry. You own the code; the foundation token layer keeps every component in sync."
      />

      <Section title="1. Prerequisites">
        <Prose>
          A React 19 app with Tailwind CSS v4 and a shadcn{" "}
          <InlineCode>components.json</InlineCode> (run{" "}
          <InlineCode>npx shadcn@latest init</InlineCode> first if you do not
          have one). The verified setup is Next.js 16 with the App Router; other
          React 19 + Tailwind v4 setups use the same registry flow.
        </Prose>
      </Section>

      <Section title="2. Configure the @pixoui namespace">
        <Prose>
          Add the registry to <InlineCode>components.json</InlineCode>. The host
          below is a placeholder until the docs site is deployed — replace{" "}
          <InlineCode>&lt;docs-host&gt;</InlineCode> with the origin serving
          this site, which also serves the registry JSON at{" "}
          <InlineCode>/r/&lt;name&gt;.json</InlineCode>.
        </Prose>
        <CodeSnippet
          filename="components.json"
          language="json"
          code={`{
  "registries": {
    "@pixoui": "https://<docs-host>/r/{name}.json"
  }
}`}
        />
        <Prose>
          The namespace matters: component dependencies reference each other as{" "}
          <InlineCode>@pixoui/&lt;name&gt;</InlineCode>, so installing by raw
          URL without the namespace configured will not resolve them.
        </Prose>
      </Section>

      <Section title="3. Install the foundation first">
        <CodeSnippet
          language="sh"
          code="npx shadcn@latest add @pixoui/foundation"
        />
        <Prose>
          This installs two stylesheets: the token layer (colour roles, radii,
          type, shadows and motion for light/dark and lively/quiet) and the
          Tailwind v4 theme mapping that turns tokens into the utilities
          components use. Import both in your global CSS, after Tailwind,
          adjusting the relative path to where your global CSS lives:
        </Prose>
        <CodeSnippet
          filename="globals.css"
          language="css"
          code={`@import "tailwindcss";
@import "../styles/pixoui-foundation.css";
@import "../styles/pixoui-tailwind.css";`}
        />
        <Prose>
          Without the Tailwind mapping, token utilities such as{" "}
          <InlineCode>text-muted</InlineCode> and{" "}
          <InlineCode>shadow-control</InlineCode> generate nothing. See{" "}
          <Link
            href="/docs/foundation"
            className="text-accent-strong underline"
          >
            Foundation
          </Link>{" "}
          for the token model and theme attributes.
        </Prose>
      </Section>

      <Section title="4. Add a component">
        <CodeSnippet
          language="sh"
          code={`npx shadcn@latest add @pixoui/button
npx shadcn@latest add @pixoui/chat-composer`}
        />
        <Prose>
          Dependencies are pulled in automatically: the foundation, the{" "}
          <InlineCode>cn</InlineCode> helper, sibling components and npm
          packages. Installed files mirror the source layout under{" "}
          <InlineCode>components/pixoui/</InlineCode>, so imports look like:
        </Prose>
        <CodeSnippet
          language="tsx"
          code={`import { Button } from "@/components/pixoui/button";
import { ChatComposer } from "@/components/pixoui/chat-composer";`}
        />
        <Prose>
          Every component page in these docs lists its own install command and a
          usage snippet in this form.
        </Prose>
      </Section>

      <Section title="5. Switch theme and style">
        <Prose>
          Theming is three attributes on the root element; every component
          follows from the same variables:
        </Prose>
        <CodeSnippet
          language="html"
          code={`<html data-theme="dark" data-style="quiet" data-accent="teal">`}
        />
        <Prose>
          <InlineCode>data-theme</InlineCode> is <InlineCode>light</InlineCode>{" "}
          (default) or <InlineCode>dark</InlineCode>.{" "}
          <InlineCode>data-style</InlineCode> is <InlineCode>lively</InlineCode>{" "}
          (default: pill shapes, soft shadows) or <InlineCode>quiet</InlineCode>{" "}
          (hairlines, flat, smaller radii). <InlineCode>data-accent</InlineCode>{" "}
          accepts blue (default), indigo, purple, pink, orange, yellow, green,
          teal and ink.
        </Prose>
      </Section>

      <Section title="Verified clean-app install">
        <Prose>
          This flow was verified end to end on 2026-12-26 against shadcn CLI
          4.24.1 with the registry served locally: in a fresh Next.js 16.5 /
          React 19 / Tailwind v4 app,{" "}
          <InlineCode>
            npx shadcn@latest add @pixoui/foundation @pixoui/button
            @pixoui/chat-composer
          </InlineCode>{" "}
          followed by <InlineCode>@pixoui/approval-card</InlineCode> installed
          the foundation stylesheets, utils, the components and their transitive
          siblings byte-identical to source, plus the npm dependencies. A page
          using Button and ChatComposer with the foundation CSS imported passed
          the production build (compile and TypeScript), and the generated CSS
          contained the foundation variables and theme utilities.
        </Prose>
      </Section>
    </article>
  );
}
