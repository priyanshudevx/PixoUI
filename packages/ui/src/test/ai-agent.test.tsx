import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentAvatar } from "../agent-avatar";
import { AgentStatus, formatElapsed } from "../agent-status";
import { ApprovalCard } from "../approval-card";
import { ClarifyingQuestion } from "../clarifying-question";
import {
  PermissionRequest,
  PermissionRequestStack,
} from "../permission-request";
import { StepList } from "../step-list";
import { formatUsageValue, UsageMeter } from "../usage-meter";

afterEach(() => {
  vi.useRealTimers();
});

describe("ApprovalCard", () => {
  it("approves on click in single-click mode and folds to a receipt", async () => {
    const onApprove = vi.fn();
    render(
      <ApprovalCard
        title="Send the summary email?"
        topic="Summary email"
        holdToApprove={false}
        changes={[{ label: "Send to the team" }]}
        onApprove={onApprove}
      />,
    );
    expect(screen.getByText("Send to the team")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Approve" }));
    expect(onApprove).toHaveBeenCalledTimes(1);
    const receipt = screen.getByRole("button", { name: /Summary email/ });
    expect(receipt).toHaveTextContent("Done");
    // Receipt reopens to show the changes again.
    await userEvent.click(receipt);
    expect(screen.getByText("Send to the team")).toBeInTheDocument();
  });

  it("denies and folds to a denied receipt", async () => {
    const onDeny = vi.fn();
    render(
      <ApprovalCard
        title="Delete 42 stale branches?"
        holdToApprove={false}
        onDeny={onDeny}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Deny" }));
    expect(onDeny).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole("button", { name: /Delete 42 stale branches/ }),
    ).toHaveTextContent("Denied");
  });

  it("defaults to press-and-hold: a plain click does not approve", async () => {
    const onApprove = vi.fn();
    render(<ApprovalCard title="Deploy?" onApprove={onApprove} />);
    const button = screen.getByRole("button", { name: "Approve" });
    expect(button).toHaveAttribute("data-mode", "hold");
    await userEvent.click(button);
    expect(onApprove).not.toHaveBeenCalled();
  });

  it("keeps the card open with retry when failed", async () => {
    const onRetry = vi.fn();
    render(
      <ApprovalCard
        title="Deploy to production?"
        phase="failed"
        changes={[
          { label: "Build #128", status: "done" },
          { label: "Ship files", status: "failed" },
        ]}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByText("Ship files")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe("PermissionRequest", () => {
  it.each([
    ["Allow once", "allow-once", "Allowed once"],
    ["Deny", "deny", "Denied"],
  ] as const)("reports %s", async (label, decision, receipt) => {
    const onDecision = vi.fn();
    render(
      <PermissionRequest
        title="Read your calendar?"
        scopes={["View event titles"]}
        onDecision={onDecision}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: label }));
    expect(onDecision).toHaveBeenCalledWith(decision);
    expect(screen.getByText(receipt)).toBeInTheDocument();
  });

  it("offers only allow-once and deny, with no persistent grant", () => {
    render(<PermissionRequest title="Read your calendar?" />);
    expect(
      screen.getAllByRole("button").map((button) => button.textContent),
    ).toEqual(["Deny", "Allow once"]);
  });

  it("shows risk badge and a red allow button when destructive", () => {
    render(
      <PermissionRequest
        title="Delete the build cache?"
        command="rm -rf .cache/build"
        destructive
      />,
    );
    expect(screen.getByText("High risk")).toBeInTheDocument();
    expect(screen.getByText("rm -rf .cache/build")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Allow once" })).toHaveAttribute(
      "data-variant",
      "danger",
    );
  });
});

describe("PermissionRequestStack", () => {
  it("answers one at a time and Allow all skips destructive requests", async () => {
    const onDecision = vi.fn();
    const onAllowAll = vi.fn();
    render(
      <PermissionRequestStack
        foldDelay={Number.POSITIVE_INFINITY}
        onDecision={onDecision}
        onAllowAll={onAllowAll}
        requests={[
          { id: "push", title: "Push to origin?" },
          { id: "post", title: "Post the release note?" },
          { id: "wipe", title: "Delete the cache?", destructive: true },
        ]}
      />,
    );
    // Only the first waiting card is interactive.
    const allowButtons = screen.getAllByRole("button", { name: "Allow once" });
    expect(allowButtons[0]).toBeEnabled();
    expect(allowButtons[1]).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Allow all" }));
    expect(onAllowAll).toHaveBeenCalledWith(["push", "post"]);
    expect(onDecision).toHaveBeenCalledWith("push", "allow-once");
    expect(onDecision).toHaveBeenCalledWith("post", "allow-once");
    expect(onDecision).not.toHaveBeenCalledWith("wipe", expect.anything());

    // Destructive one still needs its own answer.
    await userEvent.click(
      screen.getAllByRole("button", { name: "Deny" }).at(-1) as HTMLElement,
    );
    expect(onDecision).toHaveBeenCalledWith("wipe", "deny");
    expect(screen.getByText("Done")).toBeInTheDocument();
  });
});

describe("ClarifyingQuestion", () => {
  it("keeps submit disabled until an option is picked, then submits it", async () => {
    const onSubmit = vi.fn();
    render(
      <ClarifyingQuestion
        question="Which tone?"
        options={[
          { value: "playful", label: "Playful" },
          { value: "formal", label: "Formal" },
        ]}
        onSubmit={onSubmit}
      />,
    );
    const submit = screen.getByRole("button", { name: "Continue" });
    expect(submit).toBeDisabled();
    await userEvent.click(screen.getByRole("radio", { name: "Playful" }));
    expect(submit).toBeEnabled();
    await userEvent.click(submit);
    expect(onSubmit).toHaveBeenCalledWith("playful");
  });

  it("submits free text via Other and supports skip", async () => {
    const onSubmit = vi.fn();
    const onSkip = vi.fn();
    render(
      <ClarifyingQuestion
        question="Which tone?"
        options={[{ value: "playful", label: "Playful" }]}
        allowOther
        onSubmit={onSubmit}
        onSkip={onSkip}
      />,
    );
    await userEvent.click(screen.getByRole("radio", { name: "Other" }));
    const submit = screen.getByRole("button", { name: "Continue" });
    expect(submit).toBeDisabled();
    await userEvent.type(
      screen.getByPlaceholderText("Type your answer…"),
      "Warm but brief",
    );
    expect(submit).toBeEnabled();
    await userEvent.click(submit);
    expect(onSubmit).toHaveBeenCalledWith("other", "Warm but brief");
    await userEvent.click(screen.getByRole("button", { name: "Skip" }));
    expect(onSkip).toHaveBeenCalledTimes(1);
  });

  it("works as single-select chips", async () => {
    const onSubmit = vi.fn();
    render(
      <ClarifyingQuestion
        question="How long?"
        variant="chips"
        options={[
          { value: "line", label: "One line" },
          { value: "post", label: "Full post" },
        ]}
        onSubmit={onSubmit}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Full post" }));
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(onSubmit).toHaveBeenCalledWith("post");
  });
});

describe("AgentStatus and AgentAvatar", () => {
  it("ticks elapsed while working and formats it", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000_000);
    render(<AgentStatus state="working" startedAt={1_000_000 - 65_000} />);
    expect(screen.getByRole("status")).toHaveTextContent("Working");
    expect(screen.getByText("1:05")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByText("1:10")).toBeInTheDocument();
    expect(formatElapsed(754)).toBe("12:34");
    expect(formatElapsed(3725)).toBe("1:02:05");
  });

  it("shows a pulse ring only while working", () => {
    const { container, rerender } = render(
      <AgentAvatar name="Scout Agent" state="working" />,
    );
    expect(
      container.querySelector('[data-slot="agent-avatar-pulse"]'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Scout Agent" }),
    ).toBeInTheDocument();
    rerender(<AgentAvatar name="Scout Agent" state="done" />);
    expect(
      container.querySelector('[data-slot="agent-avatar-pulse"]'),
    ).not.toBeInTheDocument();
  });
});

describe("StepList", () => {
  it("marks the active step and expands detail", async () => {
    render(
      <StepList
        aria-label="Run steps"
        steps={[
          { id: "plan", title: "Plan", status: "done", detail: "Planned." },
          { id: "draft", title: "Draft", status: "active" },
          { id: "send", title: "Send", status: "pending" },
        ]}
      />,
    );
    expect(screen.getByText("1 of 3 done")).toBeInTheDocument();
    const items = screen.getAllByRole("listitem");
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[0]).not.toHaveAttribute("aria-current");

    const toggle = screen.getByRole("button", { name: /Plan/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Planned.")).not.toBeInTheDocument();
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Planned.")).toBeInTheDocument();
  });
});

describe("UsageMeter", () => {
  it("formats amounts and exposes meter semantics", () => {
    expect(formatUsageValue(950)).toBe("950");
    expect(formatUsageValue(1200)).toBe("1.2k");
    expect(formatUsageValue(2_500_000)).toBe("2.5M");
    render(
      <UsageMeter
        label="Tokens this run"
        used={12_400}
        limit={100_000}
        cost="$0.18"
      />,
    );
    const meter = screen.getByRole("meter", { name: "Tokens this run" });
    expect(meter).toHaveAttribute("aria-valuenow", "12400");
    expect(meter).toHaveAttribute("aria-valuemax", "100000");
    expect(
      screen.getByText("12.4k / 100k tokens (12%) · $0.18"),
    ).toBeInTheDocument();
  });

  it("reveals the breakdown in a popover", async () => {
    render(
      <UsageMeter
        used={12_400}
        limit={100_000}
        breakdown={[
          { label: "Input", value: 9_800 },
          { label: "Output", value: 2_600 },
        ]}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Breakdown/ }));
    expect(await screen.findByText("Input")).toBeInTheDocument();
    expect(screen.getByText(/9\.8k tokens/)).toBeInTheDocument();
  });
});
