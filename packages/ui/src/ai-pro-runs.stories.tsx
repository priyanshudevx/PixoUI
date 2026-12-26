import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import { AgentHandoff, type HandoffStatus } from "./agent-handoff";
import { AgentSteering, type QueuedInstruction } from "./agent-steering";
import { type BackgroundRun, BackgroundRuns } from "./background-runs";
import { type RunControlState, RunControls } from "./run-controls";

const meta = {
  title: "AI/Pro Runs and Handoff",
  component: BackgroundRuns,
  args: { runs: [] },
} satisfies Meta<typeof BackgroundRuns>;

export default meta;
type Story = StoryObj<typeof meta>;

export const BackgroundRunsInteractive: Story = {
  render: function BackgroundRunsStory() {
    const [startedAt] = useState(() => Date.now() - 94_000);
    const [runs, setRuns] = useState<BackgroundRun[]>([
      {
        id: "audit",
        title: "Audit the checkout flow",
        description: "Scout Agent · storefront",
        status: "running",
        startedAt,
        progress: 62,
      },
      {
        id: "summary",
        title: "Summarise last week's tickets",
        description: "Research Agent",
        status: "queued",
      },
      {
        id: "migration",
        title: "Draft the database migration",
        description: "Builder Agent",
        status: "paused",
        elapsedSeconds: 754,
        progress: 30,
      },
      {
        id: "release",
        title: "Write release notes",
        status: "done",
        elapsedSeconds: 186,
        progress: 100,
      },
      {
        id: "flaky",
        title: "Re-run the flaky test suite",
        status: "error",
        statusLabel: "Failed — timeout",
        elapsedSeconds: 1800,
      },
    ]);
    const [lastOpened, setLastOpened] = useState("—");
    return (
      <div className="flex w-[30rem] flex-col gap-3">
        <BackgroundRuns
          runs={runs}
          onOpen={(run) => setLastOpened(run.id)}
          onCancel={(run) =>
            setRuns((current) =>
              current.map((item) =>
                item.id === run.id
                  ? { ...item, status: "cancelled" as const }
                  : item,
              ),
            )
          }
        />
        <p className="text-sm">Last opened: {lastOpened}</p>
      </div>
    );
  },
};

export const BackgroundRunsEmpty: Story = {
  render: () => (
    <div className="w-[30rem]">
      <BackgroundRuns runs={[]} />
    </div>
  ),
};

export const SteeringInteractive: Story = {
  render: function SteeringStory() {
    const [queued, setQueued] = useState<QueuedInstruction[]>([
      { id: "q1", text: "Prefer the existing chart component" },
    ]);
    const [paused, setPaused] = useState(false);
    const [log, setLog] = useState("—");
    const nextId = useRef(2);
    return (
      <div className="flex w-[30rem] flex-col gap-3">
        <AgentSteering
          queued={queued}
          presets={[
            { id: "brief", label: "Keep it brief" },
            {
              id: "tests",
              label: "Skip tests for now",
              instruction: "Skip running the test suite until I say so",
            },
            { id: "cite", label: "Cite sources" },
          ]}
          onSubmit={(instruction) => {
            setQueued((current) => [
              ...current,
              { id: `q${nextId.current++}`, text: instruction },
            ]);
            setLog(`queued: ${instruction}`);
          }}
          onRemoveQueued={(id) =>
            setQueued((current) => current.filter((item) => item.id !== id))
          }
          onPause={() => {
            setPaused(true);
            setLog("pause requested");
          }}
          onRedirect={(instruction) => setLog(`redirect: ${instruction}`)}
        />
        <p className="text-sm">
          {paused ? "Paused. " : ""}Last action: {log}
        </p>
        <AgentSteering runFinished queued={[]} onSubmit={() => undefined} />
      </div>
    );
  },
};

export const RunControlsInteractive: Story = {
  render: function RunControlsStory() {
    const [state, setState] = useState<RunControlState>("running");
    const [startedAt, setStartedAt] = useState(() => Date.now() - 42_000);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    useEffect(
      () => () => {
        if (timer.current) clearTimeout(timer.current);
      },
      [],
    );
    const restart = () => {
      setStartedAt(Date.now());
      setState("running");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setState("done"), 8000);
    };
    return (
      <div className="flex flex-col gap-5">
        <RunControls
          state={state}
          startedAt={state === "running" ? startedAt : undefined}
          elapsedSeconds={state === "running" ? undefined : 754}
          onPause={() => setState("paused")}
          onResume={() => setState("running")}
          onStop={() => setState("stopped")}
          onRestart={restart}
        />
        <RunControls
          compact
          state={state}
          startedAt={state === "running" ? startedAt : undefined}
          elapsedSeconds={state === "running" ? undefined : 754}
          onPause={() => setState("paused")}
          onResume={() => setState("running")}
          onStop={() => setState("stopped")}
          onRestart={restart}
        />
        <p className="text-sm">
          Stop asks for inline confirmation first. Restart finishes on its own
          after a few seconds.
        </p>
      </div>
    );
  },
};

export const RunControlsStates: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {(
        ["running", "paused", "stopped", "done", "error"] as RunControlState[]
      ).map((state) => (
        <RunControls
          key={state}
          state={state}
          elapsedSeconds={754}
          onPause={() => undefined}
          onResume={() => undefined}
          onStop={() => undefined}
          onRestart={() => undefined}
        />
      ))}
    </div>
  ),
};

export const HandoffInteractive: Story = {
  render: function HandoffStory() {
    const [status, setStatus] = useState<HandoffStatus>("pending");
    const [requestedAt] = useState(() => Date.now() - 5 * 60_000);
    return (
      <div className="flex w-[28rem] flex-col gap-3">
        <AgentHandoff
          from={{ name: "Scout Agent", role: "Research" }}
          to={{ name: "Builder Agent", role: "Implementation" }}
          reason="Research is done; this needs code changes Scout cannot make."
          contextSummary="Compared 6 checkout flows. Two patterns worth copying: one-page payment and inline address lookup. Findings and screenshots are attached to the task."
          status={status}
          timestamp={requestedAt}
          onAccept={() => setStatus("accepted")}
          onDecline={() => setStatus("declined")}
        />
        <button
          type="button"
          className="self-start text-sm underline"
          onClick={() => setStatus("pending")}
        >
          Reset demo
        </button>
      </div>
    );
  },
};

export const HandoffResolved: Story = {
  render: () => (
    <div className="flex w-[28rem] flex-col gap-2">
      <AgentHandoff
        from={{ name: "Scout Agent", role: "Research" }}
        to={{ name: "Builder Agent", role: "Implementation" }}
        reason="Research is done; this needs code changes."
        contextSummary="Compared 6 checkout flows; two patterns worth copying."
        status="accepted"
        timestamp="Dec 26, 7:12 PM"
      />
      <AgentHandoff
        from={{ name: "Builder Agent", role: "Implementation" }}
        to={{ name: "Review Agent", role: "Code review" }}
        reason="Implementation finished, ready for a second pair of eyes."
        status="declined"
        timestamp="Dec 26, 7:20 PM"
      />
      <AgentHandoff
        from={{ name: "Scout Agent" }}
        to={{ name: "Writer Agent" }}
        reason="Findings are ready to turn into a post."
        defaultContextOpen
        contextSummary="Three hooks tested; the second outperformed the rest."
      />
    </div>
  ),
};
