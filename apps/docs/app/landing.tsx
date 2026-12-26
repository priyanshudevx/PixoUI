"use client";

import {
  ChevronDownIcon,
  IconAccessibility,
  IconAiChat,
  IconArrowRight,
  IconBellAdd,
  IconBolt,
  IconBookOpen,
  IconBraces,
  IconCalendar,
  IconCamera,
  IconChat,
  IconCheck,
  IconClose,
  IconCode,
  IconComponents,
  IconDatabase,
  IconGlobeStand,
  IconHeart,
  IconHome,
  IconMagicWand,
  IconMail,
  IconMenu,
  IconMoon,
  IconMusic,
  IconRobot,
  IconSearch,
  IconSettings,
  IconShield,
  IconStar,
  IconSun,
  IconSwatches,
  IconTerminal,
  IconTheming,
  IconUser,
} from "@pixoui/icons";
import {
  AgentAvatar,
  AgentStatus,
  Alert,
  ApprovalCard,
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  ChatComposer,
  CheckboxRow,
  ChipGroup,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Field,
  IconButton,
  Input,
  Kbd,
  Meter,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SearchField,
  SegmentedControl,
  StatusDot,
  StepList,
  SwitchRow,
  Tabs,
  TabsList,
  TabsPanel,
  ThinkingState,
  ToastProvider,
  ToolCall,
  Tooltip,
  TooltipProvider,
  useToast,
} from "@pixoui/ui";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { ThemeStyleSwitch } from "./theme-switch";

const GITHUB_URL = "https://github.com/priyanshudevx/PixoUI";
const INSTALL_COMMAND = "npx shadcn@latest add @pixoui/foundation";

const focusClasses =
  "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]";
const navLinkClasses = `rounded-[var(--pixoui-radius-control)] px-2 py-1 text-[var(--pixoui-text-secondary)] hover:text-[var(--pixoui-foreground)] ${focusClasses}`;
const panelClasses =
  "rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)] shadow-[var(--pixoui-shadow-resting)] ring-1 ring-[var(--pixoui-border-subtle)]";
const eyebrowClasses =
  "text-[length:var(--pixoui-text-caption)] font-[var(--pixoui-weight-medium)] tracking-wide text-[var(--pixoui-accent-strong)] uppercase";
const sectionTitleClasses =
  "text-[length:clamp(1.5rem,3.5vw,2rem)] leading-tight font-[var(--pixoui-weight-medium)] tracking-[var(--pixoui-tracking-heading)]";
const leadClasses =
  "max-w-[65ch] text-[length:var(--pixoui-text-title)] leading-[var(--pixoui-leading-title)] text-[var(--pixoui-text-secondary)]";

export function Landing() {
  return (
    <ToastProvider>
      <TooltipProvider>
        <LandingPage />
      </TooltipProvider>
    </ToastProvider>
  );
}

function Logo() {
  return (
    <span className="flex items-center gap-2 font-[var(--pixoui-weight-medium)]">
      <span
        aria-hidden="true"
        className="flex size-7 items-center justify-center rounded-[var(--pixoui-radius-control)] bg-[var(--pixoui-accent)] text-[var(--pixoui-on-accent)]"
      >
        <IconMagicWand size={16} />
      </span>
      PixoUI
    </span>
  );
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();

  const links = (
    <>
      <Link href="/docs" className={navLinkClasses}>
        Docs
      </Link>
      <Link href="/docs" className={navLinkClasses}>
        Components
      </Link>
      <Link href="/docs/icons" className={navLinkClasses}>
        Icons
      </Link>
      <a href={GITHUB_URL} className={navLinkClasses}>
        GitHub
      </a>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--pixoui-border-subtle)] bg-[var(--pixoui-background)]/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          aria-label="PixoUI home"
          className={`rounded-[var(--pixoui-radius-control)] ${focusClasses}`}
        >
          <Logo />
        </Link>
        <nav
          aria-label="Site"
          className="ml-4 hidden items-center gap-1 md:flex"
        >
          {links}
        </nav>
        <div className="ml-auto hidden lg:block">
          <ThemeStyleSwitch />
        </div>
        <Button asChild size="sm" className="ml-auto lg:ml-0">
          <Link href="/docs/installation">Get started</Link>
        </Button>
        <IconButton
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls={menuId}
          variant="secondary"
          className="md:hidden"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <IconClose /> : <IconMenu />}
        </IconButton>
      </div>
      {menuOpen ? (
        <div
          id={menuId}
          className="border-t border-[var(--pixoui-border-subtle)] px-4 py-3 md:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col items-start gap-1">
            {links}
          </nav>
          <div className="mt-3">
            <ThemeStyleSwitch />
          </div>
        </div>
      ) : null}
    </header>
  );
}

