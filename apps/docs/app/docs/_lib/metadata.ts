/**
 * Per-component docs metadata: the single source for the /docs sidebar,
 * component pages and the generated llms.txt (scripts/generate-llms.mjs
 * parses slug/name/category/description out of this file, so keep those
 * four fields as plain double-quoted strings on their own lines).
 *
 * Prop rows are [name, type, default?] and were written from the source
 * types in packages/ui/src — main props only; every component also
 * accepts className, and form controls accept the native attributes of
 * the element they wrap unless noted.
 */

export type PropRow = readonly [
  name: string,
  type: string,
  defaultValue?: string,
];

export interface ComponentMeta {
  slug: string;
  name: string;
  category: string;
  description: string;
  usage: string;
  props: readonly PropRow[];
  notes?: string;
}

export interface DocsCategory {
  section: "Core kit" | "AI components";
  label: string;
}

export const CATEGORIES: readonly DocsCategory[] = [
  { section: "Core kit", label: "Buttons" },
  { section: "Core kit", label: "Text fields" },
  { section: "Core kit", label: "Selects & toggles" },
  { section: "Core kit", label: "Alerts" },
  { section: "Core kit", label: "Status & progress" },
  { section: "Core kit", label: "Data display" },
  { section: "Core kit", label: "Overlays & data" },
  { section: "AI components", label: "Chat" },
  { section: "AI components", label: "Thinking & streaming" },
  { section: "AI components", label: "Tool calls & code" },
  { section: "AI components", label: "Agent runs" },
  { section: "AI components", label: "Human in the loop" },
  { section: "AI components", label: "Models & context" },
];

