import { CodeBlock } from "@pixoui/ui";
import type { ReactNode } from "react";

/** Shared building blocks for docs pages (server-safe). */

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description: string;
}) {
  return (
    <header className="flex flex-col gap-2">
      {eyebrow ? (
        <p className="text-[length:var(--pixoui-text-caption)] font-[var(--pixoui-weight-medium)] tracking-wide text-accent-strong uppercase">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="text-[length:var(--pixoui-text-heading)] leading-[var(--pixoui-leading-heading)] font-[var(--pixoui-weight-medium)] tracking-[var(--pixoui-tracking-heading)]">
        {title}
      </h1>
      <p className="max-w-[65ch] text-secondary">{description}</p>
    </header>
  );
}

export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-[length:var(--pixoui-text-title)] leading-[var(--pixoui-leading-title)] font-[var(--pixoui-weight-medium)]">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Prose({ children }: { children: ReactNode }) {
  return <p className="max-w-[65ch] text-secondary">{children}</p>;
}

export function CodeSnippet({
  code,
  language,
  filename,
}: {
  code: string;
  language?: string;
  filename?: string;
}) {
  return <CodeBlock code={code} language={language} filename={filename} />;
}

export function InlineCode({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-fill-soft px-1 py-0.5 font-mono text-[length:var(--pixoui-text-caption)] text-foreground">
      {children}
    </code>
  );
}