const STATS = [
  { value: "63", label: "components" },
  { value: "36 + 27", label: "core kit + AI set" },
  { value: "1,709", label: "icons" },
  { value: "92", label: "registry items" },
] as const;

function Hero() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col items-start gap-6 px-4 pt-14 pb-10 sm:px-6 sm:pt-20">
      <p className={eyebrowClasses}>Free design system for AI products</p>
      <h1 className="max-w-[18ch] text-[length:clamp(2.25rem,6vw,4rem)] leading-[1.05] font-[var(--pixoui-weight-medium)] tracking-[var(--pixoui-tracking-display)]">
        Components for AI products, installed as your own code.
      </h1>
      <p className={leadClasses}>
        PixoUI gives you the core kit every app needs plus the pieces agent
        interfaces actually use — chat composers, thinking states, tool calls
        and approval cards. One token layer drives light and dark, lively and
        quiet, and nine accents, so the whole set restyles from a few attributes
        on your root element.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Button asChild size="lg">
          <Link href="/docs">
            Browse components <IconArrowRight />
          </Link>
        </Button>
        <Button asChild size="lg" variant="secondary">
          <Link href="/docs/icons">View icons</Link>
        </Button>
      </div>
      <div
        className={`${panelClasses} flex w-full max-w-2xl flex-col items-stretch gap-3 px-4 py-3 sm:flex-row sm:items-center`}
      >
        <code className="min-w-0 flex-1 overflow-x-auto font-[family-name:var(--pixoui-font-mono)] text-[length:var(--pixoui-text-body)] whitespace-nowrap">
          {INSTALL_COMMAND}
        </code>
        <CopyButton
          value={INSTALL_COMMAND}
          size="sm"
          variant="subtle"
          className="self-start sm:self-auto"
        >
          Copy install command
        </CopyButton>
      </div>
      <p className="text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
        First configure the <code>@pixoui</code> namespace in your{" "}
        <code>components.json</code> — the{" "}
        <Link
          href="/docs/installation"
          className={`text-[var(--pixoui-accent-strong)] underline ${focusClasses}`}
        >
          installation guide
        </Link>{" "}
        walks through it.
      </p>
      <dl className="grid w-full grid-cols-2 gap-4 border-t border-[var(--pixoui-border-subtle)] pt-6 sm:grid-cols-4">
        {STATS.map((stat) => (
          <div key={stat.label} className="flex flex-col gap-1">
            <dt className="order-2 text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
              {stat.label}
            </dt>
            <dd className="order-1 text-[length:var(--pixoui-text-heading)] leading-[var(--pixoui-leading-heading)] font-[var(--pixoui-weight-medium)]">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function SectionHeading({
  eyebrow,
  title,
  lead,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className={eyebrowClasses}>{eyebrow}</p>
      <h2 className={sectionTitleClasses}>{title}</h2>
      {lead ? <p className={leadClasses}>{lead}</p> : null}
    </div>
  );
}

function AiScene() {
  const { success } = useToast();
  const [chatStatus, setChatStatus] = useState<
    "ready" | "submitted" | "streaming" | "error"
  >("ready");

  return (
    <div className={`${panelClasses} flex min-w-0 flex-col gap-4 p-5`}>
      <div className="flex flex-wrap items-center gap-3">
        <AgentAvatar name="Northloop agent" state="working" />
        <AgentStatus
          state="working"
          label="Working on your request"
          elapsedSeconds={12}
        />
        <span className="ml-auto">
          <StatusDot tone="success" pulse label="Live" showLabel />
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
        args={{ query: "export function Button", api_key: "sk-demo-not-real" }}
        result={{ matches: 3, files: ["button.tsx", "index.ts"] }}
        defaultOpen={false}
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
          window.setTimeout(() => setChatStatus("ready"), 2400);
        }}
        onStop={() => setChatStatus("ready")}
      />
    </div>
  );
}

function CoreBento() {
  const { success } = useToast();
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className={`${panelClasses} flex min-w-0 flex-col gap-4 p-5`}>
        <h3 className="font-[var(--pixoui-weight-medium)]">
          Buttons &amp; states
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          <Button>
            Continue <IconArrowRight />
          </Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="subtle">Subtle</Button>
          <Button variant="ghost">Ghost</Button>
          <Button loading loadingLabel="Saving">
            Save
          </Button>
          <Button done>Saved</Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="success" dot>
            Active
          </Badge>
          <Badge tone="warning" variant="outline">
            Pending
          </Badge>
          <Badge tone="accent">New</Badge>
          <span className="flex items-center gap-1 text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
            Search <Kbd keys={["⌘", "K"]} />
          </span>
        </div>
        <Meter label="Storage" value={72} valueText="72%" />
      </div>

      <div className={`${panelClasses} flex min-w-0 flex-col gap-4 p-5`}>
        <h3 className="font-[var(--pixoui-weight-medium)]">Controls</h3>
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
        <SwitchRow
          label="Notifications"
          description="Push and email."
          defaultChecked
        />
        <CheckboxRow
          label="Email updates"
          description="Weekly digest only."
          defaultChecked
        />
      </div>

      <div className={`${panelClasses} flex min-w-0 flex-col gap-4 p-5`}>
        <h3 className="font-[var(--pixoui-weight-medium)]">Fields</h3>
        <Field
          label="Project name"
          hint="Required"
          description="Shown in the workspace switcher."
          htmlFor="landing-project-name"
        >
          <Input id="landing-project-name" placeholder="Northloop" />
        </Field>
        <SearchField
          placeholder="Search projects"
          aria-label="Search projects"
        />
        <Alert
          variant="success"
          title="Saved"
          description="Your changes are live."
          dismissible
        />
      </div>

      <div className={`${panelClasses} flex min-w-0 flex-col gap-4 p-5`}>
        <h3 className="font-[var(--pixoui-weight-medium)]">
          Overlays &amp; people
        </h3>
        <div className="flex flex-wrap items-center gap-2">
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
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="secondary">Popover</Button>
            </PopoverTrigger>
            <PopoverContent>
              <p>Small floating panel for extra detail.</p>
            </PopoverContent>
          </Popover>
          <Tooltip label="Create a new project" shortcut="⌘N">
            <IconButton aria-label="Create project" variant="primary">
              <IconMagicWand />
            </IconButton>
          </Tooltip>
          <Button
            variant="secondary"
            onClick={() =>
              success("Project saved", { description: "All changes synced." })
            }
          >
            Show toast
          </Button>
        </div>
        <Tabs defaultValue="overview" variant="pill">
          <TabsList
            aria-label="Project sections"
            options={[
              { value: "overview", label: "Overview" },
              { value: "activity", label: "Activity", count: 4 },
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
        </Tabs>
        <AvatarGroup max={3} aria-label="Project members">
          <Avatar name="Asha Rao" />
          <Avatar name="Kabir Singh" />
          <Avatar name="Meera Nair" />
          <Avatar name="Dev Patel" />
          <Avatar name="Ira Bose" />
        </AvatarGroup>
      </div>
    </div>
  );
}

function Showcase() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6">
      <SectionHeading
        eyebrow="Live components"
        title="Not screenshots — the real components, running here"
        lead="Everything below is imported from the same source you install. Type in the composer, approve the card, open the dialog: this page is the demo."
      />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-3">
          <h3 className="font-[var(--pixoui-weight-medium)]">
            An agent run, end to end
          </h3>
          <AiScene />
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <h3 className="font-[var(--pixoui-weight-medium)]">
            The core kit underneath
          </h3>
          <CoreBento />
        </div>
      </div>
      <div className={`${panelClasses} flex min-w-0 flex-col gap-4 p-5`}>
        <h3 className="font-[var(--pixoui-weight-medium)]">
          Data table with sorting, selection and pagination
        </h3>
        <div className="overflow-x-auto">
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
        </div>
      </div>
    </section>
  );
}