export const COMPONENTS = [
  {
    slug: "button",
    name: "Button",
    category: "Buttons",
    description:
      "Seven styles and five sizes, with icons, a count, a shortcut, loading and done.",
    usage: `import { Button } from "@/components/pixoui/button";

export function Example() {
  return (
    <Button variant="primary" onClick={() => save()}>
      Save changes
    </Button>
  );
}`,
    props: [
      [
        "variant",
        '"primary" | "secondary" | "subtle" | "ghost" | "destructive"',
        '"primary"',
      ],
      ["size", '"xs" | "sm" | "md" | "lg" | "xl"', '"md"'],
      ["loading", "boolean", "false"],
      ["loadingLabel", "ReactNode"],
      ["done", "boolean", "false"],
      ["badge", "ReactNode"],
      ["shortcut", "string[]"],
      ["icon / iconEnd", "ReactNode"],
      ["block", "boolean", "false"],
      ["asChild", "boolean", "false"],
      ["reserveWidth", "boolean", "false"],
    ],
    notes:
      "Primary is one per surface; secondary (white with a border) is the default. Heights: xs 24, sm 28, md 32, lg 36, xl 44 — quiet is 2px less at each size. It dips slightly when pressed and brightens on hover. Loading shows a spinner, sets aria-busy and ignores clicks while keeping focus; done swaps the leading slot for a green check (the label colour on primary and danger). Old variant names still render: ghost/tertiary as secondary-2, subtle as soft, destructive as danger.",
  },
  {
    slug: "icon-button",
    name: "Icon button",
    category: "Buttons",
    description: "A square icon-only button that requires an accessible label.",
    usage: `import { IconButton } from "@/components/pixoui/icon-button";

export function Example() {
  return (
    <IconButton aria-label="Add item" variant="primary">
      {/* any icon component */}
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </IconButton>
  );
}`,
    props: [
      ["aria-label", "string (required)"],
      [
        "variant",
        '"primary" | "secondary" | "subtle" | "ghost" | "destructive"',
        '"ghost"',
      ],
      ["size", '"xs" | "sm" | "md" | "lg" | "xl"', '"md"'],
      ["loading", "boolean", "false"],
      ["asChild", "boolean", "false"],
    ],
    notes:
      "aria-label is required by the type, so an icon button can never ship unnamed. Size matches the Button scale, so icon and text buttons line up in a row.",
  },
  {
    slug: "button-group",
    name: "Button group",
    category: "Buttons",
    description:
      "Joined buttons that share corners and dividers as one control.",
    usage: `import { Button } from "@/components/pixoui/button";
import { ButtonGroup } from "@/components/pixoui/button-group";

export function Example() {
  return (
    <ButtonGroup aria-label="View mode">
      <Button variant="secondary">Day</Button>
      <Button variant="secondary">Week</Button>
      <Button variant="secondary">Month</Button>
    </ButtonGroup>
  );
}`,
    props: [
      ["orientation", '"horizontal" | "vertical"', '"horizontal"'],
      ["attached", "boolean", "true"],
      ["aria-label", "string"],
    ],
    notes:
      "Attached groups square off the inner corners and draw a divider between segments; set attached={false} for a plain spaced row. It is a grouping container only — selection state belongs to the buttons inside (or use Segmented control for a single-select).",
  },
  {
    slug: "split-button",
    name: "Split button",
    category: "Buttons",
    description: "A main action with a dropdown segment for secondary actions.",
    usage: `import { SplitButton } from "@/components/pixoui/split-button";

export function Example() {
  return (
    <SplitButton
      onClick={() => publish()}
      menuItems={[
        { label: "Publish now", shortcut: "Cmd+P" },
        { label: "Schedule…", shortcut: "Cmd+S" },
        { label: "Save draft", disabled: true },
      ]}
    >
      Publish
    </SplitButton>
  );
}`,
    props: [
      ["children", "ReactNode (required)"],
      ["onClick", "MouseEventHandler"],
      ["menuItems", "SplitButtonMenuItem[]"],
      ["menu", "ReactNode"],
      ["menuAlign", '"start" | "center" | "end"', '"end"'],
      ["menuLabel", "string", '"More actions"'],
      [
        "variant",
        '"primary" | "secondary" | "subtle" | "ghost" | "destructive"',
        '"primary"',
      ],
      ["size", '"xs" | "sm" | "md" | "lg" | "xl"', '"md"'],
    ],
    notes:
      "menuItems renders a real dropdown menu (label, onSelect, disabled, destructive, shortcut, icon per item). Pass menu instead for a fully custom panel, or onMenuClick to handle the segment yourself. Button props such as loading and disabled apply to the whole control.",
  },
  {
    slug: "action-button",
    name: "Action button",
    category: "Buttons",
    description:
      "A button that walks through rest, pending, done and error for async actions.",
    usage: `import { ActionButton } from "@/components/pixoui/action-button";
import { useState } from "react";

export function Example() {
  const [state, setState] = useState<"rest" | "pending" | "done">("rest");
  return (
    <ActionButton
      state={state}
      onClick={() => {
        setState("pending");
        run().then(() => setState("done"));
      }}
    >
      Run agent
    </ActionButton>
  );
}`,
    props: [
      ["state", '"rest" | "pending" | "done" | "error"', '"rest"'],
      ["children", "ReactNode (required)"],
      ["labels", "Partial<Record<ActionButtonState, ReactNode>>"],
    ],
    notes:
      'The consumer owns the state. Default per-state labels are "Working…", "Done" and "Try again"; override any of them with labels. All other Button props pass through.',
  },
  {
    slug: "copy-button",
    name: "Copy button",
    category: "Buttons",
    description:
      "Copies a value to the clipboard and confirms with a copied state.",
    usage: `import { CopyButton } from "@/components/pixoui/copy-button";

export function Example() {
  return (
    <CopyButton value="npx shadcn@latest add @pixoui/button">
      Copy install command
    </CopyButton>
  );
}`,
    props: [
      ["value", "string (required)"],
      ["children", "ReactNode", '"Copy"'],
      ["copiedLabel", "ReactNode", '"Copied"'],
      ["copiedTimeout", "number (ms)", "2000"],
      ["iconOnly", "boolean", "false"],
      ["onCopy", "(value: string) => void"],
      ["onCopyError", "(error: unknown) => void"],
      ["variant", "Button variant", '"secondary"'],
    ],
    notes:
      "Uses navigator.clipboard when available and reports failures through onCopyError instead of throwing. iconOnly renders a compact icon button; keep an aria-label on it in that form.",
  },
  {
    slug: "confirm-button",
    name: "Confirm button",
    category: "Buttons",
    description:
      "A destructive action guarded by a two-step or hold-to-confirm gesture.",
    usage: `import { ConfirmButton } from "@/components/pixoui/confirm-button";

export function Example() {
  return (
    <ConfirmButton onConfirm={() => deleteProject()}>
      Delete project
    </ConfirmButton>
  );
}`,
    props: [
      ["children", "ReactNode (required)"],
      ["onConfirm", "() => void"],
      ["mode", '"two-step" | "hold"', '"two-step"'],
      ["confirmLabel", "ReactNode"],
      ["holdDuration", "number (ms)", "1200"],
      ["resetTimeout", "number (ms)", "3000"],
      ["variant", "Button variant", '"destructive"'],
    ],
    notes:
      "Two-step arms on the first click and confirms on the second, resetting after resetTimeout or on blur. Hold mode requires a sustained press for holdDuration. onConfirm only fires once the gesture completes.",
  },
  {
    slug: "sign-in-buttons",
    name: "Sign-in buttons",
    category: "Buttons",
    description: "A stack of provider sign-in buttons with generic glyphs.",
    usage: `import { SignInButtons } from "@/components/pixoui/sign-in-buttons";

export function Example() {
  return <SignInButtons onProvider={(id) => signIn(id)} />;
}`,
    props: [
      ["providers", "SignInProvider[]", "google, apple, github, email"],
      ["onProvider", "(providerId: string) => void"],
      ["loadingProvider", "string | null", "null"],
      ["size", "Button size", '"lg"'],
      ["disabled", "boolean"],
    ],
    notes:
      'Each provider is { id, label? }; the label defaults to "Continue with <Id>" ("Continue with email" for email). Glyphs are generic — an initial in a ring, an envelope for email — so no brand logos ship with the component. SignInButton is exported for a single provider.',
  },
  {
    slug: "input",
    name: "Input",
    category: "Text fields",
    description:
      "A text field with sizes, prefix/suffix slots and valid/invalid states; ships with Field.",
    usage: `import { Field } from "@/components/pixoui/field";
import { Input } from "@/components/pixoui/input";

export function Example() {
  return (
    <Field label="Project name" description="Shown in the workspace switcher." htmlFor="name">
      <Input id="name" placeholder="Northloop" />
    </Field>
  );
}`,
    props: [
      ["size", '"sm" | "md" | "lg" | "xl"', '"md"'],
      ["valid", "boolean", "false"],
      ["invalid", "boolean"],
      ["prefix / suffix", "ReactNode"],
      ["status", "ReactNode"],
      ["inputClassName", "string"],
    ],
    notes:
      "Native input attributes pass through (the HTML size attribute is replaced by the size scale). invalid also follows aria-invalid. The Field wrapper adds label, hint, description, error and a character count ({ value, max }), wires aria-describedby, and can reserve message space so the layout does not jump.",
  },
  {
    slug: "textarea",
    name: "Textarea",
    category: "Text fields",
    description:
      "A multi-line text field with valid/invalid states and resize control.",
    usage: `import { Textarea } from "@/components/pixoui/textarea";

export function Example() {
  return <Textarea placeholder="Write a short brief…" aria-label="Brief" rows={3} />;
}`,
    props: [
      ["valid", "boolean", "false"],
      ["invalid", "boolean"],
      ["resize", '"none" | "vertical" | "both"', '"vertical"'],
      ["rows", "number", "4"],
    ],
    notes:
      "Native textarea attributes pass through. Pair with Field for a label, description, error and character count, the same as Input.",
  },
  {
    slug: "search-field",
    name: "Search field",
    category: "Text fields",
    description: "A search input with a leading glyph and a clear button.",
    usage: `import { SearchField } from "@/components/pixoui/search-field";

export function Example() {
  return <SearchField placeholder="Search projects" aria-label="Search projects" />;
}`,
    props: [
      ["onClear", "() => void"],
      ["clearLabel", "string", '"Clear search"'],
      ["placeholder", "string", '"Search"'],
      ["size", '"sm" | "md" | "lg" | "xl"', '"md"'],
    ],
    notes:
      "Built on Input, so sizes and native attributes carry over; type, prefix, suffix and status are fixed by the component. The clear button appears once there is text and calls onClear after clearing.",
  },
  {
    slug: "secret-field",
    name: "Secret field",
    category: "Text fields",
    description: "A password or API-key field with a show/hide toggle.",
    usage: `import { SecretField } from "@/components/pixoui/secret-field";

export function Example() {
  return <SecretField placeholder="API key" aria-label="API key" />;
}`,
    props: [
      ["showLabel", "string", '"Show password"'],
      ["hideLabel", "string", '"Hide password"'],
      ["defaultVisible", "boolean", "false"],
      ["onVisibilityChange", "(visible: boolean) => void"],
      ["autoComplete", "string", '"current-password"'],
    ],
    notes:
      'Built on Input with the type managed internally. Set autoComplete="new-password" for sign-up forms, or "off" for API keys.',
  },
  {
    slug: "inline-edit",
    name: "Inline edit",
    category: "Text fields",
    description: "Click-to-edit text in place; Enter saves, Escape cancels.",
    usage: `import { InlineEdit } from "@/components/pixoui/inline-edit";
import { useState } from "react";

export function Example() {
  const [name, setName] = useState("Northloop");
  return <InlineEdit value={name} onCommit={setName} editLabel="Edit project name" />;
}`,
    props: [
      ["value", "string (required)"],
      ["onCommit", "(value: string) => void (required)"],
      ["onCancel", "() => void"],
      ["commitOnBlur", "boolean", "true"],
      ["placeholder", "string", '"Add text"'],
      ["disabled", "boolean", "false"],
      ["editLabel", "string"],
    ],
    notes:
      "Controlled: the host owns the value and receives commits. Escape cancels without committing; blur commits unless commitOnBlur is off.",
  },
  {
    slug: "checkbox",
    name: "Checkbox",
    category: "Selects & toggles",
    description:
      "A checkbox with checked, indeterminate and disabled states, plus a labelled row form.",
    usage: `import { CheckboxRow } from "@/components/pixoui/checkbox";

export function Example() {
  return (
    <CheckboxRow
      label="Email updates"
      description="Weekly digest only."
      defaultChecked
    />
  );
}`,
    props: [
      ["checked", 'boolean | "indeterminate" | "mixed"'],
      ["defaultChecked", 'boolean | "indeterminate" | "mixed"'],
      ["onCheckedChange", '(checked: boolean | "indeterminate") => void'],
      ["size", '"md" | "lg"', '"md"'],
      ["disabled", "boolean"],
    ],
    notes:
      "Checkbox is the bare control (Radix-based, so form attributes pass through). CheckboxRow adds label and description and makes the whole row clickable. Use the indeterminate state for a select-all parent.",
  },
  {
    slug: "radio-group",
    name: "Radio group",
    category: "Selects & toggles",
    description:
      "A single choice from a list, with optional descriptions per option.",
    usage: `import { RadioGroup } from "@/components/pixoui/radio-group";

export function Example() {
  return (
    <RadioGroup
      aria-label="Plan"
      defaultValue="pro"
      options={[
        { value: "free", label: "Free", description: "For trying things out." },
        { value: "pro", label: "Pro", description: "For everyday work." },
        { value: "team", label: "Team", disabled: true },
      ]}
    />
  );
}`,
    props: [
      ["options", "RadioOption[]"],
      ["value / defaultValue", "string"],
      ["onValueChange", "(value: string) => void"],
      ["size", '"md" | "lg"', '"md"'],
      ["orientation", '"vertical" | "horizontal"', '"vertical"'],
      ["disabled", "boolean"],
    ],
    notes:
      "Pass options for the data-driven form, or compose RadioGroupItem children for custom rows. Arrow keys move within the group, per the radio pattern.",
  },
  {
    slug: "switch",
    name: "Switch",
    category: "Selects & toggles",
    description: "An immediate on/off setting, with a labelled row form.",
    usage: `import { SwitchRow } from "@/components/pixoui/switch";

export function Example() {
  return <SwitchRow label="Notifications" description="Push and email." defaultChecked />;
}`,
    props: [
      ["checked / defaultChecked", "boolean"],
      ["onCheckedChange", "(checked: boolean) => void"],
      ["size", '"md" | "lg"', '"md"'],
      ["disabled", "boolean"],
    ],
    notes:
      "Switch is the bare control; SwitchRow adds label and description, with trailing to push the switch to the row end. Reserve switches for settings that apply immediately — use a checkbox when the change waits for a submit.",
  },
  {
    slug: "segmented-control",
    name: "Segmented control",
    category: "Selects & toggles",
    description:
      "A single-select segmented control with counts and arrow-key navigation.",
    usage: `import { SegmentedControl } from "@/components/pixoui/segmented-control";

export function Example() {
  return (
    <SegmentedControl
      aria-label="View"
      defaultValue="list"
      options={[
        { value: "list", label: "List", count: 12 },
        { value: "board", label: "Board", count: 4 },
        { value: "calendar", label: "Calendar" },
      ]}
    />
  );
}`,
    props: [
      ["options", "SegmentedOption[] (required)"],
      ["value / defaultValue", "string"],
      ["onValueChange", "(value: string) => void"],
      ["size", '"sm" | "md" | "lg"', '"md"'],
      ["block", "boolean", "false"],
      ["disabled", "boolean", "false"],
    ],
    notes:
      "Each option is { value, label, count?, disabled?, icon? }. It behaves as a radio group for keyboards: one tab stop, arrow keys move the selection.",
  },
  {
    slug: "chip-group",
    name: "Chip group",
    category: "Selects & toggles",
    description: "Multi-select toggle chips for filters and topics.",
    usage: `import { ChipGroup } from "@/components/pixoui/chip-group";

export function Example() {
  return (
    <ChipGroup
      aria-label="Topics"
      defaultValue={["design"]}
      options={[
        { value: "design", label: "Design" },
        { value: "code", label: "Code" },
        { value: "ai", label: "AI" },
      ]}
    />
  );
}`,
    props: [
      ["options", "ChipGroupOption[] (required)"],
      ["value / defaultValue", "string[]", "[]"],
      ["onValueChange", "(value: string[]) => void"],
      ["size", '"sm" | "md"', '"md"'],
      ["disabled", "boolean", "false"],
    ],
    notes:
      "Each option is { value, label, disabled?, icon? }. Chips toggle independently and report the full selected set on every change. Selected chips use an accent tint with an accent hairline, matching Chip.",
  },
  {
    slug: "toast",
    name: "Toast",
    category: "Alerts",
    description:
      "Stacked transient notifications with variants and an optional action.",
    usage: `import { ToastProvider, useToast } from "@/components/pixoui/toast";

// Wrap the app once:
export function App({ children }) {
  return <ToastProvider>{children}</ToastProvider>;
}

export function Example() {
  const { success } = useToast();
  return (
    <button onClick={() => success("Project saved", { description: "All changes synced." })}>
      Save
    </button>
  );
}`,
    props: [
      [
        "position (provider)",
        '"bottom-right" | "bottom-left" | "top-right" | "top-left" | "bottom-center" | "top-center"',
        '"bottom-right"',
      ],
      ["duration (provider)", "number (ms)", "5000"],
      ["limit (provider)", "number", "4"],
      ["title (toast options)", "ReactNode (required)"],
      ["description", "ReactNode"],
      [
        "variant",
        '"neutral" | "success" | "danger" | "warning" | "info"',
        '"neutral"',
      ],
      ["action", "{ label: ReactNode; onClick: () => void }"],
    ],
    notes:
      "useToast returns toast(options), success(title, options), danger(title, options) and dismiss(id); each call returns the toast id. Toasts beyond the limit queue behind the visible stack.",
  },
  {
    slug: "alert",
    name: "Alert",
    category: "Alerts",
    description: "An inline message with variant, optional action and dismiss.",
    usage: `import { Alert } from "@/components/pixoui/alert";

export function Example() {
  return (
    <Alert
      variant="success"
      title="Saved"
      description="Your changes are live."
      dismissible
    />
  );
}`,
    props: [
      [
        "variant",
        '"neutral" | "info" | "success" | "warning" | "danger"',
        '"neutral"',
      ],
      ["title", "ReactNode"],
      ["description", "ReactNode"],
      ["icon", "ReactNode (null hides it)"],
      ["action", "ReactNode"],
      ["dismissible", "boolean", "false"],
      ["onDismiss", "() => void"],
    ],
    notes:
      "Children render under the description for richer content. Dismissing hides the alert locally and notifies through onDismiss; remount it to show it again.",
  },
  {
    slug: "banner",
    name: "Banner",
    category: "Alerts",
    description: "A tinted announcement frame for page-level messages.",
    usage: `import { Banner } from "@/components/pixoui/banner";

export function Example() {
  return (
    <Banner variant="accent" dismissible>
      A new version is available.
    </Banner>
  );
}`,
    props: [
      [
        "variant",
        '"neutral" | "accent" | "info" | "success" | "warning" | "danger"',
        '"neutral"',
      ],
      ["icon", "ReactNode (null hides the default tone glyph)"],
      ["action", "ReactNode"],
      ["dismissible", "boolean", "false"],
      ["onDismiss", "() => void"],
      ["children", "ReactNode (required)"],
    ],
    notes:
      "Alert-frame style: a subtle tinted background with a hairline border and tone icon, not a solid strip. Keep banners for one message at a time; use Alert for in-flow messages.",
  },
  {
    slug: "badge",
    name: "Badge",
    category: "Status & progress",
    description: "A small status label with tones, dot, icon and count forms.",
    usage: `import { Badge } from "@/components/pixoui/badge";

export function Example() {
  return (
    <Badge tone="success" dot>
      Active
    </Badge>
  );
}`,
    props: [
      [
        "tone",
        '"neutral" | "success" | "danger" | "warning" | "info" | "accent"',
        '"neutral"',
      ],
      ["variant", '"soft" | "solid" | "outline" | "plain"', '"soft"'],
      ["size", '"sm" | "md"', '"sm"'],
      ["dot", "boolean", "false"],
      ["icon", "ReactNode"],
      ["children", "ReactNode (required)"],
    ],
    notes:
      'Sizes sit on the control scale (sm 28px, md 36px). BadgeCount renders a numeric count (capped at max, default 99, shown as "99+"), or a plain dot with the count announced to screen readers.',
  },
  {
    slug: "chip",
    name: "Chip",
    category: "Status & progress",
    description: "A removable, selectable tag for filters and token inputs.",
    usage: `import { Chip } from "@/components/pixoui/chip";

export function Example() {
  return (
    <Chip selected onRemove={() => removeFilter("design")}>
      Design
    </Chip>
  );
}`,
    props: [
      ["selected", "boolean", "false"],
      ["onRemove", "() => void"],
      ["removeLabel", "string", '"Remove"'],
      ["onClick", "() => void"],
      ["icon", "ReactNode"],
      ["size", '"sm" | "md"', '"md"'],
      ["disabled", "boolean", "false"],
      ["children", "ReactNode (required)"],
    ],
    notes:
      "With onClick the chip is a toggle button; with onRemove it grows a remove button. For a managed multi-select set, use Chip group instead.",
  },
  {
    slug: "status-dot",
    name: "Status dot",
    category: "Status & progress",
    description:
      "A presence or status indicator with an optional pulse and label.",
    usage: `import { StatusDot } from "@/components/pixoui/status-dot";

export function Example() {
  return <StatusDot tone="success" pulse label="Live" showLabel />;
}`,
    props: [
      [
        "tone",
        '"neutral" | "success" | "danger" | "warning" | "info" | "accent" | "idle" | "working" | "waiting" | "done" | "error"',
        '"neutral"',
      ],
      ["size", '"sm" | "md" | "lg"', '"md"'],
      ["pulse", "boolean", "false"],
      ["label", "string"],
      ["showLabel", "boolean", "false"],
    ],
    notes:
      "Sizes are 12/16/20px. The idle/working/waiting/done/error tones carry agent-state hues on the status tokens. The label is announced to screen readers even when showLabel is off, so a dot never carries meaning by colour alone. Pulse stops under prefers-reduced-motion.",
  },
  {
    slug: "meter",
    name: "Meter",
    category: "Status & progress",
    description:
      "A value bar with warning/danger thresholds and an accessible reading.",
    usage: `import { Meter } from "@/components/pixoui/meter";

export function Example() {
  return <Meter label="Storage" value={72} valueText="72%" />;
}`,
    props: [
      ["value", "number (required)"],
      ["min / max", "number", "0 / 100"],
      ["label", "ReactNode"],
      ["valueText", "ReactNode"],
      ["showValue", "boolean", "true"],
      ["tone", '"neutral" | "success" | "warning" | "danger" | "accent"'],
      ["warningAt / dangerAt", "number (0–1)", "0.75 / 0.9"],
      ["size", '"sm" | "md"', '"md"'],
    ],
    notes:
      "Without an explicit tone, the bar turns warning then danger as the value crosses the thresholds. It exposes a meter role with the current value for assistive tech.",
  },
  {
    slug: "avatar",
    name: "Avatar",
    category: "Data display",
    description:
      "A person or agent image with initials fallback, status dot and group form.",
    usage: `import { Avatar, AvatarGroup } from "@/components/pixoui/avatar";

export function Example() {
  return (
    <AvatarGroup max={3} aria-label="Project members">
      <Avatar name="Asha Rao" status="success" />
      <Avatar name="Kabir Singh" />
      <Avatar name="Meera Nair" />
      <Avatar name="Dev Patel" />
    </AvatarGroup>
  );
}`,
    props: [
      ["name", "string (required)"],
      ["src", "string"],
      ["size", '"xs" | "sm" | "md" | "lg" | "xl"', '"md"'],
      ["status", "StatusTone"],
      ["statusLabel", "string"],
    ],
    notes:
      "Initials come from the first two words of name and show while the image loads or if it fails. AvatarGroup overlaps its children and collapses the overflow into a +N disc (max defaults to 4).",
  },
  {
    slug: "list-row",
    name: "List row",
    category: "Data display",
    description:
      "A leading/title/description/trailing row, interactive or static.",
    usage: `import { Avatar } from "@/components/pixoui/avatar";
import { Badge } from "@/components/pixoui/badge";
import { ListRow } from "@/components/pixoui/list-row";

export function Example() {
  return (
    <ListRow
      leading={<Avatar name="Asha Rao" size="sm" />}
      title="Asha Rao"
      description="asha@example.com"
      trailing={<Badge tone="success" dot>Active</Badge>}
      onClick={() => openMember("asha")}
    />
  );
}`,
    props: [
      ["title", "ReactNode (required)"],
      ["description", "ReactNode"],
      ["leading / trailing", "ReactNode"],
      ["href", "string"],
      ["onClick", "MouseEventHandler"],
      ["selected", "boolean", "false"],
      ["disabled", "boolean", "false"],
    ],
    notes:
      "With href the row is a link, with onClick a button, otherwise a static row. Interactive rows get hover and focus states from the token layer.",
  },
  {
    slug: "key-value-list",
    name: "Key-value list",
    category: "Data display",
    description: "A stacked definition list for metadata pairs.",
    usage: `import { KeyValueList } from "@/components/pixoui/key-value-list";

export function Example() {
  return (
    <KeyValueList
      items={[
        { key: "Plan", value: "Pro" },
        { key: "Seats", value: "12" },
        { key: "Renews", value: "12 Jan 2027" },
      ]}
    />
  );
}`,
    props: [
      ["items", "KeyValueItem[] (required)"],
      ["divider", "boolean", "true"],
      ["keyClassName", "string"],
    ],
    notes:
      "Each item is { key, value }, both ReactNode, rendered as a real dl/dt/dd structure with the muted key label stacked above its value.",
  },
  {
    slug: "kbd",
    name: "Kbd",
    category: "Data display",
    description: "Keyboard key caps, single or as a chord.",
    usage: `import { Kbd } from "@/components/pixoui/kbd";

export function Example() {
  return (
    <span>
      Search <Kbd keys={["Cmd", "K"]} /> · close <Kbd>Esc</Kbd>
    </span>
  );
}`,
    props: [
      ["keys", "string[]"],
      ["size", '"sm" | "md"', '"md"'],
      ["children", "ReactNode"],
    ],
    notes:
      "Pass keys for a chord rendered with + separators, or children for a single cap. Tooltip and Dropdown menu accept shortcut labels that render as key caps.",
  },
  {
    slug: "dropdown-menu",
    name: "Dropdown menu",
    category: "Overlays & data",
    description:
      "A menu with checkbox and radio items, submenus and shortcut hints.",
    usage: `import { Button } from "@/components/pixoui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/pixoui/dropdown-menu";

export function Example() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">Project actions</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>Project</DropdownMenuLabel>
        <DropdownMenuItem shortcut="Cmd+E">Rename</DropdownMenuItem>
        <DropdownMenuItem shortcut="Cmd+D">Duplicate</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive>Delete project</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}`,
    props: [
      ["align (content)", '"start" | "center" | "end"'],
      ["sideOffset (content)", "number", "6"],
      ["shortcut (item)", "ReactNode"],
      ["icon (item)", "ReactNode"],
      ["destructive (item)", "boolean", "false"],
      ["inset (item/label)", "boolean", "false"],
      ["checked (checkbox item)", "boolean"],
    ],
    notes:
      "Compound component on Radix menu primitives: DropdownMenuCheckboxItem, DropdownMenuRadioGroup/Item, DropdownMenuSub with SubTrigger/SubContent, Group and Shortcut are all exported. Keyboard navigation, typeahead and focus return come from the primitive.",
  },
  {
    slug: "tabs",
    name: "Tabs",
    category: "Overlays & data",
    description: "Pill tabs with counts and full keyboard support.",
    usage: `import { Tabs, TabsList, TabsPanel } from "@/components/pixoui/tabs";

export function Example() {
  return (
    <Tabs defaultValue="overview" variant="pill">
      <TabsList
        aria-label="Project sections"
        options={[
          { value: "overview", label: "Overview" },
          { value: "activity", label: "Activity", count: 4 },
          { value: "settings", label: "Settings" },
        ]}
      />
      <TabsPanel value="overview">Overview panel.</TabsPanel>
      <TabsPanel value="activity">Four new events this week.</TabsPanel>
      <TabsPanel value="settings">Settings panel.</TabsPanel>
    </Tabs>
  );
}`,
    props: [
      ["variant", '"pill"', '"pill"'],
      ["size", '"sm" | "md" | "lg"', '"md"'],
      ["value / defaultValue", "string"],
      ["onValueChange", "(value: string) => void"],
      ["options (list)", "TabsOption[]"],
      ["count (trigger)", "number"],
    ],
    notes:
      "The pill is the only variant; at the default size its container is 32px tall. TabsList takes options ({ value, label, count?, disabled? }) or composed TabsTrigger children. Arrow keys move between tabs; TabsPanel (alias TabsContent) holds each panel.",
  },
  {
    slug: "tooltip",
    name: "Tooltip",
    category: "Overlays & data",
    description: "A plain-text hint with an optional shortcut keycap.",
    usage: `import { IconButton } from "@/components/pixoui/icon-button";
import { Tooltip, TooltipProvider } from "@/components/pixoui/tooltip";

// Wrap the app once:
export function App({ children }) {
  return <TooltipProvider>{children}</TooltipProvider>;
}

export function Example() {
  return (
    <Tooltip label="Create a new project" shortcut="Cmd+N">
      <IconButton aria-label="Create project" variant="primary">+</IconButton>
    </Tooltip>
  );
}`,
    props: [
      ["label", "ReactNode (required)"],
      ["shortcut", "string | string[]"],
      ["side", '"top" | "right" | "bottom" | "left"', '"top"'],
      ["align", '"start" | "center" | "end"', '"center"'],
      ["delayDuration", "number (ms)"],
      ["arrow", "boolean", "false"],
      ["open / defaultOpen", "boolean"],
      ["children", "ReactElement (required)"],
    ],
    notes:
      "The child must be a single element that can hold a ref. TooltipProvider sets the shared open delay (300ms) and skip-delay window for the whole app. Keep tooltips to hints — anything interactive belongs in a Popover.",
  },
  {
    slug: "dialog",
    name: "Dialog",
    category: "Overlays & data",
    description:
      "A modal dialog with scrim, sizes and a built-in close button.",
    usage: `import { Button } from "@/components/pixoui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/pixoui/dialog";

export function Example() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">Open dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Publish project?</DialogTitle>
          <DialogDescription>Anyone with the link will be able to view it.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Publish</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`,
    props: [
      ["open / defaultOpen", "boolean"],
      ["onOpenChange", "(open: boolean) => void"],
      ["size (content)", '"sm" | "md" | "lg"', '"md"'],
      ["showClose (content)", "boolean", "true"],
      ["closeLabel (content)", "string", '"Close dialog"'],
    ],
    notes:
      "Compound component on Radix dialog primitives: focus is trapped, Escape and scrim click close, and focus returns to the trigger. Always give the dialog a DialogTitle for screen readers (visually hide it if the design has no heading).",
  },
  {
    slug: "drawer",
    name: "Drawer",
    category: "Overlays & data",
    description: "A side or bottom panel built on dialog primitives.",
    usage: `import { Button } from "@/components/pixoui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/pixoui/drawer";
import { SwitchRow } from "@/components/pixoui/switch";

export function Example() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="secondary">Open drawer</Button>
      </DrawerTrigger>
      <DrawerContent side="right">
        <DrawerHeader>
          <DrawerTitle>Settings</DrawerTitle>
          <DrawerDescription>Workspace preferences.</DrawerDescription>
        </DrawerHeader>
        <div className="flex flex-col gap-3 px-5">
          <SwitchRow label="Notifications" defaultChecked />
        </div>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button>Done</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}`,
    props: [
      ["open / defaultOpen", "boolean"],
      ["onOpenChange", "(open: boolean) => void"],
      ["side (content)", '"left" | "right" | "bottom"', '"right"'],
      ["size (content)", '"sm" | "md" | "lg"', '"md"'],
      ["showClose (content)", "boolean", "true"],
      ["closeLabel (content)", "string", '"Close drawer"'],
    ],
    notes:
      "Same compound shape and focus behaviour as Dialog; only the placement and slide direction differ. Bottom drawers suit mobile action sheets.",
  },
  {
    slug: "popover",
    name: "Popover",
    category: "Overlays & data",
    description:
      "A floating panel anchored to a trigger, for detail and small forms.",
    usage: `import { Button } from "@/components/pixoui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/pixoui/popover";

export function Example() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary">Popover</Button>
      </PopoverTrigger>
      <PopoverContent>
        <p>Small floating panel for extra detail.</p>
      </PopoverContent>
    </Popover>
  );
}`,
    props: [
      ["open / defaultOpen", "boolean"],
      ["onOpenChange", "(open: boolean) => void"],
      ["side (content)", '"top" | "right" | "bottom" | "left"'],
      ["align (content)", '"start" | "center" | "end"'],
      ["sideOffset (content)", "number", "6"],
      ["arrow (content)", "boolean", "false"],
    ],
    notes:
      "Compound component on Radix popover primitives, with PopoverAnchor and PopoverClose also exported. Unlike Tooltip, a popover can hold interactive content and stays open until dismissed.",
  },
  {
    slug: "data-table",
    name: "Data table",
    category: "Overlays & data",
    description:
      "A sortable, selectable table with pagination and an empty state.",
    usage: `import { Badge } from "@/components/pixoui/badge";
import { DataTable } from "@/components/pixoui/data-table";

export function Example() {
  return (
    <DataTable
      caption="Team members"
      selectable
      pageSize={4}
      columns={[
        { key: "name", header: "Name", accessor: (row) => row.name, sortable: true },
        { key: "role", header: "Role", accessor: (row) => row.role, sortable: true },
        {
          key: "status",
          header: "Status",
          render: (row) => <Badge tone="success" dot>{row.status}</Badge>,
        },
      ]}
      data={[
        { id: "m1", name: "Asha Rao", role: "Designer", status: "Active" },
        { id: "m2", name: "Rohan Mehta", role: "Engineer", status: "Active" },
      ]}
      rowKey={(row) => row.id}
      getRowLabel={(row) => "Select " + row.name}
    />
  );
}`,
    props: [
      ["columns", "DataTableColumn<T>[] (required)"],
      ["data", "T[] (required)"],
      ["rowKey", "(row: T, index: number) => string | number"],
      ["caption", "ReactNode"],
      ["selectable", "boolean", "false"],
      ["selectedKeys / defaultSelectedKeys", "(string | number)[]"],
      ["onSelectionChange", "(keys: Set<string | number>) => void"],
      ["density", '"comfortable" | "compact"', '"comfortable"'],
      ["pageSize", "number"],
      ["defaultSort", "DataTableSort | null", "null"],
      ["emptyMessage", "ReactNode", '"No rows to show."'],
    ],
    notes:
      "Columns define key, header, accessor or render, sortable, sortValue, align and width. Sorting, selection and pagination work uncontrolled, and each can be controlled (page/onPageChange, onSortChange, selectedKeys). stickyHeader defaults on; maxHeight caps the scroll area.",
  },
  {
    slug: "chat-composer",
    name: "Chat composer",
    category: "Chat",
    description:
      "The agent chat input: tray slots, attachments, effort and send/stop/queue states.",
    usage: `import { Badge } from "@/components/pixoui/badge";
import { ChatComposer } from "@/components/pixoui/chat-composer";
import { useState } from "react";

export function Example() {
  const [status, setStatus] = useState<"ready" | "streaming">("ready");
  return (
    <ChatComposer
      status={status}
      placeholder="Ask the agent…"
      modelSlot={<Badge tone="neutral">Model · Balanced</Badge>}
      effort={2}
      onSubmit={(draft) => send(draft.text)}
      onStop={() => setStatus("ready")}
    />
  );
}`,
    props: [
      ["status", '"ready" | "submitted" | "streaming" | "error"', '"ready"'],
      ["value / defaultValue", "string", '""'],
      ["onSubmit", "(draft: ChatComposerDraft) => boolean | void"],
      ["onQueue", "(draft: ChatComposerDraft) => boolean | void"],
      ["onStop", "() => void"],
      ["attachments", "ChatComposerAttachment[]", "[]"],
      ["onFiles / onAttach", "(files: File[]) => void / () => void"],
      ["maxFiles", "number", "6"],
      ["effort", "0 | 1 | 2 | 3"],
      ["onEffortChange", "(effort: 0 | 1 | 2 | 3) => void"],
      ["quote / onClearQuote", "string / () => void"],
      ["placeholder", "string", '"Message…"'],
      ["disabled", "boolean", "false"],
    ],
    notes:
      "The draft handed to onSubmit/onQueue is { text, quote?, files }; return false to keep the draft instead of clearing it. While streaming, the send button becomes stop, and a new message can be queued. Slots (modelSlot, toolsSlot, mentionSlot, folderSlot, branchSlot, permissionSlot, tray) compose the tray around the textarea; onCommandTrigger fires for / and @, focusShortcut binds the focus key, and dictation hooks (onDictate, dictating) wire a mic button.",
  },
  {
    slug: "prompt-input",
    name: "Prompt input",
    category: "Chat",
    description: "A compact prompt field with suggestion chips.",
    usage: `import { PromptInput } from "@/components/pixoui/prompt-input";

export function Example() {
  return (
    <PromptInput
      placeholder="Try a prompt…"
      suggestions={["Summarise this page", "Draft a release note"]}
      onSubmit={(text) => run(text)}
    />
  );
}`,
    props: [
      ["value / defaultValue", "string", '""'],
      ["onSubmit", "(text: string) => void"],
      ["suggestions", "string[]"],
      ["suggestionBehavior", '"submit" | "fill"', '"submit"'],
      ["onSuggestion", "(suggestion: string) => void"],
      ["placeholder", "string", '"Ask anything…"'],
      ["clearOnSubmit", "boolean", "true"],
      ["disabled", "boolean", "false"],
    ],
    notes:
      "The lightweight sibling of Chat composer for one-line prompts. Suggestions either submit immediately or fill the field for editing, per suggestionBehavior.",
  },
  {
    slug: "ai-field",
    name: "AI field",
    category: "Chat",
    description: "A text field with a generate action and a loading shimmer.",
    usage: `import { AIField } from "@/components/pixoui/ai-field";
import { useState } from "react";

export function Example() {
  const [loading, setLoading] = useState(false);
  return (
    <AIField
      placeholder="Headline idea"
      loading={loading}
      onGenerate={(value) => generate(value)}
    />
  );
}`,
    props: [
      ["value / defaultValue", "string", '""'],
      ["onGenerate", "(value: string) => void"],
      ["label", "ReactNode", '"Generate"'],
      ["loadingLabel", "ReactNode"],
      ["loading", "boolean", "false"],
      ["placeholder", "string", '"Describe what to write…"'],
      ["disabled", "boolean", "false"],
    ],
    notes:
      "Enter or the action button runs onGenerate with the current value. While loading the field is aria-busy and read-only, with a shimmer that stills under reduced motion.",
  },
  {
    slug: "chat-card",
    name: "Chat card",
    category: "Chat",
    description:
      "A message card with role variants, actions, attachments and streaming state.",
    usage: `import { ChatCard } from "@/components/pixoui/chat-card";

export function Example() {
  return (
    <>
      <ChatCard variant="user" name="You">
        Update the landing headline and run the checks.
      </ChatCard>
      <ChatCard variant="assistant" name="Northloop agent" copyText="Draft ready.">
        Draft ready for your review.
      </ChatCard>
    </>
  );
}`,
    props: [
      ["variant", '"user" | "assistant" | "system"', '"assistant"'],
      ["name", "ReactNode"],
      ["avatar / avatarSrc", "ReactNode / string"],
      ["timestamp", "ReactNode | Date"],
      ["attachments", "ReactNode"],
      ["actions", "ReactNode"],
      ["copyText / onCopy", "string / () => void"],
      ["onRetry / onEdit", "() => void"],
      ["streaming", "boolean", "false"],
      ["error", "ReactNode | boolean"],
    ],
    notes:
      "Copy, retry and edit actions appear only when their handler (or copyText) is given. The streaming state shows a live indicator; error renders an inline error row with retry when onRetry is set.",
  },
  {
    slug: "thinking-state",
    name: "Thinking state",
    category: "Thinking & streaming",
    description:
      "A one-line agent activity row with elapsed timer and expandable detail.",
    usage: `import { StepList } from "@/components/pixoui/step-list";
import { ThinkingState } from "@/components/pixoui/thinking-state";

export function Example() {
  return (
    <ThinkingState status="streaming" words="Checking the workspace" elapsedSeconds={8}>
      <StepList
        steps={[
          { id: "s1", title: "Read the project files", status: "done" },
          { id: "s2", title: "Draft the change", status: "active" },
        ]}
      />
    </ThinkingState>
  );
}`,
    props: [
      [
        "status",
        '"submitted" | "streaming" | "ready" | "error" | "thinking" | "done"',
        '"streaming"',
      ],
      ["words", "string"],
      ["label", "ReactNode"],
      ["mark", '"orb" | "dots" | "none"', '"orb"'],
      ["size", '"sm" | "md"', '"sm"'],
      ["elapsedSeconds / startedAt", "number"],
      ["open / defaultOpen", "boolean", "false"],
      ["onOpenChange", "(open: boolean) => void"],
      ["children", "ReactNode"],
    ],
    notes:
      "Children (usually a Step list or Chain of thought) expand under the activity line. headMode switches the headline between a working label and an action label; flag adds a small tag at the row end.",
  },
  {
    slug: "thinking-indicator",
    name: "Thinking indicator",
    category: "Thinking & streaming",
    description: "A dots or orb working indicator with rotating labels.",
    usage: `import { ThinkingIndicator } from "@/components/pixoui/thinking-indicator";

export function Example() {
  return <ThinkingIndicator labels={["Reading files", "Planning", "Writing"]} />;
}`,
    props: [
      ["variant", '"dots" | "orb"', '"dots"'],
      ["label", "string", '"Thinking"'],
      ["labels", "string[]"],
      ["labelIntervalMs", "number", "2400"],
      ["showLabel", "boolean", "true"],
      ["size", '"sm" | "md"', '"md"'],
    ],
    notes:
      "With labels, the text rotates on labelIntervalMs; with a single label it stays put. Motion stills under prefers-reduced-motion while the label keeps updating.",
  },
  {
    slug: "streaming-text",
    name: "Streaming text",
    category: "Thinking & streaming",
    description:
      "A steady-pace answer reveal with a soft leading edge, plus a streaming hook.",
    usage: `import { StreamingText } from "@/components/pixoui/streaming-text";

export function Example() {
  return (
    <StreamingText
      writeIn
      text="Here is the summary you asked for, revealed at a steady pace."
    />
  );
}`,
    props: [
      ["text", "string (required)"],
      ["writeIn", "boolean", "false"],
      ["charsPerSecond", "number", "120"],
      ["status", '"submitted" | "streaming" | "ready" | "error"'],
      ["edge", '"soft" | "caret" | "none"', '"soft"'],
      ["autoStart", "boolean", "true"],
      ["respectReducedMotion", "boolean", "true"],
      ["onDone / onStop", "() => void"],
    ],
    notes:
      "Without writeIn the full text shows immediately, which is the right default for already-finished answers. The reveal speeds up when the incoming text runs far ahead, and lands instantly under reduced motion. useStreamingText exposes the same engine (visible text, done flag, start/stop) for custom rendering.",
  },
  {
    slug: "chain-of-thought",
    name: "Chain of thought",
    category: "Thinking & streaming",
    description:
      "A collapsible reasoning timeline with per-step status and tool sub-steps.",
    usage: `import { ChainOfThought } from "@/components/pixoui/chain-of-thought";

export function Example() {
  return (
    <ChainOfThought
      steps={[
        { id: "c1", title: "Located the headline component", status: "done", durationMs: 2400 },
        {
          id: "c2",
          title: "Compared tone options",
          status: "running",
          tools: [{ label: "search_files", status: "done", durationMs: 420 }],
        },
        { id: "c3", title: "Verify the build", status: "pending" },
      ]}
    />
  );
}`,
    props: [
      ["steps", "ChainOfThoughtStep[] (required)"],
      ["title", "ReactNode", '"Thought process"'],
      ["summary", "ReactNode"],
      ["collapsible", "boolean", "true"],
      ["open / defaultOpen", "boolean", "true"],
      ["expandedStepIds / defaultExpandedStepIds", "string[]"],
      ["onExpandedStepIdsChange", "(ids: string[]) => void"],
    ],
    notes:
      "Each step is { id, title, detail?, status?, durationMs?, tools? } with status pending, running, done or error; running and error steps start expanded. Tool sub-steps carry their own label, detail and duration.",
  },
  {
    slug: "tool-call",
    name: "Tool call",
    category: "Tool calls & code",
    description:
      "A collapsible tool invocation with masked secrets and JSON args/result.",
    usage: `import { ToolCall } from "@/components/pixoui/tool-call";

export function Example() {
  return (
    <ToolCall
      name="search_files"
      functionName="grep"
      status="success"
      durationMs={420}
      args={{ query: "export function Button" }}
      result={{ matches: 3, files: ["button.tsx", "index.ts"] }}
    />
  );
}`,
    props: [
      ["name", "string (required)"],
      ["functionName", "string"],
      ["status", '"running" | "success" | "error"'],
      ["durationMs / durationLabel", "number / ReactNode"],
      ["args / result", "unknown (JSON-rendered)"],
      ["error", "ReactNode"],
      ["secrets", "string[]"],
      ["maxLines", "number", "12"],
      ["open / defaultOpen", "boolean", "true"],
    ],
    notes:
      "Values under secret-looking keys (api_key, token, password and similar) are masked in the rendered JSON; pass secrets to mask additional exact values wherever they appear. Long payloads fold after maxLines.",
  },
  {
    slug: "code-block",
    name: "Code block",
    category: "Tool calls & code",
    description: "A code panel with filename header, line numbers and copy.",
    usage: `import { CodeBlock } from "@/components/pixoui/code-block";

export function Example() {
  return (
    <CodeBlock
      filename="example.tsx"
      language="tsx"
      lineNumbers
      code={"export function Hello() {\\n  return <p>Hello</p>;\\n}"}
    />
  );
}`,
    props: [
      ["code", "string (required)"],
      ["language", "string"],
      ["filename", "string"],
      ["lineNumbers", "boolean", "false"],
      ["copyable", "boolean", "true"],
      ["wrap", "boolean", "false"],
      ["onCopy", "(code: string) => void"],
    ],
    notes:
      "Deliberately syntax-highlight-free: the panel stays on the token layer in both themes, and the language label is informational. wrap soft-wraps long lines instead of scrolling.",
  },
  {
    slug: "terminal-output",
    name: "Terminal output",
    category: "Tool calls & code",
    description: "Command output with exit code, ANSI tones, copy and folding.",
    usage: `import { TerminalOutput } from "@/components/pixoui/terminal-output";

export function Example() {
  return (
    <TerminalOutput
      command="pnpm build"
      exitCode={0}
      durationMs={8200}
      output={["Compiling routes…", "Build finished", "2 routes prerendered"]}
    />
  );
}`,
    props: [
      ["command", "string"],
      ["output", "string | Array<string | TerminalLine>"],
      ["exitCode", "number"],
      ["running", "boolean", "false"],
      ["durationMs", "number"],
      ["cwd", "string"],
      ["title", "string", '"Terminal"'],
      ["prompt", "string", '"$"'],
      ["maxLines", "number", "12"],
      ["defaultExpanded", "boolean", "false"],
      ["copyable", "boolean", "true"],
    ],
    notes:
      "ANSI colour sequences in string output are parsed into safe token tones (no raw HTML). Lines can also be { text, tone } objects. Output longer than maxLines folds behind an expand toggle.",
  },
  {
    slug: "inline-diff",
    name: "Inline diff",
    category: "Tool calls & code",
    description:
      "A unified diff with line numbers, context folding and word highlight.",
    usage: `import { InlineDiff } from "@/components/pixoui/inline-diff";

const diff = [
  "--- a/page.tsx",
  "+++ b/page.tsx",
  "@@ -1,3 +1,3 @@",
  " const title = \\"Northloop\\";",
  "-const headline = \\"Welcome\\";",
  "+const headline = \\"Ship calmer releases\\";",
].join("\\n");

export function Example() {
  return <InlineDiff diff={diff} highlightWords />;
}`,
    props: [
      ["diff", "string (unified diff)"],
      ["lines", "DiffLine[]"],
      ["filePath", "string"],
      ["additions / deletions", "number"],
      ["contextLines", "number", "3"],
      ["defaultExpandContext", "boolean", "false"],
      ["highlightWords", "boolean", "false"],
      ["hideHeader", "boolean", "false"],
    ],
    notes:
      "Pass a unified diff string and it is parsed (parseUnifiedDiff is exported too), or structured lines of { type, content, oldLine?, newLine? }. Long unchanged runs fold to contextLines around each change; highlightWords marks the changed words inside paired lines.",
  },
  {
    slug: "file-edits",
    name: "File edits",
    category: "Tool calls & code",
    description:
      "An edited-files list with per-file accept/reject and diff slots.",
    usage: `import { FileEdits } from "@/components/pixoui/file-edits";
import { InlineDiff } from "@/components/pixoui/inline-diff";

export function Example() {
  return (
    <FileEdits
      files={[
        {
          id: "f1",
          path: "apps/docs/app/page.tsx",
          additions: 2,
          deletions: 1,
          children: <InlineDiff hideHeader diff={diffText} />,
        },
      ]}
      onAccept={(file) => accept(file.path)}
      onReject={(file) => reject(file.path)}
    />
  );
}`,
    props: [
      ["files", "FileEdit[] (required)"],
      ["title", "ReactNode", '"File changes"'],
      ["onAccept / onReject", "(file: FileEdit) => void"],
      ["onAcceptAll / onRejectAll", "() => void"],
      ["defaultExpanded", "boolean", "false"],
    ],
    notes:
      "Each file is { id?, path, additions?, deletions?, status?, children? }; status is pending, accepted or rejected, and children is the expandable slot (usually an Inline diff). Accept-all and reject-all buttons appear only when their handlers are given.",
  },
  {
    slug: "agent-status",
    name: "Agent status",
    category: "Agent runs",
    description: "An agent state label with an elapsed timer.",
    usage: `import { AgentStatus } from "@/components/pixoui/agent-status";

export function Example() {
  return <AgentStatus state="working" label="Working on your request" elapsedSeconds={12} />;
}`,
    props: [
      ["state", '"idle" | "working" | "waiting" | "error" | "done" (required)'],
      ["label", "string"],
      ["startedAt", "number | Date"],
      ["elapsedSeconds", "number"],
      ["showElapsed", "boolean", "true"],
    ],
    notes:
      "The label defaults per state (Idle, Working, Waiting, Error, Done). With startedAt the clock ticks every second while working and cleans up on state change; elapsedSeconds is the static form.",
  },
  {
    slug: "agent-avatar",
    name: "Agent avatar",
    category: "Agent runs",
    description: "An agent identity avatar with a status ring.",
    usage: `import { AgentAvatar } from "@/components/pixoui/agent-avatar";

export function Example() {
  return <AgentAvatar name="Northloop agent" state="working" />;
}`,
    props: [
      ["name", "string (required)"],
      ["src", "string"],
      ["size", '"xs" | "sm" | "md" | "lg" | "xl"', '"md"'],
      ["state", '"idle" | "working" | "waiting" | "error" | "done"'],
      ["statusLabel", "string"],
    ],
    notes:
      "Same size scale and initials fallback as Avatar. A state adds a status dot, plus a pulse ring while working that stills under reduced motion. Omit state for a plain avatar.",
  },
  {
    slug: "step-list",
    name: "Step list",
    category: "Agent runs",
    description:
      "Run steps with status, a connector line and expandable detail.",
    usage: `import { StepList } from "@/components/pixoui/step-list";

export function Example() {
  return (
    <StepList
      steps={[
        { id: "s1", title: "Read the project files", status: "done" },
        { id: "s2", title: "Draft the change", status: "active", detail: "Two files touched." },
        { id: "s3", title: "Run the checks", status: "pending" },
      ]}
    />
  );
}`,
    props: [
      ["steps", "AgentStep[] (required)"],
      ["showProgress", "boolean", "true"],
      ["aria-label", "string"],
    ],
    notes:
      "Each step is { id, title, description?, status, detail? } with status pending, active, done or error. Detail expands under the step; showProgress adds the done/total count.",
  },
  {
    slug: "agent-plan",
    name: "Agent plan",
    category: "Agent runs",
    description:
      "A plan checklist with progress, approval and reorder callbacks.",
    usage: `import { AgentPlan } from "@/components/pixoui/agent-plan";

export function Example() {
  return (
    <AgentPlan
      description="Three steps, then a review before anything ships."
      steps={[
        { id: "p1", title: "Read the current headline", status: "done" },
        { id: "p2", title: "Draft the replacement", status: "running" },
        { id: "p3", title: "Run the checks", status: "pending" },
      ]}
      onApprove={() => approvePlan()}
    />
  );
}`,
    props: [
      ["steps", "AgentPlanStep[] (required)"],
      ["title", "ReactNode", '"Plan"'],
      ["description", "ReactNode"],
      ["approved / defaultApproved", "boolean", "false"],
      ["onApprove", "() => void"],
      ["onEditStep", "(step: AgentPlanStep) => void"],
      ["onMoveStep", '(step: AgentPlanStep, direction: "up" | "down") => void'],
      ["showProgress", "boolean", "true"],
    ],
    notes:
      "Step status is pending, running, done, error or skipped; detail collapses under the title. Edit and reorder buttons render only when their callbacks are given, and the host owns the step order. Approving flips the card to its approved receipt unless approval is host-controlled.",
  },
  {
    slug: "background-runs",
    name: "Background runs",
    category: "Agent runs",
    description:
      "Background agent runs with status, elapsed time, progress and cancel.",
    usage: `import { BackgroundRuns } from "@/components/pixoui/background-runs";

export function Example() {
  return (
    <BackgroundRuns
      runs={[
        { id: "r1", title: "Nightly checks", status: "running", elapsedSeconds: 95, progress: 62 },
        { id: "r2", title: "Docs build", status: "queued" },
        { id: "r3", title: "Icon audit", status: "done", elapsedSeconds: 240 },
      ]}
      onCancel={(run) => cancelRun(run.id)}
      onOpen={(run) => openRun(run.id)}
    />
  );
}`,
    props: [
      ["runs", "BackgroundRun[] (required)"],
      ["title", "ReactNode (null hides it)", '"Background runs"'],
      ["onCancel", "(run: BackgroundRun) => void"],
      ["onOpen", "(run: BackgroundRun) => void"],
      ["announceSummary", "boolean", "true"],
      ["emptyTitle / emptyDescription", "ReactNode"],
    ],
    notes:
      'Run status is queued, running, paused, done, error or cancelled; progress (0–100) renders a meter, and startedAt drives a ticking elapsed clock from one shared interval. Cancel shows only for queued, running and paused runs. A polite summary ("2 running, 1 queued") is announced on change.',
  },
  {
    slug: "agent-steering",
    name: "Agent steering",
    category: "Agent runs",
    description:
      "A steering input with presets, a queue and redirect for a running agent.",
    usage: `import { AgentSteering } from "@/components/pixoui/agent-steering";
import { useState } from "react";

export function Example() {
  const [queued, setQueued] = useState([{ id: "q1", text: "Keep the headline short" }]);
  return (
    <AgentSteering
      queued={queued}
      presets={[
        { id: "short", label: "Keep it short" },
        { id: "tests", label: "Add tests first" },
      ]}
      onSubmit={(text) => setQueued((items) => [...items, { id: text, text }])}
      onRemoveQueued={(id) => setQueued((items) => items.filter((item) => item.id !== id))}
    />
  );
}`,
    props: [
      ["value / defaultValue", "string", '""'],
      ["onSubmit", "(instruction: string) => boolean | void"],
      ["queued", "QueuedInstruction[]", "[]"],
      ["onRemoveQueued", "(id: string) => void"],
      ["presets", "SteeringPreset[]"],
      ["onPause", "() => void"],
      ["onRedirect", "(instruction: string) => boolean | void"],
      ["runFinished", "boolean", "false"],
      ["placeholder", "string"],
      ["disabled", "boolean", "false"],
    ],
    notes:
      "Enter, the add button and preset chips queue an instruction for the next step; redirect interrupts now with the current draft. Returning false from onSubmit/onRedirect keeps the draft. runFinished closes the input, chips and quick actions with a finished note.",
  },
  {
    slug: "run-controls",
    name: "Run controls",
    category: "Agent runs",
    description: "A pause/resume/stop/restart bar with confirm-stop.",
    usage: `import { RunControls } from "@/components/pixoui/run-controls";
import { useState } from "react";

export function Example() {
  const [state, setState] = useState<"running" | "paused" | "stopped">("running");
  return (
    <RunControls
      state={state}
      elapsedSeconds={95}
      onPause={() => setState("paused")}
      onResume={() => setState("running")}
      onStop={() => setState("stopped")}
      onRestart={() => setState("running")}
    />
  );
}`,
    props: [
      [
        "state",
        '"running" | "paused" | "stopped" | "done" | "error" (required)',
      ],
      ["onPause / onResume / onStop / onRestart", "() => void"],
      ["confirmStop", "boolean", "true"],
      ["confirmTimeout", "number (ms)", "6000"],
      ["startedAt / elapsedSeconds", "number | Date / number"],
      ["showElapsed", "boolean", "true"],
      ["compact", "boolean", "false"],
      ["disabled", "boolean", "false"],
    ],
    notes:
      "Only the actions that fit the current state render. Stop asks for a second click within confirmTimeout unless confirmStop is off; restart appears once a run has stopped, finished or errored.",
  },
  {
    slug: "agent-handoff",
    name: "Agent handoff",
    category: "Agent runs",
    description:
      "A handoff card with reason, context summary and accept/decline.",
    usage: `import { AgentHandoff } from "@/components/pixoui/agent-handoff";

export function Example() {
  return (
    <AgentHandoff
      from={{ name: "Planner", role: "Planning" }}
      to={{ name: "Builder", role: "Implementation" }}
      reason="The plan is approved and ready to build."
      contextSummary="Headline options, chosen tone, and the two files in scope."
      onAccept={() => acceptHandoff()}
      onDecline={() => declineHandoff()}
    />
  );
}`,
    props: [
      ["from / to", "HandoffAgent (required)"],
      ["reason", "ReactNode"],
      ["contextSummary", "ReactNode"],
      ["defaultContextOpen", "boolean", "false"],
      [
        "status / defaultStatus",
        '"pending" | "accepted" | "declined"',
        '"pending"',
      ],
      ["onAccept / onDecline", "() => void"],
      ["timestamp", "number | Date | string"],
    ],
    notes:
      "Each agent is { name, src?, role? }. Uncontrolled, accept/decline resolve the card into a receipt immediately; pass status to control it from the host. The context summary expands in place.",
  },
  {
    slug: "approval-card",
    name: "Approval card",
    category: "Human in the loop",
    description:
      "A hold-to-approve gate with a change list and a receipt fold.",
    usage: `import { ApprovalCard } from "@/components/pixoui/approval-card";

export function Example() {
  return (
    <ApprovalCard
      title="Apply these changes?"
      topic="Workspace update"
      reason="The agent wants to write to two files."
      changes={[
        { label: "Update the landing headline", status: "pending" },
        { label: "Add a settings section", status: "pending" },
      ]}
      onApprove={() => applyChanges()}
      onDeny={() => discardChanges()}
    />
  );
}`,
    props: [
      ["title", "ReactNode (required)"],
      ["description / topic / reason / rule", "ReactNode"],
      ["changes", "ApprovalChange[]"],
      [
        "phase / defaultPhase",
        '"waiting" | "working" | "done" | "denied" | "failed"',
        '"waiting"',
      ],
      ["onApprove / onDeny / onRetry", "() => void"],
      ["holdToApprove", "boolean", "true"],
      ["holdDuration", "number (ms)", "1200"],
      ["children", "ReactNode"],
    ],
    notes:
      "Approving is press-and-hold by default so it cannot happen by accident; set holdToApprove={false} for small requests. The card runs nothing itself: the host advances phase through working to done or failed, change rows tick off by status, and the resolved card folds into a receipt. Children slot in extra detail or a diff under the change list.",
  },
  {
    slug: "clarifying-question",
    name: "Clarifying question",
    category: "Human in the loop",
    description: "An option picker with a free-text other, submit and skip.",
    usage: `import { ClarifyingQuestion } from "@/components/pixoui/clarifying-question";

export function Example() {
  return (
    <ClarifyingQuestion
      question="Which tone should the reply use?"
      variant="chips"
      allowOther
      options={[
        { value: "warm", label: "Warm" },
        { value: "direct", label: "Direct" },
        { value: "playful", label: "Playful" },
      ]}
      onSubmit={(value, otherText) => answer(value, otherText)}
      onSkip={() => skip()}
    />
  );
}`,
    props: [
      ["question", "ReactNode (required)"],
      ["options", "ClarifyingOption[] (required)"],
      ["variant", '"radio" | "chips"', '"radio"'],
      ["allowOther", "boolean", "false"],
      ["value / defaultValue", "string"],
      ["onSubmit", "(value: string, otherText?: string) => void"],
      ["onSkip", "() => void"],
      ["description", "ReactNode"],
    ],
    notes:
      "Options are { value, label, description?, disabled? }. The radio variant suits longer descriptions; chips suit short labels. With allowOther, choosing Other reveals a free-text field whose text arrives as the second onSubmit argument.",
  },
  {
    slug: "permission-request",
    name: "Permission request",
    category: "Human in the loop",
    description:
      "Stacked access requests with risk level and allow/deny decisions.",
    usage: `import { PermissionRequest } from "@/components/pixoui/permission-request";

export function Example() {
  return (
    <PermissionRequest
      title="Allow network access?"
      description="The agent wants to fetch the public changelog."
      scopes={["Read public pages", "No sign-in"]}
      riskLevel="low"
      onDecision={(decision) => decide(decision)}
    />
  );
}`,
    props: [
      ["title", "ReactNode (required)"],
      ["description", "ReactNode"],
      ["scopes", "string[]", "[]"],
      ["command", "string"],
      ["details", "ReactNode"],
      ["riskLevel", '"low" | "medium" | "high"', '"low"'],
      ["destructive", "boolean", "false"],
      ["onDecision", '(decision: "allow-once" | "deny") => void'],
      ["resolved", "PermissionDecision | null"],
      ["keyboardScope", "boolean", "false"],
    ],
    notes:
      "Decisions are allow-once and deny only — there is no persistent grant; resolved renders the settled state. PermissionRequestStack queues several requests, adds allow-all (allow-once for each waiting non-destructive request), and folds into a summary after the last decision (phase waiting, working, done). keyboardScope enables Enter to allow once and Escape to deny while the card is present.",
  },
  {
    slug: "usage-meter",
    name: "Usage meter",
    category: "Models & context",
    description: "Token or cost usage with thresholds and a breakdown popover.",
    usage: `import { UsageMeter } from "@/components/pixoui/usage-meter";

export function Example() {
  return (
    <UsageMeter
      label="Monthly usage"
      used={12400}
      limit={20000}
      unit="tokens"
      cost="$3.10"
      breakdown={[
        { label: "Chat", value: 8200 },
        { label: "Tools", value: 4200 },
      ]}
    />
  );
}`,
    props: [
      ["used / limit", "number (required)"],
      ["unit", "string", '"tokens"'],
      ["label", "ReactNode", '"Usage"'],
      ["cost", "string"],
      ["breakdown", "UsageBreakdownItem[]"],
      ["warningAt / dangerAt", "number (0–1)"],
    ],
    notes:
      "Values are formatted compactly (12.4k) and the bar follows the Meter thresholds. With a breakdown, a popover lists each part's share; formatUsageValue is exported for matching numbers elsewhere.",
  },
  {
    slug: "context-window",
    name: "Context window",
    category: "Models & context",
    description:
      "A token budget bar or ring with segments, thresholds and breakdown.",
    usage: `import { ContextWindow } from "@/components/pixoui/context-window";

export function Example() {
  return (
    <ContextWindow
      used={82000}
      total={128000}
      segments={[
        { label: "System", tokens: 6000, tone: "neutral" },
        { label: "History", tokens: 54000, tone: "accent" },
        { label: "Tools", tokens: 22000, tone: "info" },
      ]}
    />
  );
}`,
    props: [
      ["used / total", "number (required)"],
      ["segments", "ContextWindowSegment[]"],
      ["variant", '"bar" | "ring"', '"bar"'],
      ["label", "ReactNode", '"Context window"'],
      ["unit", "string", '"tokens"'],
      ["warningAt / dangerAt", "number (0–1)", "0.75 / 0.9"],
      ["showLegend / showBreakdown", "boolean", "true"],
    ],
    notes:
      "Segments are { id?, label, tokens, tone? } and stack inside the bar or ring with a legend. Crossing warningAt/dangerAt adds the near-limit and almost-full labels; the breakdown lists exact counts.",
  },
  {
    slug: "context-compaction",
    name: "Context compaction",
    category: "Models & context",
    description:
      "A compaction event card with before/after tokens and the summary.",
    usage: `import { ContextCompaction } from "@/components/pixoui/context-compaction";

export function Example() {
  return (
    <ContextCompaction
      status="done"
      beforeTokens={118000}
      afterTokens={36000}
      durationMs={1400}
      summary="Earlier turns were summarised into decisions, open questions and file references."
    />
  );
}`,
    props: [
      ["beforeTokens", "number (required)"],
      ["afterTokens", "number"],
      ["status", '"running" | "done" | "error"', '"done"'],
      ["summary", "ReactNode"],
      ["open / defaultOpen", "boolean", "false"],
      ["onOpenChange", "(open: boolean) => void"],
      ["durationMs", "number"],
      ["error / onRetry", "ReactNode / () => void"],
      ["unit", "string", '"tokens"'],
    ],
    notes:
      "The summary expands in place (children can carry richer detail). While running it shows a working state; on error it surfaces the message with a retry action when onRetry is given.",
  },
] as const satisfies readonly ComponentMeta[];

export type ComponentSlug = (typeof COMPONENTS)[number]["slug"];

export function componentBySlug(slug: string): ComponentMeta | undefined {
  return COMPONENTS.find((component) => component.slug === slug);
}

export function componentsInCategory(category: string): ComponentMeta[] {
  return COMPONENTS.filter((component) => component.category === category);
}
