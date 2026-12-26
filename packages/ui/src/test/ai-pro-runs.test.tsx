import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentHandoff } from "../agent-handoff";
import { AgentSteering, type QueuedInstruction } from "../agent-steering";
import { BackgroundRuns } from "../background-runs";
import { RunControls } from "../run-controls";

afterEach(() => {
  vi.useRealTimers();
});

function SteeringHarness({
  onSubmit,
}: {
  onSubmit: (instruction: string) => void;
}) {
  const [queued, setQueued] = useState<QueuedInstruction[]>([]);
  return (
    <AgentSteering
      queued={queued}
      onSubmit={(instruction) => {
        onSubmit(instruction);
        setQueued((current) => [
          ...current,
          { id: `q${current.length + 1}`, text: instruction },
        ]);
      }}
      onRemoveQueued={(id) =>
        setQueued((current) => current.filter((item) => item.id !== id))
      }
    />
  );
}

describe("RunControls", () => {
  it("enables pause/stop while running and disables resume/restart", async () => {
    const onPause = vi.fn();
    render(
      <RunControls
        state="running"
        onPause={onPause}
        onResume={() => undefined}
        onStop={() => undefined}
        onRestart={() => undefined}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Running");
    expect(screen.getByRole("button", { name: "Pause" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Resume" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Stop" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Restart" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(onPause).toHaveBeenCalledTimes(1);
  });

  it("enables resume/stop/restart while paused", () => {
    render(
      <RunControls
        state="paused"
        onPause={() => undefined}
        onResume={() => undefined}
        onStop={() => undefined}
        onRestart={() => undefined}
      />,
    );
    expect(screen.getByRole("button", { name: "Pause" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Resume" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Stop" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Restart" })).toBeEnabled();
  });

  it.each(["stopped", "done", "error"] as const)(
    "only restart is enabled when %s",
    (state) => {
      render(
        <RunControls
          state={state}
          onPause={() => undefined}
          onResume={() => undefined}
          onStop={() => undefined}
          onRestart={() => undefined}
        />,
      );
      expect(screen.getByRole("button", { name: "Pause" })).toBeDisabled();
      expect(screen.getByRole("button", { name: "Resume" })).toBeDisabled();
      expect(screen.getByRole("button", { name: "Stop" })).toBeDisabled();
      expect(screen.getByRole("button", { name: "Restart" })).toBeEnabled();
    },
  );

  it("asks inline before stopping; Keep running cancels", async () => {
    const onStop = vi.fn();
    render(<RunControls state="running" onStop={onStop} />);
    await userEvent.click(screen.getByRole("button", { name: "Stop" }));
    expect(onStop).not.toHaveBeenCalled();
    expect(screen.getByText("Stop this run?")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Keep running" }));
    expect(onStop).not.toHaveBeenCalled();
    expect(screen.queryByText("Stop this run?")).not.toBeInTheDocument();
    // Focus returns to the Stop button after cancelling.
    expect(screen.getByRole("button", { name: "Stop" })).toHaveFocus();
  });

  it("stops after inline confirmation, and Escape cancels the confirm", async () => {
    const onStop = vi.fn();
    render(<RunControls state="running" onStop={onStop} />);
    await userEvent.click(screen.getByRole("button", { name: "Stop" }));
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByText("Stop this run?")).not.toBeInTheDocument();
    expect(onStop).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: "Stop" }));
    await userEvent.click(screen.getByRole("button", { name: "Stop run" }));
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("stops immediately when confirmStop is false", async () => {
    const onStop = vi.fn();
    render(<RunControls state="paused" confirmStop={false} onStop={onStop} />);
    await userEvent.click(screen.getByRole("button", { name: "Stop" }));
    expect(onStop).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Stop this run?")).not.toBeInTheDocument();
  });

  it("ticks elapsed while running and renders compact icon buttons", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000_000);
    render(
      <RunControls
        compact
        state="running"
        startedAt={1_000_000 - 65_000}
        onPause={() => undefined}
        onStop={() => undefined}
      />,
    );
    expect(screen.getByText("1:05")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByText("1:10")).toBeInTheDocument();
    // Compact buttons are icon-only but keep accessible names.
    expect(screen.getByRole("button", { name: "Pause" })).toHaveTextContent("");
  });
});

describe("AgentHandoff", () => {
  const agents = {
    from: { name: "Scout Agent", role: "Research" },
    to: { name: "Builder Agent", role: "Implementation" },
  };

  it("accepts and folds into a receipt that reopens", async () => {
    const onAccept = vi.fn();
    render(
      <AgentHandoff
        {...agents}
        reason="Research is done; this needs code changes."
        contextSummary="Compared 6 checkout flows."
        timestamp="Dec 26, 7:12 PM"
        onAccept={onAccept}
      />,
    );
    expect(screen.getByText("Scout Agent")).toBeInTheDocument();
    expect(screen.getByText("Builder Agent")).toBeInTheDocument();
    expect(screen.getByText("Dec 26, 7:12 PM")).toBeInTheDocument();

    // Context is expandable and starts closed.
    const toggle = screen.getByRole("button", { name: /Context summary/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByText("Compared 6 checkout flows."),
    ).not.toBeInTheDocument();
    await userEvent.click(toggle);
    expect(screen.getByText("Compared 6 checkout flows.")).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: "Accept handoff" }),
    );
    expect(onAccept).toHaveBeenCalledTimes(1);
    const receipt = screen.getByRole("button", {
      name: /Handed off to Builder Agent/,
    });
    expect(receipt).toBeInTheDocument();
    await userEvent.click(receipt);
    expect(
      screen.getByText(/Research is done; this needs code changes\./),
    ).toBeInTheDocument();
  });

  it("declines into a declined receipt", async () => {
    const onDecline = vi.fn();
    render(<AgentHandoff {...agents} onDecline={onDecline} />);
    await userEvent.click(screen.getByRole("button", { name: "Decline" }));
    expect(onDecline).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole("button", {
        name: /Handoff to Builder Agent declined/,
      }),
    ).toBeInTheDocument();
  });

  it("renders controlled resolved states without actions", () => {
    const { rerender } = render(<AgentHandoff {...agents} status="accepted" />);
    expect(
      screen.getByRole("button", { name: /Handed off to Builder Agent/ }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Accept handoff" }),
    ).not.toBeInTheDocument();
    rerender(<AgentHandoff {...agents} status="declined" />);
    expect(
      screen.getByRole("button", {
        name: /Handoff to Builder Agent declined/,
      }),
    ).toBeInTheDocument();
  });
});

describe("AgentSteering", () => {
  it("submits on Enter, queues via host state, and removes queued items", async () => {
    const onSubmit = vi.fn();
    render(<SteeringHarness onSubmit={onSubmit} />);
    const input = screen.getByLabelText("Steer this run");
    const submit = screen.getByRole("button", { name: "Add instruction" });
    expect(submit).toBeDisabled();

    await userEvent.type(input, "Focus on the API{Enter}");
    expect(onSubmit).toHaveBeenCalledWith("Focus on the API");
    expect(input).toHaveValue("");
    expect(screen.getByText("Focus on the API")).toBeInTheDocument();
    expect(screen.getByText("1 queued")).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", {
        name: "Remove queued instruction: Focus on the API",
      }),
    );
    expect(screen.queryByText("Focus on the API")).not.toBeInTheDocument();
  });

  it("preset chips submit their instruction and quick actions fire", async () => {
    const onSubmit = vi.fn();
    const onPause = vi.fn();
    const onRedirect = vi.fn();
    render(
      <AgentSteering
        presets={[
          { id: "brief", label: "Keep it brief" },
          {
            id: "tests",
            label: "Skip tests",
            instruction: "Skip the test suite for now",
          },
        ]}
        onSubmit={onSubmit}
        onPause={onPause}
        onRedirect={onRedirect}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Skip tests" }));
    expect(onSubmit).toHaveBeenCalledWith("Skip the test suite for now");

    await userEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(onPause).toHaveBeenCalledTimes(1);

    // Redirect needs a draft.
    const redirect = screen.getByRole("button", { name: "Redirect now" });
    expect(redirect).toBeDisabled();
    await userEvent.type(
      screen.getByLabelText("Steer this run"),
      "Drop the chart, use a table",
    );
    expect(redirect).toBeEnabled();
    await userEvent.click(redirect);
    expect(onRedirect).toHaveBeenCalledWith("Drop the chart, use a table");
    expect(screen.getByLabelText("Steer this run")).toHaveValue("");
  });

  it("closes everything when the run has finished", () => {
    render(
      <AgentSteering
        runFinished
        presets={[{ id: "brief", label: "Keep it brief" }]}
        queued={[{ id: "q1", text: "Prefer the existing chart" }]}
        onSubmit={() => undefined}
        onPause={() => undefined}
        onRemoveQueued={() => undefined}
      />,
    );
    expect(screen.getByLabelText("Steer this run")).toBeDisabled();
    expect(
      screen.getByText("This run has finished — steering is closed."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Keep it brief" }),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "Pause" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Add instruction" }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", {
        name: "Remove queued instruction: Prefer the existing chart",
      }),
    ).toBeDisabled();
  });
});