const ICON_SAMPLE = [
  { name: "Chat", Icon: IconChat },
  { name: "Robot", Icon: IconRobot },
  { name: "Terminal", Icon: IconTerminal },
  { name: "Search", Icon: IconSearch },
  { name: "Bell", Icon: IconBellAdd },
  { name: "Calendar", Icon: IconCalendar },
  { name: "Camera", Icon: IconCamera },
  { name: "Heart", Icon: IconHeart },
  { name: "Star", Icon: IconStar },
  { name: "Mail", Icon: IconMail },
  { name: "Home", Icon: IconHome },
  { name: "User", Icon: IconUser },
  { name: "Settings", Icon: IconSettings },
  { name: "Shield", Icon: IconShield },
  { name: "Database", Icon: IconDatabase },
  { name: "Music", Icon: IconMusic },
  { name: "Sun", Icon: IconSun },
  { name: "Moon", Icon: IconMoon },
  { name: "Bolt", Icon: IconBolt },
  { name: "Globe", Icon: IconGlobeStand },
  { name: "Code", Icon: IconCode },
  { name: "Components", Icon: IconComponents },
  { name: "Swatches", Icon: IconSwatches },
  { name: "Check", Icon: IconCheck },
] as const;

function IconsSection() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6">
      <SectionHeading
        eyebrow="Icons"
        title="1,709 icons that move when you hover them"
        lead="1,490 animated icons, 163 brand logos and 56 PixoUI originals — searchable, with copyable SVG, import and install commands for every icon. Hover a tile to see the motion; reduced-motion settings still it."
      />
      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8">
        {ICON_SAMPLE.map(({ name, Icon }) => (
          <li
            key={name}
            data-pxi=""
            className={`${panelClasses} flex flex-col items-center gap-2 px-2 py-4 text-[var(--pixoui-foreground)]`}
          >
            <Icon size={28} />
            <span className="text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-secondary)]">
              {name}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-4">
        <Button asChild variant="secondary">
          <Link href="/docs/icons">
            Browse all 1,709 icons <IconArrowRight />
          </Link>
        </Button>
        <p className="text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
          Animated icons by PixilUI, MIT. Brand logos are trademarks of their
          owners and are not covered by that license.
        </p>
      </div>
    </section>
  );
}

const ACCENTS = [
  "blue",
  "indigo",
  "purple",
  "pink",
  "orange",
  "yellow",
  "green",
  "teal",
  "ink",
] as const;

function AccentSwitch() {
  const [accent, setAccent] = useState<string>("blue");

  useEffect(() => {
    const current = document.documentElement.dataset.accent;
    if (current) setAccent(current);
  }, []);

  function apply(next: string) {
    document.documentElement.dataset.accent = next;
    setAccent(next);
  }

  return (
    <fieldset
      aria-label="Accent colour"
      className="flex flex-wrap items-center gap-2"
    >
      {ACCENTS.map((name) => (
        <button
          key={name}
          type="button"
          aria-label={`Accent: ${name}`}
          aria-pressed={accent === name}
          onClick={() => apply(name)}
          className={`flex size-9 items-center justify-center rounded-full ring-1 ring-[var(--pixoui-border)] ${focusClasses} ${
            accent === name
              ? "outline-[length:var(--pixoui-focus-width)] outline-offset-2 outline-[var(--pixoui-foreground)]"
              : ""
          }`}
        >
          <span
            aria-hidden="true"
            data-accent={name === "blue" ? undefined : name}
            style={
              name === "ink"
                ? { background: "var(--pixoui-foreground)" }
                : undefined
            }
            className="size-5 rounded-full bg-[var(--pixoui-accent)]"
          />
        </button>
      ))}
      <span className="ml-1 text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-secondary)] capitalize">
        {accent}
      </span>
    </fieldset>
  );
}

function ThemeSection() {
  return (
    <section className="mx-auto grid w-full max-w-6xl items-start gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2">
      <div className="flex flex-col gap-6">
        <SectionHeading
          eyebrow="Theme &amp; style"
          title="Two personalities, nine accents, one token layer"
          lead="Lively is filled and pill-shaped with soft shadows; quiet is hairline, flat and outlined. Flip theme, style or accent and every component on this page follows — because they all read the same CSS variables."
        />
        <div className="flex flex-col gap-4">
          <ThemeStyleSwitch />
          <AccentSwitch />
        </div>
        <p className="text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
          In your app it is three attributes: <code>data-theme</code>,{" "}
          <code>data-style</code> and <code>data-accent</code> on the root
          element.{" "}
          <Link
            href="/docs/foundation"
            className={`text-[var(--pixoui-accent-strong)] underline ${focusClasses}`}
          >
            Read the foundation docs
          </Link>
          .
        </p>
      </div>
      <div className={`${panelClasses} flex min-w-0 flex-col gap-4 p-5`}>
        <div className="flex items-center gap-3">
          <Avatar name="Asha Rao" />
          <div className="flex flex-col">
            <span className="font-[var(--pixoui-weight-medium)]">Asha Rao</span>
            <span className="text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
              asha@example.com
            </span>
          </div>
          <span className="ml-auto">
            <Badge tone="accent">Accent</Badge>
          </span>
        </div>
        <Field label="Workspace name" htmlFor="landing-workspace-name">
          <Input id="landing-workspace-name" defaultValue="Northloop" />
        </Field>
        <Meter label="Usage" value={45} valueText="45%" />
        <div className="flex flex-wrap gap-2">
          <Button>Primary action</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="subtle">Subtle</Button>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  {
    title: "Configure the namespace",
    body: "Add the @pixoui registry to your components.json so component dependencies resolve by name, then install the foundation token layer first.",
    code: INSTALL_COMMAND,
  },
  {
    title: "Add the components you need",
    body: "Each component installs on its own through the shadcn CLI, pulling in its dependencies — sibling components, the cn helper and npm packages.",
    code: "npx shadcn@latest add @pixoui/chat-composer",
  },
  {
    title: "The code is yours",
    body: "Source lands in your repo under components/pixoui/. Read it, restyle it, delete what you do not use — there is no runtime package to fight.",
    code: 'import { ChatComposer } from "@/components/pixoui/chat-composer";',
  },
] as const;

function HowItWorks() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6">
      <SectionHeading
        eyebrow="How it works"
        title="From registry to your repo in three steps"
      />
      <ol className="grid gap-4 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className={`${panelClasses} flex min-w-0 flex-col gap-3 p-5`}
          >
            <span
              aria-hidden="true"
              className="flex size-8 items-center justify-center rounded-full bg-[var(--pixoui-accent-subtle)] font-[var(--pixoui-weight-medium)] text-[var(--pixoui-accent-strong)]"
            >
              {index + 1}
            </span>
            <h3 className="font-[var(--pixoui-weight-medium)]">{step.title}</h3>
            <p className="text-[var(--pixoui-text-secondary)]">{step.body}</p>
            <code className="mt-auto overflow-x-auto rounded-[var(--pixoui-radius-control)] bg-[var(--pixoui-surface-muted)] px-3 py-2 font-[family-name:var(--pixoui-font-mono)] text-[length:var(--pixoui-text-caption)] break-all whitespace-pre-wrap">
              {step.code}
            </code>
          </li>
        ))}
      </ol>
    </section>
  );
}

