"use client";

import { ArrowRightIcon, CheckIcon, SparkIcon } from "@pixoui/icons";
import {
  ActionButton,
  Button,
  ButtonGroup,
  ConfirmButton,
  CopyButton,
  Field,
  IconButton,
  Input,
  SignInButtons,
  SplitButton,
} from "@pixoui/ui";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";
type Style = "lively" | "quiet";

export default function Home() {
  const [theme, setTheme] = useState<Theme>("light");
  const [style, setStyle] = useState<Style>("lively");
  const [actionState, setActionState] = useState<
    "rest" | "pending" | "done" | "error"
  >("rest");
  const [slug, setSlug] = useState("northloop");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.style = style;
  }, [theme, style]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-10 px-6 py-16">
      <header className="flex flex-col gap-3">
        <p className="flex items-center gap-2 text-[length:var(--pixoui-text-caption)] font-[var(--pixoui-weight-medium)] tracking-wide text-[var(--pixoui-accent-strong)] uppercase">
          <SparkIcon size={16} /> PixoUI
        </p>
        <h1 className="text-[length:var(--pixoui-text-display)] leading-[var(--pixoui-leading-display)] font-[var(--pixoui-weight-medium)] tracking-[var(--pixoui-tracking-display)]">
          A design system for AI products, built on one token layer.
        </h1>
        <p className="max-w-[65ch] text-[var(--pixoui-text-secondary)]">
          Compact grayscale chrome, one saturated accent, and motion as
          identity. Switch theme and style below — every component follows from
          the same CSS variables.
        </p>
      </header>

      <section className="flex flex-wrap items-center gap-3">
        <Button
          variant={theme === "light" ? "primary" : "secondary"}
          onClick={() => setTheme("light")}
        >
          Light
        </Button>
        <Button
          variant={theme === "dark" ? "primary" : "secondary"}
          onClick={() => setTheme("dark")}
        >
          Dark
        </Button>
        <span className="mx-1 h-5 w-px bg-[var(--pixoui-border)]" />
        <Button
          variant={style === "lively" ? "primary" : "secondary"}
          onClick={() => setStyle("lively")}
        >
          Lively
        </Button>
        <Button
          variant={style === "quiet" ? "primary" : "secondary"}
          onClick={() => setStyle("quiet")}
        >
          Quiet
        </Button>
      </section>

      <section className="flex flex-col gap-4 rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)] p-[var(--pixoui-card-padding)] shadow-[var(--pixoui-shadow-resting)]">
        <h2 className="text-[length:var(--pixoui-text-title)] leading-[var(--pixoui-leading-title)] font-[var(--pixoui-weight-medium)]">
          Button
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>
            Continue <ArrowRightIcon />
          </Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="subtle">Subtle</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Delete</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="xs">Extra small</Button>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
          <Button size="xl">Extra large</Button>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)] p-[var(--pixoui-card-padding)] shadow-[var(--pixoui-shadow-resting)]">
        <h2 className="text-[length:var(--pixoui-text-title)] leading-[var(--pixoui-leading-title)] font-[var(--pixoui-weight-medium)]">
          Input and field
        </h2>
        <Field
          label="Project name"
          hint="Required"
          description="Shown in the workspace switcher."
          htmlFor="project-name"
        >
          <Input id="project-name" placeholder="Northloop" />
        </Field>
        <Field
          label="Email"
          error="That address looks incomplete."
          htmlFor="email"
        >
          <Input
            id="email"
            type="email"
            defaultValue="priyanshu@"
            aria-invalid
          />
        </Field>
        <p className="flex items-center gap-2 text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
          <CheckIcon size={16} /> Tokens resolve in both themes and both styles
          from one stylesheet.
        </p>
      </section>

      <section className="flex flex-col gap-4 rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)] p-[var(--pixoui-card-padding)] shadow-[var(--pixoui-shadow-resting)]">
        <h2 className="text-[length:var(--pixoui-text-title)] leading-[var(--pixoui-leading-title)] font-[var(--pixoui-weight-medium)]">
          Button family
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button loading loadingLabel="Saving">
            Save
          </Button>
          <Button done>Saved</Button>
          <IconButton aria-label="Add" variant="primary">
            <SparkIcon />
          </IconButton>
          <ButtonGroup aria-label="View mode">
            <Button variant="secondary">Day</Button>
            <Button variant="secondary">Week</Button>
            <Button variant="secondary">Month</Button>
          </ButtonGroup>
          <SplitButton>Publish</SplitButton>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <ActionButton
            state={actionState}
            onClick={() => {
              setActionState("pending");
              setTimeout(() => setActionState("done"), 900);
            }}
          >
            Run agent
          </ActionButton>
          <CopyButton value="npx shadcn@latest add @pixoui/button">
            Copy install command
          </CopyButton>
          <ConfirmButton>Delete project</ConfirmButton>
          <ConfirmButton mode="hold">Hold to delete</ConfirmButton>
        </div>
        <div className="max-w-sm">
          <SignInButtons />
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)] p-[var(--pixoui-card-padding)] shadow-[var(--pixoui-shadow-resting)]">
        <h2 className="text-[length:var(--pixoui-text-title)] leading-[var(--pixoui-leading-title)] font-[var(--pixoui-weight-medium)]">
          Input states
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Input
            size="sm"
            placeholder="Small"
            aria-label="Small input"
            className="w-40"
          />
          <Input
            size="md"
            placeholder="Medium"
            aria-label="Medium input"
            className="w-40"
          />
          <Input
            size="lg"
            placeholder="Large"
            aria-label="Large input"
            className="w-40"
          />
          <Input
            size="xl"
            placeholder="Extra large"
            aria-label="Extra large input"
            className="w-40"
          />
        </div>
        <Field
          label="Budget"
          description="Per month, before tax."
          htmlFor="budget"
        >
          <Input
            id="budget"
            prefix="₹"
            suffix="INR"
            inputMode="numeric"
            defaultValue="5000"
          />
        </Field>
        <Field label="Username" description="Available." htmlFor="username">
          <Input id="username" defaultValue="priyanshu" valid />
        </Field>
        <Field
          label="Slug"
          count={{ value: slug.length, max: 24 }}
          description="Lowercase letters and dashes."
          htmlFor="slug"
        >
          <Input
            id="slug"
            value={slug}
            maxLength={28}
            onChange={(event) => setSlug(event.target.value)}
          />
        </Field>
      </section>
    </main>
  );
}