describe("BackgroundRuns", () => {
  it("lists runs with status, progress and summary; cancel only where allowed", async () => {
    const onCancel = vi.fn();
    const onOpen = vi.fn();
    render(
      <BackgroundRuns
        runs={[
          {
            id: "audit",
            title: "Audit the checkout flow",
            status: "running",
            elapsedSeconds: 754,
            progress: 62,
          },
          { id: "summary", title: "Summarise tickets", status: "queued" },
          { id: "release", title: "Write release notes", status: "done" },
        ]}
        onCancel={onCancel}
        onOpen={onOpen}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "1 running, 1 queued, 1 done",
    );
    expect(screen.getByText("12:34")).toBeInTheDocument();
    const meter = screen.getByRole("meter", {
      name: "Audit the checkout flow progress",
    });
    expect(meter).toHaveAttribute("aria-valuenow", "62");

    // Done runs cannot be cancelled.
    expect(
      screen.queryByRole("button", { name: "Cancel Write release notes" }),
    ).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Cancel Audit the checkout flow" }),
    );
    expect(onCancel).toHaveBeenCalledWith(
      expect.objectContaining({ id: "audit" }),
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Open Write release notes" }),
    );
    expect(onOpen).toHaveBeenCalledWith(
      expect.objectContaining({ id: "release" }),
    );
  });

  it("shows the empty state", () => {
    render(<BackgroundRuns runs={[]} />);
    expect(screen.getByText("No background runs")).toBeInTheDocument();
    expect(
      screen.getByText("Runs you send to the background will show up here."),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("No runs yet");
  });

  it("ticks elapsed for running runs from startedAt", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000_000);
    render(
      <BackgroundRuns
        runs={[
          {
            id: "audit",
            title: "Audit the checkout flow",
            status: "running",
            startedAt: 1_000_000 - 65_000,
          },
        ]}
      />,
    );
    expect(screen.getByText("1:05")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByText("1:10")).toBeInTheDocument();
  });
});
