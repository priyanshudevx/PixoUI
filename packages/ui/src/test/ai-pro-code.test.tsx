import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AgentPlan, type AgentPlanStep } from "../agent-plan";
import { FileEdits } from "../file-edits";
import { InlineDiff, parseUnifiedDiff } from "../inline-diff";
import { parseAnsi, stripAnsi, TerminalOutput } from "../terminal-output";

const ESC = "\u001b";

function mockClipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
  return writeText;
}

describe("TerminalOutput", () => {
  it("shows command, success exit badge and duration", () => {
    const { container } = render(
      <TerminalOutput
        command="pnpm test"
        output={"12 passed\nDone"}
        exitCode={0}
        durationMs={4210}
      />,
    );
    expect(screen.getByText("pnpm test")).toBeInTheDocument();
    expect(screen.getByText("Exit 0")).toBeInTheDocument();
    expect(screen.getByText("4.2s")).toBeInTheDocument();
    expect(
      container.querySelector('[data-slot="terminal-output"]'),
    ).toHaveAttribute("data-exit-code", "0");
    expect(screen.getByText("12 passed")).toBeInTheDocument();
  });

  it("shows a danger exit badge for non-zero codes and a running state", () => {
    const { rerender } = render(
      <TerminalOutput command="pnpm build" output="failed" exitCode={2} />,
    );
    const badge = screen.getByText("Exit 2").closest('[data-slot="badge"]');
    expect(badge).toHaveAttribute("data-tone", "danger");
    rerender(<TerminalOutput command="pnpm dev" output="starting" running />);
    expect(screen.getByText("Running")).toBeInTheDocument();
    expect(screen.queryByText(/Exit/)).not.toBeInTheDocument();
  });

  it("maps ANSI colours to token tones and strips other escapes", () => {
    const { container } = render(
      <TerminalOutput
        command="check"
        exitCode={0}
        output={`${ESC}[32mok${ESC}[0m ${ESC}[31merr${ESC}[0m${ESC}[2K${ESC}]8;;https://example.com${"\u0007"}link${ESC}]8;;${"\u0007"}`}
      />,
    );
    const ok = container.querySelector('[data-ansi-tone="success"]');
    const err = container.querySelector('[data-ansi-tone="danger"]');
    expect(ok?.textContent).toBe("ok");
    expect(err?.textContent).toBe("err");
    expect(container.textContent).not.toContain(ESC);
    expect(container.textContent).toContain("link");
  });

  it("parseAnsi/stripAnsi handle bold, reset and OSC sequences", () => {
    const text = `${ESC}[1;33mwarn${ESC}[0m plain${ESC}]0;title${"\u0007"}`;
    expect(stripAnsi(text)).toBe("warn plain");
    const segments = parseAnsi(text);
    expect(segments[0]).toMatchObject({
      text: "warn",
      tone: "warning",
      bold: true,
    });
    expect(segments[1]).toMatchObject({ text: " plain", tone: "default" });
  });

  it("copies the command plus plain (ANSI-stripped) output", async () => {
    const writeText = mockClipboard();
    render(
      <TerminalOutput
        command="pnpm test"
        output={`${ESC}[32mok${ESC}[0m`}
        exitCode={0}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith("$ pnpm test\nok");
  });

  it("folds long output behind a show-more toggle", async () => {
    render(
      <TerminalOutput
        command="ls"
        maxLines={3}
        output={["a", "b", "c", "d", "e"].join("\n")}
      />,
    );
    expect(screen.queryByText("e")).not.toBeInTheDocument();
    const fold = screen.getByRole("button", { name: "+2 more lines" });
    expect(fold).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(fold);
    expect(screen.getByText("e")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Show less" }));
    expect(screen.queryByText("e")).not.toBeInTheDocument();
  });

  it("renders per-line tones and an empty state", () => {
    const { rerender, container } = render(
      <TerminalOutput output={[{ text: "boom", tone: "danger" }, "plain"]} />,
    );
    expect(
      container.querySelector('[data-ansi-tone="default"]'),
    ).toBeInTheDocument();
    expect(screen.getByText("boom")).toBeInTheDocument();
    rerender(<TerminalOutput command="true" output="" exitCode={0} />);
    expect(screen.getByText("(no output)")).toBeInTheDocument();
  });
});

describe("InlineDiff", () => {
  it("shows file header counts, line numbers and sr labels", () => {
    const { container } = render(
      <InlineDiff
        filePath="src/config.ts"
        lines={[
          {
            type: "context",
            content: "const a = 1;",
            oldLine: 10,
            newLine: 10,
          },
          { type: "remove", content: "const timeout = 1000;" },
          { type: "add", content: "const timeout = 2500;" },
          { type: "add", content: "const retries = 3;" },
        ]}
      />,
    );
    expect(screen.getByText("src/config.ts")).toBeInTheDocument();
    expect(screen.getByText("+2")).toBeInTheDocument();
    expect(screen.getByText("-1")).toBeInTheDocument();
    expect(screen.getAllByText(/Added line/)).toHaveLength(2);
    expect(screen.getByText(/Removed line/)).toBeInTheDocument();
    const oldNumbers = container.querySelectorAll(
      '[data-slot="inline-diff-old-line"]',
    );
    const newNumbers = container.querySelectorAll(
      '[data-slot="inline-diff-new-line"]',
    );
    // Context 10/10, remove old 11 only, adds new 11 and 12 only.
    expect([...oldNumbers].map((node) => node.textContent)).toEqual([
      "10",
      "11",
      "",
      "",
    ]);
    expect([...newNumbers].map((node) => node.textContent)).toEqual([
      "10",
      "",
      "11",
      "12",
    ]);
  });

  it("parses a unified diff string with hunk line numbers", () => {
    const diff = [
      "diff --git a/src/greeting.ts b/src/greeting.ts",
      "--- a/src/greeting.ts",
      "+++ b/src/greeting.ts",
      "@@ -10,3 +10,3 @@",
      ' const prefix = "Hello";',
      "-return prefix + name;",
      '+return prefix + ", " + name + "!";',
    ].join("\n");
    const parsed = parseUnifiedDiff(diff);
    expect(parsed.filePath).toBe("src/greeting.ts");
    expect(parsed.lines).toEqual([
      {
        type: "context",
        content: 'const prefix = "Hello";',
        oldLine: 10,
        newLine: 10,
      },
      { type: "remove", content: "return prefix + name;", oldLine: 11 },
      {
        type: "add",
        content: 'return prefix + ", " + name + "!";',
        newLine: 11,
      },
    ]);
    render(<InlineDiff diff={diff} />);
    expect(screen.getByText("src/greeting.ts")).toBeInTheDocument();
    expect(screen.getByText("+1")).toBeInTheDocument();
  });

  it("folds long context runs and expands/collapses them", async () => {
    render(
      <InlineDiff
        filePath="src/config.ts"
        contextLines={2}
        lines={[
          ...Array.from({ length: 9 }, (_, index) => ({
            type: "context" as const,
            content: `setting-${index + 1}`,
          })),
          { type: "add", content: "new-setting" },
        ]}
      />,
    );
    expect(screen.queryByText("setting-5")).not.toBeInTheDocument();
    const fold = screen.getByRole("button", {
      name: "Show 5 unchanged lines",
    });
    expect(fold).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(fold);
    expect(screen.getByText("setting-5")).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Hide 5 unchanged lines" }),
    );
    expect(screen.queryByText("setting-5")).not.toBeInTheDocument();
  });

  it("highlights changed words in paired remove/add lines", () => {
    const { container } = render(
      <InlineDiff
        highlightWords
        lines={[
          { type: "remove", content: "const timeout = 1000;" },
          { type: "add", content: "const timeout = 2500;" },
        ]}
      />,
    );
    const marked = container.querySelectorAll('[data-slot="inline-diff-word"]');
    expect([...marked].map((node) => node.textContent)).toEqual([
      "1000;",
      "2500;",
    ]);
  });
});

describe("FileEdits", () => {
  const files = [
    { path: "src/a.ts", additions: 3, deletions: 1 },
    { path: "src/b.ts", additions: 2, deletions: 4 },
  ];

  it("shows summary totals and per-file counts", () => {
    render(<FileEdits files={files} />);
    expect(screen.getByText(/2 files/)).toBeInTheDocument();
    expect(screen.getByText("+5")).toBeInTheDocument();
    expect(screen.getByText("-5")).toBeInTheDocument();
    expect(
      screen.getByText(/2 pending, 0 accepted, 0 rejected/),
    ).toBeInTheDocument();
    expect(screen.getByText("src/a.ts")).toBeInTheDocument();
    expect(screen.getAllByText("Pending")).toHaveLength(2);
  });

  it("accepts and rejects per file with callbacks and internal state", async () => {
    const onAccept = vi.fn();
    const onReject = vi.fn();
    render(<FileEdits files={files} onAccept={onAccept} onReject={onReject} />);
    await userEvent.click(
      screen.getByRole("button", { name: "Accept changes to src/a.ts" }),
    );
    expect(onAccept).toHaveBeenCalledWith(
      expect.objectContaining({ path: "src/a.ts" }),
    );
    expect(screen.getByText("Accepted")).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Reject changes to src/b.ts" }),
    );
    expect(onReject).toHaveBeenCalledWith(
      expect.objectContaining({ path: "src/b.ts" }),
    );
    expect(screen.getByText("Rejected")).toBeInTheDocument();
    expect(
      screen.getByText(/0 pending, 1 accepted, 1 rejected/),
    ).toBeInTheDocument();
  });

  it("expands the detail slot and supports accept-all", async () => {
    const onAcceptAll = vi.fn();
    render(
      <FileEdits
        onAcceptAll={onAcceptAll}
        files={[
          {
            path: "src/a.ts",
            additions: 1,
            deletions: 0,
            children: <p>diff detail here</p>,
          },
          { path: "src/b.ts", additions: 1, deletions: 1 },
        ]}
      />,
    );
    expect(screen.queryByText("diff detail here")).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Show changes to src/a.ts" }),
    );
    expect(screen.getByText("diff detail here")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Accept all" }));
    expect(onAcceptAll).toHaveBeenCalledTimes(1);
    expect(screen.getAllByText("Accepted")).toHaveLength(2);
    expect(
      screen.queryByRole("button", { name: "Accept all" }),
    ).not.toBeInTheDocument();
  });

  it("respects controlled status and shows an empty state", () => {
    const { rerender } = render(
      <FileEdits
        files={[{ path: "src/a.ts", additions: 1, status: "accepted" }]}
      />,
    );
    expect(screen.getByText("Accepted")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Accept changes/ }),
    ).not.toBeInTheDocument();
    rerender(<FileEdits files={[]} />);
    expect(screen.getByText("No file changes")).toBeInTheDocument();
  });
});

