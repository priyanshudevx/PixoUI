"use client";

/**
 * Live preview demos for the component docs pages: one small, real
 * example per registry component, keyed by slug. The Record type makes
 * a missing demo a typecheck error.
 */
import { ArrowRightIcon, PlusIcon, SparkIcon } from "@pixoui/icons";
import {
  ActionButton,
  AgentAvatar,
  AgentHandoff,
  AgentPlan,
  AgentStatus,
  AgentSteering,
  AIField,
  Alert,
  ApprovalCard,
  Avatar,
  AvatarGroup,
  BackgroundRuns,
  Badge,
  BadgeCount,
  Banner,
  Button,
  ButtonGroup,
  ChainOfThought,
  ChatCard,
  ChatComposer,
  Checkbox,
  CheckboxRow,
  Chip,
  ChipGroup,
  ClarifyingQuestion,
  CodeBlock,
  ConfirmButton,
  ContextCompaction,
  ContextWindow,
  CopyButton,
  DataTable,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Field,
  FileEdits,
  IconButton,
  InlineDiff,
  InlineEdit,
  Input,
  Kbd,
  KeyValueList,
  ListRow,
  Meter,
  PermissionRequest,
  PermissionRequestStack,
  Popover,
  PopoverContent,
  PopoverTrigger,
  PromptInput,
  RadioGroup,
  RunControls,
  SearchField,
  SecretField,
  SegmentedControl,
  SignInButtons,
  SplitButton,
  StatusDot,
  StepList,
  StreamingText,
  Switch,
  SwitchRow,
  Tabs,
  TabsList,
  TabsPanel,
  TerminalOutput,
  Textarea,
  ThinkingIndicator,
  ThinkingState,
  ToastProvider,
  ToolCall,
  Tooltip,
  TooltipProvider,
  UsageMeter,
  useToast,
} from "@pixoui/ui";
import { type ComponentType, useState } from "react";
import type { ComponentSlug } from "./metadata";

function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}

function Stack({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-4">{children}</div>;
}

function ActionButtonDemo() {
  const [state, setState] = useState<"rest" | "pending" | "done" | "error">(
    "rest",
  );
  return (
    <Row>
      <ActionButton
        state={state}
        onClick={() => {
          setState("pending");
          window.setTimeout(() => setState("done"), 900);
          window.setTimeout(() => setState("rest"), 2600);
        }}
      >
        Run agent
      </ActionButton>
      <ActionButton state="error">Publish</ActionButton>
    </Row>
  );
}

function ChipDemo() {
  const [tags, setTags] = useState(["Design", "Code", "AI"]);
  return (
    <Row>
      {tags.map((tag) => (
        <Chip
          key={tag}
          selected={tag === "Design"}
          onRemove={() => setTags(tags.filter((item) => item !== tag))}
        >
          {tag}
        </Chip>
      ))}
      {tags.length === 0 ? (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setTags(["Design", "Code", "AI"])}
        >
          Reset tags
        </Button>
      ) : null}
    </Row>
  );
}

function InlineEditDemo() {
  const [name, setName] = useState("Northloop");
  return (
    <p className="flex items-center gap-2 text-secondary">
      Project name:{" "}
      <InlineEdit
        value={name}
        onCommit={setName}
        editLabel="Edit project name"
      />
      <span className="text-[length:var(--pixoui-text-caption)] text-muted">
        Enter saves, <Kbd>Esc</Kbd> cancels
      </span>
    </p>
  );
}

function ToastDemo() {
  const { success, danger, toast } = useToast();
  return (
    <Row>
      <Button
        variant="secondary"
        onClick={() =>
          success("Project saved", { description: "All changes synced." })
        }
      >
        Success toast
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast({
            title: "Update available",
            description: "A new version is ready to install.",
            variant: "info",
            action: { label: "Restart", onClick: () => undefined },
          })
        }
      >
        With action
      </Button>
      <Button
        variant="secondary"
        onClick={() => danger("Upload failed", { description: "Try again." })}
      >
        Danger toast
      </Button>
    </Row>
  );
}

