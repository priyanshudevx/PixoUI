import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { AgentPlan, type AgentPlanStep } from "./agent-plan";
import { Button } from "./button";
import { type FileEdit, type FileEditStatus, FileEdits } from "./file-edits";
import { type DiffLine, InlineDiff } from "./inline-diff";
import { TerminalOutput } from "./terminal-output";

const meta = {
  title: "AI/Pro Code and Plan",
  component: TerminalOutput,
} satisfies Meta<typeof TerminalOutput>;

export default meta;
type Story = StoryObj<typeof meta>;

const ESC = "\u001b";

export const TerminalOutputs: Story = {
  render: () => (
    <div className="flex w-[36rem] flex-col gap-4">
      <TerminalOutput
        command="pnpm --filter @pixoui/ui test"
        cwd="~/workspace/PixoUI"
        exitCode={0}
        durationMs={4210}
        output={`${ESC}[32m✓${ESC}[0m 12 test files passed\n${ESC}[2mDuration 4.21s${ESC}[0m`}
      />
      <TerminalOutput
        command="pnpm build"
        exitCode={1}
        durationMs={860}
        output={[
          { text: "Compiling packages/ui…", tone: "muted" },
          {
            text: "error TS2304: Cannot find name 'rows'.",
            tone: "danger",
          },
          { text: "Build failed with 1 error.", tone: "warning" },
        ]}
      />
      <TerminalOutput
        command="pnpm dev"
        running
        output={"Local: http://localhost:3000\nReady in 640ms"}
      />
      <TerminalOutput
        command="ls src/components"
        exitCode={0}
        durationMs={42}
        maxLines={5}
        output={Array.from(
          { length: 18 },
          (_, index) => `component-${index + 1}.tsx`,
        ).join("\n")}
      />
    </div>
  ),
};

const STRUCTURED_DIFF: DiffLine[] = [
  ...Array.from({ length: 8 }, (_, index) => ({
    type: "context" as const,
    content: `const setting${index + 1} = true;`,
  })),
  { type: "remove", content: "const timeout = 1000;" },
  { type: "add", content: "const timeout = 2500;" },
  { type: "context", content: "export { timeout };" },
];

const UNIFIED_DIFF = [
  "diff --git a/src/greeting.ts b/src/greeting.ts",
  "--- a/src/greeting.ts",
  "+++ b/src/greeting.ts",
  "@@ -10,4 +10,4 @@ export function greet(name) {",
  '   const prefix = "Hello";',
  "-  return prefix + name;",
  '+  return prefix + ", " + name + "!";',
  " }",
].join("\n");

export const InlineDiffs: Story = {
  render: () => (
    <div className="flex w-[36rem] flex-col gap-4">
      <InlineDiff
        filePath="src/config.ts"
        lines={STRUCTURED_DIFF}
        highlightWords
      />
      <InlineDiff diff={UNIFIED_DIFF} highlightWords />
      <InlineDiff filePath="src/empty.ts" lines={[]} />
    </div>
  ),
};

const INITIAL_FILES: Array<Omit<FileEdit, "status" | "children">> = [
  { path: "src/config.ts", additions: 1, deletions: 1 },
  { path: "src/greeting.ts", additions: 1, deletions: 1 },
  { path: "src/legacy.ts", additions: 0, deletions: 24 },
];

export const FileEditsReview: Story = {
  render: function FileEditsStory() {
    const [statuses, setStatuses] = useState<Record<string, FileEditStatus>>(
      {},
    );
    const decide = (path: string, status: FileEditStatus) =>
      setStatuses((current) => ({ ...current, [path]: status }));
    const decideAll = (status: FileEditStatus) =>
      setStatuses(
        Object.fromEntries(INITIAL_FILES.map((file) => [file.path, status])),
      );
    const files: FileEdit[] = INITIAL_FILES.map((file) => ({
      ...file,
      status: statuses[file.path] ?? "pending",
      children: (
        <InlineDiff
          hideHeader
          filePath={file.path}
          lines={
            file.path === "src/legacy.ts"
              ? [
                  { type: "remove", content: "export const legacy = true;" },
                  { type: "remove", content: "// …23 more lines removed" },
                ]
              : STRUCTURED_DIFF.slice(-3)
          }
        />
      ),
    }));
    return (
      <div className="flex w-[36rem] flex-col gap-4">
        <FileEdits
          files={files}
          defaultExpanded
          onAccept={(file) => decide(file.path, "accepted")}
          onReject={(file) => decide(file.path, "rejected")}
          onAcceptAll={() => decideAll("accepted")}
          onRejectAll={() => decideAll("rejected")}
        />
        <div>
          <Button size="sm" variant="secondary" onClick={() => setStatuses({})}>
            Reset review
          </Button>
        </div>
      </div>
    );
  },
};

const INITIAL_STEPS: AgentPlanStep[] = [
  {
    id: "audit",
    title: "Audit the current components",
    detail: "List every export and note which ones lack stories.",
    status: "done",
  },
  {
    id: "build",
    title: "Build the new code-review components",
    detail: "Terminal output, inline diff, file edits and this plan.",
    status: "running",
  },
  { id: "test", title: "Write and run the tests", status: "pending" },
  {
    id: "docs",
    title: "Update the docs and registry",
    detail: "Exports, registry entries and a docs page per component.",
    status: "pending",
  },
];

export const AgentPlanApproval: Story = {
  render: function AgentPlanStory() {
    const [steps, setSteps] = useState(INITIAL_STEPS);
    const [approved, setApproved] = useState(false);
    const [note, setNote] = useState<string | null>(null);
    const move = (step: AgentPlanStep, direction: "up" | "down") => {
      setSteps((current) => {
        const index = current.findIndex((item) => item.id === step.id);
        const target = direction === "up" ? index - 1 : index + 1;
        if (index < 0 || target < 0 || target >= current.length) {
          return current;
        }
        const next = [...current];
        [next[index], next[target]] = [next[target], next[index]];
        return next;
      });
    };
    return (
      <div className="flex w-[32rem] flex-col gap-4">
        <AgentPlan
          title="Batch plan"
          description="Reorder or edit steps, then approve to start."
          steps={steps}
          approved={approved}
          onApprove={() => setApproved(true)}
          onMoveStep={move}
          onEditStep={(step) =>
            setNote(`Editing: ${String(step.title)} (host opens an editor)`)
          }
        />
        {note ? (
          <p className="text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
            {note}
          </p>
        ) : null}
        <div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setSteps(INITIAL_STEPS);
              setApproved(false);
              setNote(null);
            }}
          >
            Reset plan
          </Button>
        </div>
      </div>
    );
  },
};

export const AgentPlanStates: Story = {
  render: () => (
    <div className="flex w-[32rem] flex-col gap-4">
      <AgentPlan
        title="Finished with a hiccup"
        approved
        steps={[
          { id: "one", title: "Read the brief", status: "done" },
          {
            id: "two",
            title: "Run the migration",
            detail: "Connection timed out after 30s; safe to retry.",
            status: "error",
          },
          { id: "three", title: "Notify the team", status: "skipped" },
          { id: "four", title: "Write the summary", status: "pending" },
        ]}
      />
      <AgentPlan steps={[]} />
    </div>
  ),
};