const FEATURES = [
  {
    Icon: IconAiChat,
    title: "Built for agent interfaces",
    body: "27 AI components — composer, thinking states, tool calls, approvals, plans, handoffs and run controls — not a chat bubble bolted onto a generic kit.",
  },
  {
    Icon: IconAccessibility,
    title: "Accessibility checked",
    body: "Keyboard paths, focus rings and aria wiring are part of each component, and the docs are axe-scanned in light and dark with no serious or critical violations.",
  },
  {
    Icon: IconBraces,
    title: "TypeScript throughout",
    body: "Typed props and variants for every component, checked in CI alongside unit tests for the interactive pieces.",
  },
  {
    Icon: IconTheming,
    title: "Tailwind v4 tokens",
    body: "Colour roles, radii, type, shadows and motion live in one CSS-variable layer, mapped into Tailwind utilities your own code can use too.",
  },
  {
    Icon: IconTerminal,
    title: "AI-ready docs",
    body: "A generated llms.txt describes every component, its install command and usage, so coding agents can wire PixoUI up correctly.",
  },
  {
    Icon: IconBookOpen,
    title: "Storybook stories",
    body: "Every component ships with stories covering its variants and states, next to per-component docs pages with live previews and props.",
  },
] as const;

function Features() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6">
      <SectionHeading
        eyebrow="Why PixoUI"
        title="A small system that takes AI products seriously"
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ Icon, title, body }) => (
          <li
            key={title}
            className={`${panelClasses} flex min-w-0 flex-col gap-3 p-5`}
          >
            <span
              aria-hidden="true"
              className="flex size-10 items-center justify-center rounded-[var(--pixoui-radius-control)] bg-[var(--pixoui-accent-subtle)] text-[var(--pixoui-accent-strong)]"
            >
              <Icon size={20} />
            </span>
            <h3 className="font-[var(--pixoui-weight-medium)]">{title}</h3>
            <p className="text-[var(--pixoui-text-secondary)]">{body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const FAQS = [
  {
    question: "Is PixoUI free?",
    answer:
      "Yes — the Free plan is available now: all 63 components, the 1,709-icon library, the registry, docs and Storybook, with no account needed. Pro and Team plans are coming soon; nothing in the Free plan is locked behind them.",
  },
  {
    question: "What license are the components under?",
    answer:
      "Components install as source into your own repository, so you own and can modify the code in your project. The animated icons are MIT-licensed (animated icons by PixilUI, MIT — keep the license notice with copied files).",
  },
  {
    question: "Can I use PixoUI in commercial projects?",
    answer:
      "Yes — build and ship commercial products with it. The one exception to check is brand logos: each logo is a trademark of its company and is not covered by the MIT license, so follow that brand's usage rules.",
  },
  {
    question: "What do I need in my project?",
    answer:
      "A React 19 app with Tailwind CSS v4 and a shadcn components.json. The verified setup is Next.js 16 with the App Router; other React 19 + Tailwind v4 setups use the same registry flow.",
  },
  {
    question: "How do the icons and brand logos differ?",
    answer:
      "The catalog holds 1,490 animated icons (MIT), 56 PixoUI originals and 163 brand logos. The logos sit in their own Brands group with a trademark note, because the MIT license covers the icon motion and code, not the logos themselves.",
  },
  {
    question: "Do I have to take the whole system?",
    answer:
      "No. The registry has 92 items — install the foundation plus only the components and icon groups you actually use. Dependencies are pulled in automatically, and unused pieces never enter your repo.",
  },
] as const;

function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-12 sm:px-6">
      <SectionHeading eyebrow="FAQ" title="Questions, answered plainly" />
      <div
        className={`${panelClasses} flex flex-col divide-y divide-[var(--pixoui-border-subtle)]`}
      >
        {FAQS.map((faq, index) => {
          const open = openIndex === index;
          const buttonId = `${baseId}-faq-button-${index}`;
          const panelId = `${baseId}-faq-panel-${index}`;
          return (
            <div key={faq.question}>
              <h3>
                <button
                  type="button"
                  id={buttonId}
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(open ? null : index)}
                  className={`flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-[var(--pixoui-weight-medium)] ${focusClasses}`}
                >
                  {faq.question}
                  <ChevronDownIcon
                    aria-hidden="true"
                    className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
                  />
                </button>
              </h3>
              {open ? (
                <section
                  id={panelId}
                  aria-labelledby={buttonId}
                  className="px-5 pb-5 text-[var(--pixoui-text-secondary)]"
                >
                  <p>{faq.answer}</p>
                </section>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

const PLANS = [
  {
    name: "Free",
    price: "Free",
    tagline: "Everything PixoUI ships today.",
    features: [
      "All 63 components (36 core + 27 AI)",
      "1,709 icons with copyable SVG and imports",
      "shadcn registry with 92 items",
      "Docs with live previews and llms.txt",
      "Storybook stories for every component",
      "Light/dark, lively/quiet and nine accents",
    ],
    available: true,
  },
  {
    name: "Pro",
    price: "Coming soon",
    tagline: "For builders who want ready-made sections on top.",
    features: [
      "Everything in Free",
      "Pro blocks and page templates",
      "Priority support",
    ],
    available: false,
  },
  {
    name: "Team",
    price: "Coming soon",
    tagline: "For teams standardising on one system.",
    features: [
      "Everything in Pro",
      "Team license for shared projects",
      "Priority support for the whole team",
    ],
    available: false,
  },
] as const;

function Pricing() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6">
      <SectionHeading
        eyebrow="Pricing"
        title="Free today, more on the way"
        lead="The Free plan is the whole system as it ships now — no account, nothing locked. Pro and Team are planned but not available yet, so there is nothing to buy and no price to quote until they launch."
      />
      <ul className="grid items-stretch gap-4 md:grid-cols-3">
        {PLANS.map((plan) => (
          <li
            key={plan.name}
            className={`${panelClasses} flex flex-col gap-4 p-6 ${
              plan.available ? "ring-[var(--pixoui-accent)]" : ""
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-[var(--pixoui-weight-medium)]">
                {plan.name}
              </h3>
              {plan.available ? (
                <Badge tone="success" dot>
                  Available now
                </Badge>
              ) : (
                <Badge tone="warning" variant="outline">
                  Coming soon
                </Badge>
              )}
            </div>
            <p className="text-[length:var(--pixoui-text-heading)] leading-[var(--pixoui-leading-heading)] font-[var(--pixoui-weight-medium)]">
              {plan.price}
            </p>
            <p className="text-[var(--pixoui-text-secondary)]">
              {plan.tagline}
            </p>
            <ul className="flex flex-col gap-2 text-[var(--pixoui-text-secondary)]">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <IconCheck
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-[var(--pixoui-accent-strong)]"
                  />
                  {feature}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-2">
              {plan.available ? (
                <Button asChild block>
                  <Link href="/docs/installation">Get started</Link>
                </Button>
              ) : (
                <Button block disabled aria-disabled="true">
                  Coming soon
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
        Pro and Team are not available yet — the features above are the planned
        shape of those plans, and pricing will be announced when they launch.
      </p>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-col items-start gap-5 rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface-inverted)] p-8 text-[var(--pixoui-background)] sm:p-10">
        <h2 className={sectionTitleClasses}>
          Start with the foundation, add pieces as you need them
        </h2>
        <p className="max-w-[60ch] opacity-80">
          Configure the namespace, install the tokens, and pull in your first
          component — the docs walk through every step.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/docs/installation">
              Get started <IconArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/docs">Browse components</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-[var(--pixoui-border-subtle)]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="flex flex-col gap-2">
            <Logo />
            <p className="max-w-[40ch] text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
              A free, token-driven design system for AI products. Components
              install as source you own.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-1">
            <Link href="/docs" className={navLinkClasses}>
              Docs
            </Link>
            <Link href="/docs/installation" className={navLinkClasses}>
              Installation
            </Link>
            <Link href="/docs/icons" className={navLinkClasses}>
              Icons
            </Link>
            <Link href="/docs/foundation" className={navLinkClasses}>
              Foundation
            </Link>
            <a href={GITHUB_URL} className={navLinkClasses}>
              GitHub
            </a>
          </nav>
        </div>
        <p className="text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
          Animated icons by PixilUI, MIT — keep the license notice with copied
          files. Brand logos are trademarks of their respective owners and are
          not covered by that license.
        </p>
      </div>
    </footer>
  );
}

function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Hero />
        <Showcase />
        <IconsSection />
        <ThemeSection />
        <HowItWorks />
        <Features />
        <Faq />
        <Pricing />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