function ChatComposerDemo() {
  const [status, setStatus] = useState<"ready" | "streaming">("ready");
  const [sent, setSent] = useState<string | null>(null);
  return (
    <Stack>
      <ChatComposer
        status={status}
        placeholder="Ask the agent…"
        modelSlot={<Badge tone="neutral">Model · Balanced</Badge>}
        effort={2}
        onSubmit={(draft) => {
          setSent(draft.text);
          setStatus("streaming");
          window.setTimeout(() => setStatus("ready"), 2400);
        }}
        onStop={() => setStatus("ready")}
      />
      {sent ? (
        <p className="text-[length:var(--pixoui-text-caption)] text-muted">
          Last sent: “{sent}”
        </p>
      ) : null}
    </Stack>
  );
}

function AIFieldDemo() {
  const [loading, setLoading] = useState(false);
  const [value, setValue] = useState("");
  return (
    <AIField
      placeholder="Headline idea"
      value={value}
      onValueChange={setValue}
      loading={loading}
      onGenerate={() => {
        setLoading(true);
        window.setTimeout(() => {
          setValue("Ship calmer releases");
          setLoading(false);
        }, 1400);
      }}
    />
  );
}

function PromptInputDemo() {
  const { success } = useToast();
  return (
    <PromptInput
      placeholder="Try a prompt…"
      suggestions={["Summarise this page", "Draft a release note"]}
      onSubmit={(text) => success("Prompt sent", { description: text })}
    />
  );
}

function StreamingTextDemo() {
  const [key, setKey] = useState(0);
  return (
    <Stack>
      <StreamingText
        key={key}
        writeIn
        text="Here is the summary you asked for. The reveal runs at a steady pace with a soft leading edge, and lands instantly under reduced motion."
      />
      <div>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setKey((value) => value + 1)}
        >
          Replay
        </Button>
      </div>
    </Stack>
  );
}

function ApprovalCardDemo() {
  const { success } = useToast();
  return (
    <ApprovalCard
      title="Apply these changes?"
      topic="Workspace update"
      reason="The agent wants to write to two files."
      changes={[
        { label: "Update the landing headline", status: "pending" },
        { label: "Add a settings section", status: "pending" },
      ]}
      onApprove={() =>
        success("Approved", { description: "The agent can continue." })
      }
      onDeny={() => success("Denied", { description: "Nothing was changed." })}
    />
  );
}

function ClarifyingQuestionDemo() {
  const { success } = useToast();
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
      onSubmit={(value, otherText) =>
        success("Tone picked", { description: otherText ?? value })
      }
      onSkip={() =>
        success("Skipped", { description: "The agent will decide." })
      }
    />
  );
}

function PermissionRequestDemo() {
  const { success } = useToast();
  return (
    <Stack>
      <PermissionRequest
        title="Allow network access?"
        description="The agent wants to fetch the public changelog."
        scopes={["Read public pages", "No sign-in"]}
        riskLevel="low"
        onDecision={(decision) =>
          success("Permission", { description: decision })
        }
      />
      <PermissionRequestStack
        requests={[
          {
            id: "fs",
            title: "Write to the workspace?",
            scopes: ["apps/docs"],
            riskLevel: "medium",
          },
          {
            id: "shell",
            title: "Run the test suite?",
            command: "pnpm test",
            riskLevel: "low",
          },
        ]}
        onDecision={(id, decision) =>
          success("Permission", { description: `${id}: ${decision}` })
        }
      />
    </Stack>
  );
}

function RunControlsDemo() {
  const [state, setState] = useState<
    "running" | "paused" | "stopped" | "done" | "error"
  >("running");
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
}