describe("AgentPlan", () => {
  const steps: AgentPlanStep[] = [
    { id: "one", title: "Read the brief", status: "done" },
    {
      id: "two",
      title: "Build the components",
      detail: "Four new files plus stories.",
      status: "running",
    },
    { id: "three", title: "Run the tests", status: "pending" },
    { id: "four", title: "Notify the team", status: "skipped" },
  ];

  it("shows statuses, progress count and running step detail", () => {
    const { container } = render(<AgentPlan steps={steps} />);
    expect(screen.getByText("1 of 4 done")).toBeInTheDocument();
    expect(screen.getByText(/\(completed\)/)).toBeInTheDocument();
    expect(screen.getByText(/\(in progress\)/)).toBeInTheDocument();
    expect(screen.getByText(/\(skipped\)/)).toBeInTheDocument();
    // Running step detail starts open; it is the current step.
    expect(
      screen.getByText("Four new files plus stories."),
    ).toBeInTheDocument();
    expect(container.querySelector('[data-status="running"]')).toHaveAttribute(
      "aria-current",
      "step",
    );
    expect(
      screen.getByRole("meter", { name: "Plan progress" }),
    ).toHaveAttribute("aria-valuenow", "2");
  });

  it("approves with a callback and settles into the approved state", async () => {
    const onApprove = vi.fn();
    render(<AgentPlan steps={steps} onApprove={onApprove} />);
    await userEvent.click(screen.getByRole("button", { name: "Approve plan" }));
    expect(onApprove).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Plan approved")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Approve plan" }),
    ).not.toBeInTheDocument();
  });

  it("respects controlled approval and fires edit/reorder callbacks", async () => {
    const onMoveStep = vi.fn();
    const onEditStep = vi.fn();
    const { rerender } = render(
      <AgentPlan
        steps={steps}
        approved={false}
        onMoveStep={onMoveStep}
        onEditStep={onEditStep}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Move step 1 up" }),
    ).toBeDisabled();
    await userEvent.click(
      screen.getByRole("button", { name: "Move step 2 up" }),
    );
    expect(onMoveStep).toHaveBeenCalledWith(
      expect.objectContaining({ id: "two" }),
      "up",
    );
    await userEvent.click(screen.getByRole("button", { name: "Edit step 3" }));
    expect(onEditStep).toHaveBeenCalledWith(
      expect.objectContaining({ id: "three" }),
    );
    rerender(<AgentPlan steps={steps} approved onMoveStep={onMoveStep} />);
    expect(screen.getByText("Plan approved")).toBeInTheDocument();
    // Editing controls disappear once approved.
    expect(
      screen.queryByRole("button", { name: /Move step/ }),
    ).not.toBeInTheDocument();
  });

  it("toggles step detail and shows an empty state", async () => {
    const { rerender } = render(
      <AgentPlan
        steps={[{ id: "one", title: "First", detail: "Hidden detail" }]}
      />,
    );
    expect(screen.queryByText("Hidden detail")).not.toBeInTheDocument();
    const toggle = screen.getByRole("button", { name: /First/ });
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Hidden detail")).toBeInTheDocument();
    rerender(<AgentPlan steps={[]} />);
    expect(screen.getByText("No steps yet")).toBeInTheDocument();
  });
});
