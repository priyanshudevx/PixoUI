"use client";

import { ArrowRightIcon, CheckIcon, SparkIcon } from "@pixoui/icons";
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
  Banner,
  Button,
  ButtonGroup,
  ChainOfThought,
  ChatCard,
  ChatComposer,
  CheckboxRow,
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
import { useEffect, useState } from "react";
import { IconsSection } from "./icons-section";

type Theme = "light" | "dark";
type Style = "lively" | "quiet";

export default function Home() {
  return (
    <ToastProvider>
      <TooltipProvider>
        <Showcase />
      </TooltipProvider>
    </ToastProvider>
  );
}

function Showcase() {
  const { success } = useToast();
  const [theme, setTheme] = useState<Theme>("light");
  const [style, setStyle] = useState<Style>("lively");
  const [actionState, setActionState] = useState<
    "rest" | "pending" | "done" | "error"
  >("rest");
  const [slug, setSlug] = useState("northloop");
  const [projectName, setProjectName] = useState("Northloop");
  const [chatStatus, setChatStatus] = useState<
    "ready" | "submitted" | "streaming" | "error"
  >("ready");
  const [answerKey, setAnswerKey] = useState(0);
  const [aiLoading, setAiLoading] = useState(false);
  const [runState, setRunState] = useState<
    "running" | "paused" | "stopped" | "done" | "error"
  >("running");
  const [queued, setQueued] = useState<{ id: string; text: string }[]>([
    { id: "q1", text: "Keep the headline short" },
  ]);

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
          <SplitButton
            menuItems={[
              { label: "Publish now", shortcut: "⌘P" },
              { label: "Schedule…", shortcut: "⌘S" },
              { label: "Save draft", disabled: true },
            ]}
          >
            Publish
          </SplitButton>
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

      <section className="flex flex-col gap-4 rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)] p-[var(--pixoui-card-padding)] shadow-[var(--pixoui-shadow-resting)]">
        <h2 className="text-[length:var(--pixoui-text-title)] leading-[var(--pixoui-leading-title)] font-[var(--pixoui-weight-medium)]">
          Controls
        </h2>
        <SegmentedControl
          aria-label="View"
          defaultValue="list"
          options={[
            { value: "list", label: "List", count: 12 },
            { value: "board", label: "Board", count: 4 },
            { value: "calendar", label: "Calendar" },
          ]}
        />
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
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-3">
            <CheckboxRow
              label="Email updates"
              description="Weekly digest only."
              defaultChecked
            />
            <CheckboxRow label="Select all files" checked="indeterminate" />
            <SwitchRow
              label="Notifications"
              description="Push and email."
              defaultChecked
            />
            <SwitchRow label="Auto-save" trailing />
          </div>
          <RadioGroup
            aria-label="Plan"
            defaultValue="pro"
            options={[
              {
                value: "free",
                label: "Free",
                description: "For trying things out.",
              },
              { value: "pro", label: "Pro", description: "For everyday work." },
              { value: "team", label: "Team", disabled: true },
            ]}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <SearchField
            placeholder="Search projects"
            aria-label="Search projects"
          />
          <SecretField
            placeholder="API key"
            aria-label="API key"
            defaultValue="sk-demo-key"
          />
        </div>
        <Textarea
          placeholder="Write a short brief…"
          aria-label="Brief"
          rows={3}
        />
        <p className="flex items-center gap-2 text-[var(--pixoui-text-secondary)]">
          Project name:{" "}
          <InlineEdit
            value={projectName}
            onCommit={setProjectName}
            editLabel="Edit project name"
          />
          <span className="text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
            Enter saves, <Kbd>Esc</Kbd> cancels
          </span>
        </p>
      </section>

      <section className="flex flex-col gap-4 rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)] p-[var(--pixoui-card-padding)] shadow-[var(--pixoui-shadow-resting)]">
        <h2 className="text-[length:var(--pixoui-text-title)] leading-[var(--pixoui-leading-title)] font-[var(--pixoui-weight-medium)]">
          Feedback and display
        </h2>
        <Banner variant="accent" dismissible>
          Batch 2 is live — controls, overlays and the data table.
        </Banner>
        <Alert
          variant="success"
          title="Saved"
          description="Your changes are live."
          dismissible
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            onClick={() =>
              success("Project saved", { description: "All changes synced." })
            }
          >
            Show toast
          </Button>
          <Badge tone="success" dot>
            Active
          </Badge>
          <Badge tone="warning" variant="outline">
            Pending
          </Badge>
          <Badge tone="accent">Pro</Badge>
          <StatusDot tone="success" pulse label="Live" showLabel />
          <span className="flex items-center gap-1 text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
            Search <Kbd keys={["⌘", "K"]} />
          </span>
        </div>
        <Meter label="Storage" value={72} valueText="72%" />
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
        <div className="flex flex-wrap items-center gap-4">
          <AvatarGroup max={3} aria-label="Project members">
            <Avatar name="Asha Rao" />
            <Avatar name="Kabir Singh" />
            <Avatar name="Meera Nair" />
            <Avatar name="Dev Patel" />
            <Avatar name="Ira Bose" />
          </AvatarGroup>
          <KeyValueList
            items={[
              { key: "Plan", value: "Pro" },
              { key: "Seats", value: "12" },
            ]}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)] p-[var(--pixoui-card-padding)] shadow-[var(--pixoui-shadow-resting)]">
        <h2 className="text-[length:var(--pixoui-text-title)] leading-[var(--pixoui-leading-title)] font-[var(--pixoui-weight-medium)]">
          Overlays
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary">Project actions</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Project</DropdownMenuLabel>
              <DropdownMenuItem shortcut="⌘E">Rename</DropdownMenuItem>
              <DropdownMenuItem shortcut="⌘D">Duplicate</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem destructive>Delete project</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="secondary">Popover</Button>
            </PopoverTrigger>
            <PopoverContent>
              <p className="text-[length:var(--pixoui-text-body)]">
                Small floating panel for extra detail.
              </p>
            </PopoverContent>
          </Popover>
          <Tooltip label="Create a new project" shortcut="⌘N">
            <IconButton aria-label="Create project" variant="primary">
              <SparkIcon />
            </IconButton>
          </Tooltip>
        </div>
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
            <p className="pt-3 text-[var(--pixoui-text-secondary)]">
              Overview panel — arrow keys move between tabs.
            </p>
          </TabsPanel>
          <TabsPanel value="activity">
            <p className="pt-3 text-[var(--pixoui-text-secondary)]">
              Four new events this week.
            </p>
          </TabsPanel>
          <TabsPanel value="settings">
            <p className="pt-3 text-[var(--pixoui-text-secondary)]">
              Settings panel.
            </p>
          </TabsPanel>
        </Tabs>
      </section>

      <section className="flex flex-col gap-4 rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)] p-[var(--pixoui-card-padding)] shadow-[var(--pixoui-shadow-resting)]">
        <h2 className="text-[length:var(--pixoui-text-title)] leading-[var(--pixoui-leading-title)] font-[var(--pixoui-weight-medium)]">
          AI components
        </h2>
        <div className="flex items-center gap-3">
          <AgentAvatar name="Northloop agent" state="working" />
          <AgentStatus
            state="working"
            label="Working on your request"
            elapsedSeconds={12}
          />
          <span className="ml-auto">
            <ThinkingIndicator
              labels={["Reading files", "Planning", "Writing"]}
            />
          </span>
        </div>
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
        <ToolCall
          name="search_files"
          functionName="grep"
          status="success"
          durationMs={420}
          args={{
            query: "export function Button",
            api_key: "sk-demo-not-real",
          }}
          result={{ matches: 3, files: ["button.tsx", "index.ts"] }}
          defaultOpen={false}
        />
        <StreamingText
          key={answerKey}
          writeIn
          text="Here is the summary you asked for. The button family, input states and overlays are in place, and the AI components now sit on the same token layer."
        />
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
          onDeny={() =>
            success("Denied", { description: "Nothing was changed." })
          }
        />
        <ChatComposer
          status={chatStatus}
          placeholder="Ask the agent…"
          modelSlot={<Badge tone="neutral">Model · Balanced</Badge>}
          effort={2}
          onSubmit={() => {
            setChatStatus("streaming");
            setAnswerKey((key) => key + 1);
            window.setTimeout(() => setChatStatus("ready"), 2400);
          }}
          onStop={() => setChatStatus("ready")}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <PromptInput
            placeholder="Try a prompt…"
            suggestions={["Summarise this page", "Draft a release note"]}
            onSubmit={(text) => success("Prompt sent", { description: text })}
          />
          <AIField
            placeholder="Headline idea"
            loading={aiLoading}
            onGenerate={() => {
              setAiLoading(true);
              window.setTimeout(() => setAiLoading(false), 1600);
            }}
          />
        </div>
        <ClarifyingQuestion
          question="Which tone should the reply use?"
          variant="chips"
          allowOther
          options={[
            { value: "warm", label: "Warm" },
            { value: "direct", label: "Direct" },
            { value: "playful", label: "Playful" },
          ]}
          onSubmit={(value) => success("Tone picked", { description: value })}
          onSkip={() =>
            success("Skipped", { description: "The agent will decide." })
          }
        />
        <PermissionRequest
          title="Allow network access?"
          description="The agent wants to fetch the public changelog."
          scopes={["Read public pages", "No sign-in"]}
          riskLevel="low"
          onDecision={(decision) =>
            success("Permission", { description: decision })
          }
        />
        <CodeBlock
          filename="example.tsx"
          language="tsx"
          lineNumbers
          code={
            "export function Hello() {\n  return <p>Hello from PixoUI</p>;\n}"
          }
        />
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
      </section>

      <section className="flex flex-col gap-4 rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)] p-[var(--pixoui-card-padding)] shadow-[var(--pixoui-shadow-resting)]">
        <h2 className="text-[length:var(--pixoui-text-title)] leading-[var(--pixoui-leading-title)] font-[var(--pixoui-weight-medium)]">
          Agent run
        </h2>
        <ChatCard
          variant="user"
          name="You"
          onEdit={() =>
            success("Edit", {
              description: "Message editing is a host action.",
            })
          }
        >
          Update the landing headline and run the checks.
        </ChatCard>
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
          onApprove={() => success("Plan approved")}
        />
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
              tools: [
                { label: "search_files", status: "done", durationMs: 420 },
              ],
            },
            { id: "c3", title: "Verify the build", status: "pending" },
          ]}
        />
        <TerminalOutput
          command="pnpm build"
          exitCode={0}
          durationMs={8200}
          output={[
            "Compiling routes…",
            "✓ Build finished",
            "2 routes prerendered",
          ]}
        />
        <FileEdits
          files={[
            {
              id: "f1",
              path: "apps/docs/app/page.tsx",
              additions: 2,
              deletions: 1,
              children: (
                <InlineDiff
                  hideHeader
                  highlightWords
                  diff={
                    '--- a/apps/docs/app/page.tsx\n+++ b/apps/docs/app/page.tsx\n@@ -1,3 +1,3 @@\n const title = "Northloop";\n-const headline = "Welcome";\n+const headline = "Ship calmer releases";\n export default title;'
                  }
                />
              ),
            },
          ]}
          onAccept={() => success("Change accepted")}
          onReject={() => success("Change rejected")}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <ContextWindow
            used={82000}
            total={128000}
            segments={[
              { label: "System", tokens: 6000, tone: "neutral" },
              { label: "History", tokens: 54000, tone: "accent" },
              { label: "Tools", tokens: 22000, tone: "info" },
            ]}
          />
          <ContextCompaction
            status="done"
            beforeTokens={118000}
            afterTokens={36000}
            durationMs={1400}
            summary="Earlier turns were summarised into decisions, open questions and file references."
          />
        </div>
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
            {
              id: "r3",
              title: "Icon audit",
              status: "done",
              elapsedSeconds: 240,
            },
          ]}
          onCancel={(run) =>
            success("Run cancelled", { description: run.title })
          }
          onOpen={(run) => success("Open run", { description: run.title })}
        />
        <RunControls
          state={runState}
          elapsedSeconds={95}
          onPause={() => setRunState("paused")}
          onResume={() => setRunState("running")}
          onStop={() => setRunState("stopped")}
          onRestart={() => setRunState("running")}
        />
        <AgentSteering
          queued={queued}
          presets={[
            { id: "short", label: "Keep it short" },
            { id: "tests", label: "Add tests first" },
          ]}
          onSubmit={(text) => {
            setQueued((items) => [...items, { id: String(Date.now()), text }]);
          }}
          onRemoveQueued={(id) =>
            setQueued((items) => items.filter((item) => item.id !== id))
          }
          onPause={() => setRunState("paused")}
          onRedirect={(text) => {
            success("Redirected", { description: text });
          }}
        />
        <AgentHandoff
          from={{ name: "Planner", role: "Planning" }}
          to={{ name: "Builder", role: "Implementation" }}
          reason="The plan is approved and ready to build."
          contextSummary="Headline options, chosen tone, and the two files in scope travel with the handoff."
          onAccept={() => success("Handoff accepted")}
          onDecline={() => success("Handoff declined")}
        />
        <ChatCard
          variant="assistant"
          name="Northloop agent"
          copyText="Draft ready for your review."
        >
          Draft ready for your review — the diff above is the only change.
        </ChatCard>
      </section>

      <section className="flex flex-col gap-4 rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)] p-[var(--pixoui-card-padding)] shadow-[var(--pixoui-shadow-resting)]">
        <h2 className="text-[length:var(--pixoui-text-title)] leading-[var(--pixoui-leading-title)] font-[var(--pixoui-weight-medium)]">
          Data table
        </h2>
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
                <Badge
                  tone={row.status === "Active" ? "success" : "warning"}
                  dot
                >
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
      </section>

      <IconsSection />
    </main>
  );
}