function AgentSteeringDemo() {
  const [queued, setQueued] = useState<{ id: string; text: string }[]>([
    { id: "q1", text: "Keep the headline short" },
  ]);
  return (
    <AgentSteering
      queued={queued}
      presets={[
        { id: "short", label: "Keep it short" },
        { id: "tests", label: "Add tests first" },
      ]}
      onSubmit={(text) =>
        setQueued((items) => [...items, { id: String(Date.now()), text }])
      }
      onRemoveQueued={(id) =>
        setQueued((items) => items.filter((item) => item.id !== id))
      }
    />
  );
}

const DIFF = [
  "--- a/apps/docs/app/page.tsx",
  "+++ b/apps/docs/app/page.tsx",
  "@@ -1,3 +1,3 @@",
  ' const title = "Northloop";',
  '-const headline = "Welcome";',
  '+const headline = "Ship calmer releases";',
  " export default title;",
].join("\n");

export const DEMOS: Record<ComponentSlug, ComponentType> = {
  button: () => (
    <Stack>
      <Row>
        <Button variant="primary">Get started</Button>
        <Button>Continue</Button>
        <Button variant="secondary-2">Skip</Button>
        <Button variant="danger">Delete project</Button>
        <Button variant="danger-quiet">Delete</Button>
        <Button variant="soft">Soft</Button>
        <Button variant="link">Learn more</Button>
      </Row>
      <Row>
        <Button variant="primary" size="xs">
          Extra small
        </Button>
        <Button variant="primary" size="sm">
          Small
        </Button>
        <Button variant="primary" size="md">
          Medium
        </Button>
        <Button variant="primary" size="lg">
          Large
        </Button>
        <Button variant="primary" size="xl">
          Extra large
        </Button>
      </Row>
      <Row>
        <Button size="xs">Extra small</Button>
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
        <Button size="xl">Extra large</Button>
      </Row>
      <Row>
        <Button variant="primary" icon={<PlusIcon />}>
          New project
        </Button>
        <Button iconEnd={<ArrowRightIcon />}>Next step</Button>
        <Button variant="primary" badge={4}>
          Review
        </Button>
        <Button shortcut={["⌘", "K"]}>Search</Button>
        <Button loading loadingLabel="Saving">
          Save
        </Button>
        <Button done>Saved</Button>
        <Button variant="primary" disabled>
          Unavailable
        </Button>
        <Button disabled>Disabled</Button>
      </Row>
    </Stack>
  ),
  "icon-button": () => (
    <Row>
      <IconButton aria-label="Add" variant="primary">
        <PlusIcon />
      </IconButton>
      <IconButton aria-label="Add" variant="secondary">
        <PlusIcon />
      </IconButton>
      <IconButton aria-label="Spark">
        <SparkIcon />
      </IconButton>
      <IconButton aria-label="Add small" size="sm" variant="secondary">
        <PlusIcon />
      </IconButton>
      <IconButton aria-label="Add large" size="lg" variant="secondary">
        <PlusIcon />
      </IconButton>
      <IconButton aria-label="Loading" loading variant="secondary">
        <PlusIcon />
      </IconButton>
    </Row>
  ),
  "button-group": () => (
    <Stack>
      <div>
        <ButtonGroup aria-label="View mode">
          <Button variant="secondary">Day</Button>
          <Button variant="secondary">Week</Button>
          <Button variant="secondary">Month</Button>
        </ButtonGroup>
      </div>
      <div>
        <ButtonGroup aria-label="Alignment" attached={false}>
          <Button variant="secondary">Left</Button>
          <Button variant="secondary">Center</Button>
          <Button variant="secondary">Right</Button>
        </ButtonGroup>
      </div>
    </Stack>
  ),
  "split-button": () => (
    <Row>
      <SplitButton
        menuItems={[
          { label: "Publish now", shortcut: "⌘P" },
          { label: "Schedule…", shortcut: "⌘S" },
          { label: "Save draft", disabled: true },
        ]}
      >
        Publish
      </SplitButton>
      <SplitButton
        variant="secondary"
        menuItems={[
          { label: "Export as PDF" },
          { label: "Export as CSV" },
          { label: "Delete", destructive: true },
        ]}
      >
        Export
      </SplitButton>
    </Row>
  ),
  "action-button": ActionButtonDemo,
  "copy-button": () => (
    <Row>
      <CopyButton value="npx shadcn@latest add @pixoui/button">
        Copy install command
      </CopyButton>
      <CopyButton value="hello@example.com" iconOnly aria-label="Copy email" />
    </Row>
  ),
  "confirm-button": () => (
    <Row>
      <ConfirmButton>Delete project</ConfirmButton>
      <ConfirmButton mode="hold">Hold to delete</ConfirmButton>
    </Row>
  ),
  "sign-in-buttons": () => (
    <div className="max-w-sm">
      <SignInButtons />
    </div>
  ),
  input: () => (
    <Stack>
      <Field
        label="Project name"
        hint="Required"
        description="Shown in the workspace switcher."
        htmlFor="demo-project-name"
      >
        <Input id="demo-project-name" placeholder="Northloop" />
      </Field>
      <Field
        label="Email"
        error="That address looks incomplete."
        htmlFor="demo-email"
      >
        <Input
          id="demo-email"
          type="email"
          defaultValue="priyanshu@"
          aria-invalid
        />
      </Field>
      <Row>
        <Input
          size="sm"
          placeholder="Small"
          aria-label="Small input"
          className="w-36"
        />
        <Input
          size="lg"
          placeholder="Large"
          aria-label="Large input"
          className="w-36"
        />
        <Input
          prefix="₹"
          suffix="INR"
          inputMode="numeric"
          defaultValue="5000"
          aria-label="Budget"
          className="w-44"
        />
        <Input
          defaultValue="priyanshu"
          valid
          aria-label="Username"
          className="w-40"
        />
      </Row>
    </Stack>
  ),
  textarea: () => (
    <Stack>
      <Textarea
        placeholder="Write a short brief…"
        aria-label="Brief"
        rows={3}
      />
      <Textarea
        defaultValue="This one is marked invalid."
        aria-label="Invalid brief"
        aria-invalid
        rows={2}
      />
    </Stack>
  ),
  "search-field": () => (
    <div className="max-w-sm">
      <SearchField placeholder="Search projects" aria-label="Search projects" />
    </div>
  ),
  "secret-field": () => (
    <div className="max-w-sm">
      <SecretField
        placeholder="API key"
        aria-label="API key"
        defaultValue="sk-demo-key"
        autoComplete="off"
      />
    </div>
  ),
  "inline-edit": InlineEditDemo,
  checkbox: () => (
    <Stack>
      <CheckboxRow
        label="Email updates"
        description="Weekly digest only."
        defaultChecked
      />
      <CheckboxRow label="Select all files" checked="indeterminate" />
      <CheckboxRow label="Disabled option" disabled />
      <Row>
        <Checkbox aria-label="Bare checkbox" defaultChecked />
        <Checkbox aria-label="Bare large checkbox" size="lg" />
      </Row>
    </Stack>
  ),
  "radio-group": () => (
    <RadioGroup
      aria-label="Plan"
      defaultValue="pro"
      options={[
        { value: "free", label: "Free", description: "For trying things out." },
        { value: "pro", label: "Pro", description: "For everyday work." },
        { value: "team", label: "Team", disabled: true },
      ]}
    />
  ),
  switch: () => (
    <Stack>
      <SwitchRow
        label="Notifications"
        description="Push and email."
        defaultChecked
      />
      <SwitchRow label="Auto-save" trailing />
      <Row>
        <Switch aria-label="Bare switch" defaultChecked />
        <Switch aria-label="Bare large switch" size="lg" />
      </Row>
    </Stack>
  ),
  "segmented-control": () => (
    <Stack>
      <div>
        <SegmentedControl
          aria-label="View"
          defaultValue="list"
          options={[
            { value: "list", label: "List", count: 12 },
            { value: "board", label: "Board", count: 4 },
            { value: "calendar", label: "Calendar" },
          ]}
        />
      </div>
      <div>
        <SegmentedControl
          aria-label="Range"
          size="sm"
          defaultValue="week"
          options={[
            { value: "day", label: "Day" },
            { value: "week", label: "Week" },
            { value: "month", label: "Month", disabled: true },
          ]}
        />
      </div>
    </Stack>
  ),
  "chip-group": () => (
    <ChipGroup
      aria-label="Topics"
      defaultValue={["design"]}
      options={[
        { value: "design", label: "Design" },
        { value: "code", label: "Code" },
        { value: "ai", label: "AI" },
        { value: "docs", label: "Docs" },
      ]}
    />
  ),
  toast: ToastDemo,
  alert: () => (
    <Stack>
      <Alert
        variant="success"
        title="Saved"
        description="Your changes are live."
        dismissible
      />
      <Alert
        variant="warning"
        title="Storage almost full"
        description="You have used 92% of your plan."
        action={
          <Button size="sm" variant="secondary">
            Upgrade
          </Button>
        }
      />
      <Alert
        variant="danger"
        title="Sync failed"
        description="Check your connection and retry."
      />
    </Stack>
  ),
  banner: () => (
    <Stack>
      <Banner variant="accent" dismissible>
        A new version is available.
      </Banner>
      <Banner variant="neutral">
        Scheduled maintenance on Sunday, 2–3 AM IST.
      </Banner>
    </Stack>
  ),
  badge: () => (
    <Row>
      <Badge tone="success" dot>
        Active
      </Badge>
      <Badge tone="warning" variant="outline">
        Pending
      </Badge>
      <Badge tone="accent">Pro</Badge>
      <Badge tone="danger" variant="solid">
        Failed
      </Badge>
      <Badge tone="info" size="md">
        Beta
      </Badge>
      <BadgeCount count={7} />
      <BadgeCount count={128} />
    </Row>
  ),
  chip: ChipDemo,
  "status-dot": () => (
    <Row>
      <StatusDot tone="success" pulse label="Live" showLabel />
      <StatusDot tone="warning" label="Degraded" showLabel />
      <StatusDot tone="danger" label="Down" showLabel />
      <StatusDot tone="neutral" label="Idle" showLabel />
      <StatusDot tone="accent" size="lg" label="Accent" />
    </Row>
  ),
  meter: () => (
    <Stack>
      <Meter label="Storage" value={72} valueText="72%" />
      <Meter label="Bandwidth" value={93} valueText="93%" />
      <Meter
        label="Seats"
        value={4}
        max={12}
        valueText="4 of 12"
        tone="accent"
      />
    </Stack>
  ),
  avatar: () => (
    <Row>
      <Avatar name="Asha Rao" status="success" />
      <Avatar name="Kabir Singh" size="lg" />
      <AvatarGroup max={3} aria-label="Project members">
        <Avatar name="Asha Rao" />
        <Avatar name="Kabir Singh" />
        <Avatar name="Meera Nair" />
        <Avatar name="Dev Patel" />
        <Avatar name="Ira Bose" />
      </AvatarGroup>
    </Row>
  ),
  "list-row": () => (
    <div className="flex flex-col">
      <ListRow
        leading={<Avatar name="Asha Rao" size="sm" />}
        title="Asha Rao"
        description="asha@example.com"
        trailing={
          <Badge tone="success" dot>
            Active
          </Badge>
        }
        onClick={() => undefined}
      />
      <ListRow
        leading={<Avatar name="Kabir Singh" size="sm" />}
        title="Kabir Singh"
        description="kabir@example.com"
        trailing={
          <Badge tone="warning" variant="outline">
            Invited
          </Badge>
        }
      />
    </div>
  ),
  "key-value-list": () => (
    <KeyValueList
      items={[
        { key: "Plan", value: "Pro" },
        { key: "Seats", value: "12" },
        { key: "Renews", value: "12 Jan 2027" },
      ]}
    />
  ),
  kbd: () => (
    <Row>
      <span className="flex items-center gap-2 text-secondary">
        Search <Kbd keys={["⌘", "K"]} />
      </span>
      <span className="flex items-center gap-2 text-secondary">
        Close <Kbd>Esc</Kbd>
      </span>
      <span className="flex items-center gap-2 text-secondary">
        Save <Kbd size="sm" keys={["⌘", "S"]} />
      </span>
    </Row>
  ),
  "dropdown-menu": () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">Project actions</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>Project</DropdownMenuLabel>
        <DropdownMenuItem shortcut="⌘E">Rename</DropdownMenuItem>
        <DropdownMenuItem shortcut="⌘D">Duplicate</DropdownMenuItem>
        <DropdownMenuCheckboxItem checked>
          Show in sidebar
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive>Delete project</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  tabs: () => (
    <Stack>
      <Tabs defaultValue="overview" variant="pill">
        <TabsList
          aria-label="Project sections"
          options={[
            { value: "overview", label: "Overview" },
            { value: "activity", label: "Activity", count: 4 },
            { value: "settings", label: "Settings" },
          ]}
        />
        <TabsPanel value="overview">
          <p className="pt-3 text-secondary">
            Overview panel — arrow keys move between tabs.
          </p>
        </TabsPanel>
        <TabsPanel value="activity">
          <p className="pt-3 text-secondary">Four new events this week.</p>
        </TabsPanel>
        <TabsPanel value="settings">
          <p className="pt-3 text-secondary">Settings panel.</p>
        </TabsPanel>
      </Tabs>
      <Tabs defaultValue="code">
        <TabsList
          aria-label="File view"
          options={[
            { value: "code", label: "Code" },
            { value: "preview", label: "Preview" },
          ]}
        />
        <TabsPanel value="code">
          <p className="pt-3 text-secondary">Underline variant.</p>
        </TabsPanel>
        <TabsPanel value="preview">
          <p className="pt-3 text-secondary">Preview panel.</p>
        </TabsPanel>
      </Tabs>
    </Stack>
  ),
  tooltip: () => (
    <Row>
      <Tooltip label="Create a new project" shortcut="⌘N">
        <IconButton aria-label="Create project" variant="primary">
          <SparkIcon />
        </IconButton>
      </Tooltip>
      <Tooltip label="Hover or focus me" side="bottom">
        <Button variant="secondary">Tooltip below</Button>
      </Tooltip>
    </Row>
  ),
  dialog: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">Open dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Publish project?</DialogTitle>
          <DialogDescription>
            Anyone with the link will be able to view it.
          </DialogDescription>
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
  ),
  drawer: () => (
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
          <SwitchRow label="Auto-save" />
        </div>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button>Done</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
  popover: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary">Popover</Button>
      </PopoverTrigger>
      <PopoverContent>
        <p className="text-[length:var(--pixoui-text-body)]">
          Small floating panel for extra detail. It can hold interactive content
          and stays open until dismissed.
        </p>
      </PopoverContent>
    </Popover>
  ),
  "data-table": () => (
    <DataTable
      caption="Team members"
      selectable
      pageSize={4}
      columns={[
        {
          key: "name",
          header: "Name",
          accessor: (row) => row.name,
          sortable: true,
        },
        {
          key: "role",
          header: "Role",
          accessor: (row) => row.role,
          sortable: true,
        },
        {
          key: "projects",
          header: "Projects",
          accessor: (row) => row.projects,
          sortable: true,
          align: "end",
        },
        {
          key: "status",
          header: "Status",
          render: (row) => (
            <Badge tone={row.status === "Active" ? "success" : "warning"} dot>
              {row.status}
            </Badge>
          ),
        },
      ]}
      data={[
        {
          id: "m1",
          name: "Asha Rao",
          role: "Designer",
          projects: 8,
          status: "Active",
        },
        {
          id: "m2",
          name: "Rohan Mehta",
          role: "Engineer",
          projects: 12,
          status: "Active",
        },
        {
          id: "m3",
          name: "Kavya Nair",
          role: "Designer",
          projects: 5,
          status: "Invited",
        },
        {
          id: "m4",
          name: "Dev Patel",
          role: "Product",
          projects: 3,
          status: "Active",
        },
        {
          id: "m5",
          name: "Meera Joshi",
          role: "Engineer",
          projects: 9,
          status: "Active",
        },
        {
          id: "m6",
          name: "Arjun Rao",
          role: "Designer",
          projects: 7,
          status: "Invited",
        },
      ]}
      rowKey={(row) => row.id}
      getRowLabel={(row) => `Select ${row.name}`}
    />
  ),
  "chat-composer": ChatComposerDemo,
  "prompt-input": PromptInputDemo,
  "ai-field": AIFieldDemo,
  "chat-card": () => (
    <Stack>
      <ChatCard variant="user" name="You" onEdit={() => undefined}>
        Update the landing headline and run the checks.
      </ChatCard>
      <ChatCard
        variant="assistant"
        name="Northloop agent"
        copyText="Draft ready for your review."
        onRetry={() => undefined}
      >
        Draft ready for your review — the diff is the only change.
      </ChatCard>
      <ChatCard variant="assistant" name="Northloop agent" streaming>
        Writing the summary…
      </ChatCard>
    </Stack>
  ),
  "thinking-state": () => (
    <ThinkingState
      status="streaming"
      words="Checking the workspace"
      elapsedSeconds={8}
    >
      <StepList
        steps={[
          { id: "s1", title: "Read the project files", status: "done" },
          {
            id: "s2",
            title: "Draft the change",
            status: "active",
            detail: "Two files touched so far.",
          },
          { id: "s3", title: "Run the checks", status: "pending" },
        ]}
      />
    </ThinkingState>
  ),
  "thinking-indicator": () => (
    <Row>
      <ThinkingIndicator labels={["Reading files", "Planning", "Writing"]} />
      <ThinkingIndicator variant="orb" label="Working" />
      <ThinkingIndicator size="sm" showLabel={false} />
    </Row>
  ),
  "streaming-text": StreamingTextDemo,
  "chain-of-thought": () => (
    <ChainOfThought
      steps={[
        {
          id: "c1",
          title: "Located the headline component",
          status: "done",
          durationMs: 2400,
        },
        {
          id: "c2",
          title: "Compared tone options",
          status: "running",
          tools: [{ label: "search_files", status: "done", durationMs: 420 }],
        },
        { id: "c3", title: "Verify the build", status: "pending" },
      ]}
    />
  ),
  "tool-call": () => (
    <Stack>
      <ToolCall
        name="search_files"
        functionName="grep"
        status="success"
        durationMs={420}
        args={{ query: "export function Button", api_key: "sk-demo-not-real" }}
        result={{ matches: 3, files: ["button.tsx", "index.ts"] }}
      />
      <ToolCall name="run_tests" status="running" args={{ suite: "ui" }} />
    </Stack>
  ),
  "code-block": () => (
    <CodeBlock
      filename="example.tsx"
      language="tsx"
      lineNumbers
      code={"export function Hello() {\n  return <p>Hello from PixoUI</p>;\n}"}
    />
  ),
  "terminal-output": () => (
    <TerminalOutput
      command="pnpm build"
      exitCode={0}
      durationMs={8200}
      output={["Compiling routes…", "✓ Build finished", "2 routes prerendered"]}
    />
  ),
  "inline-diff": () => <InlineDiff highlightWords diff={DIFF} />,
  "file-edits": () => (
    <FileEdits
      files={[
        {
          id: "f1",
          path: "apps/docs/app/page.tsx",
          additions: 2,
          deletions: 1,
          children: <InlineDiff hideHeader highlightWords diff={DIFF} />,
        },
        {
          id: "f2",
          path: "apps/docs/app/layout.tsx",
          additions: 1,
          deletions: 0,
        },
      ]}
      onAccept={() => undefined}
      onReject={() => undefined}
    />
  ),
  "agent-status": () => (
    <Stack>
      <AgentStatus
        state="working"
        label="Working on your request"
        elapsedSeconds={12}
      />
      <AgentStatus state="waiting" />
      <AgentStatus state="done" elapsedSeconds={48} />
      <AgentStatus state="error" label="Run failed" />
    </Stack>
  ),
  "agent-avatar": () => (
    <Row>
      <AgentAvatar name="Northloop agent" state="working" />
      <AgentAvatar name="Planner" state="waiting" size="lg" />
      <AgentAvatar name="Builder" state="done" size="sm" />
      <AgentAvatar name="Reviewer" />
    </Row>
  ),
  "step-list": () => (
    <StepList
      steps={[
        { id: "s1", title: "Read the project files", status: "done" },
        {
          id: "s2",
          title: "Draft the change",
          status: "active",
          detail: "Two files touched so far.",
        },
        { id: "s3", title: "Run the checks", status: "pending" },
      ]}
    />
  ),
  "agent-plan": () => (
    <AgentPlan
      description="Three steps, then a review before anything ships."
      steps={[
        { id: "p1", title: "Read the current headline", status: "done" },
        {
          id: "p2",
          title: "Draft the replacement",
          status: "running",
          detail: "Two options drafted so far.",
        },
        { id: "p3", title: "Run the checks", status: "pending" },
      ]}
      onApprove={() => undefined}
      onEditStep={() => undefined}
      onMoveStep={() => undefined}
    />
  ),
  "background-runs": () => (
    <BackgroundRuns
      runs={[
        {
          id: "r1",
          title: "Nightly checks",
          status: "running",
          elapsedSeconds: 95,
          progress: 62,
        },
        { id: "r2", title: "Docs build", status: "queued" },
        { id: "r3", title: "Icon audit", status: "done", elapsedSeconds: 240 },
      ]}
      onCancel={() => undefined}
      onOpen={() => undefined}
    />
  ),
  "agent-steering": AgentSteeringDemo,
  "run-controls": RunControlsDemo,
  "agent-handoff": () => (
    <AgentHandoff
      from={{ name: "Planner", role: "Planning" }}
      to={{ name: "Builder", role: "Implementation" }}
      reason="The plan is approved and ready to build."
      contextSummary="Headline options, chosen tone, and the two files in scope travel with the handoff."
      onAccept={() => undefined}
      onDecline={() => undefined}
    />
  ),
  "approval-card": ApprovalCardDemo,
  "clarifying-question": ClarifyingQuestionDemo,
  "permission-request": PermissionRequestDemo,
  "usage-meter": () => (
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
  ),
  "context-window": () => (
    <Stack>
      <ContextWindow
        used={82000}
        total={128000}
        segments={[
          { label: "System", tokens: 6000, tone: "neutral" },
          { label: "History", tokens: 54000, tone: "accent" },
          { label: "Tools", tokens: 22000, tone: "info" },
        ]}
      />
      <ContextWindow used={118000} total={128000} variant="ring" />
    </Stack>
  ),
  "context-compaction": () => (
    <Stack>
      <ContextCompaction
        status="done"
        beforeTokens={118000}
        afterTokens={36000}
        durationMs={1400}
        summary="Earlier turns were summarised into decisions, open questions and file references."
      />
      <ContextCompaction status="running" beforeTokens={121000} />
    </Stack>
  ),
};

/** Renders one component demo inside the providers demos may need. */
export function DemoPreview({ slug }: { slug: ComponentSlug }) {
  const Demo = DEMOS[slug];
  return (
    <ToastProvider>
      <TooltipProvider>
        <Demo />
      </TooltipProvider>
    </ToastProvider>
  );
}
