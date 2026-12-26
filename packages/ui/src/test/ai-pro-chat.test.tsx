import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { ChainOfThought, type ChainOfThoughtStep } from "../chain-of-thought";
import { ChatCard } from "../chat-card";
import { ContextCompaction } from "../context-compaction";
import { ContextWindow } from "../context-window";

// Radix Popover leans on pointer capture / scroll APIs jsdom lacks.
beforeAll(() => {
  if (!HTMLElement.prototype.hasPointerCapture) {
    HTMLElement.prototype.hasPointerCapture = () => false;
  }
  if (!HTMLElement.prototype.setPointerCapture) {
    HTMLElement.prototype.setPointerCapture = () => {};
  }
  if (!HTMLElement.prototype.releasePointerCapture) {
    HTMLElement.prototype.releasePointerCapture = () => {};
  }
  if (!HTMLElement.prototype.scrollIntoView) {
    HTMLElement.prototype.scrollIntoView = () => {};
  }
  if (typeof globalThis.ResizeObserver === "undefined") {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});

function mockClipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
  return writeText;
}

describe("ChatCard", () => {
  it("renders role, name, timestamp, content and attachments", () => {
    const { container } = render(
      <ChatCard
        variant="user"
        name="Priyanshu"
        timestamp="9:42 AM"
        dateTime="2026-12-26T09:42:00"
        attachments={<span>brief.pdf</span>}
      >
        Make it calmer.
      </ChatCard>,
    );
    const card = screen.getByRole("article", { name: "Priyanshu message" });
    expect(card).toHaveAttribute("data-role", "user");
    expect(screen.getByText("Priyanshu")).toBeInTheDocument();
    expect(screen.getByText("Make it calmer.")).toBeInTheDocument();
    const time = container.querySelector('[data-slot="chat-card-timestamp"]');
    expect(time).toHaveTextContent("9:42 AM");
    expect(time).toHaveAttribute("datetime", "2026-12-26T09:42:00");
    expect(
      screen.getByRole("group", { name: "Attachments" }),
    ).toHaveTextContent("brief.pdf");
  });

  it("fires copy, retry and edit callbacks from the action row", async () => {
    const onCopy = vi.fn();
    const onRetry = vi.fn();
    const onEdit = vi.fn();
    render(
      <ChatCard onCopy={onCopy} onRetry={onRetry} onEdit={onEdit}>
        Answer text
      </ChatCard>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Copy message" }));
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    await userEvent.click(screen.getByRole("button", { name: "Edit message" }));
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it("copies copyText to the clipboard and still calls onCopy", async () => {
    const writeText = mockClipboard();
    const onCopy = vi.fn();
    render(
      <ChatCard copyText="Answer text" onCopy={onCopy}>
        Answer text
      </ChatCard>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith("Answer text");
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(
      await screen.findByRole("button", { name: "Copied" }),
    ).toBeInTheDocument();
  });

  it("shows a streaming indicator with caret and blocks retry/edit", () => {
    const { container } = render(
      <ChatCard streaming onRetry={() => {}} onEdit={() => {}}>
        Partial answer
      </ChatCard>,
    );
    const card = screen.getByRole("article", { name: "Assistant message" });
    expect(card).toHaveAttribute("aria-busy", "true");
    expect(card).toHaveAttribute("data-streaming", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Streaming response");
    expect(
      container.querySelector('[data-slot="chat-card-caret"]'),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Edit message" })).toBeDisabled();
  });

  it("shows the error state with retry inside the alert", async () => {
    const onRetry = vi.fn();
    render(
      <ChatCard error="The response stopped early." onRetry={onRetry}>
        Partial
      </ChatCard>,
    );
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("The response stopped early.");
    const retry = screen.getByRole("button", { name: "Retry" });
    expect(alert).toContainElement(retry);
    await userEvent.click(retry);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("renders the system variant and a custom avatar slot", () => {
    const { container } = render(
      <ChatCard variant="system" avatar={<span data-testid="custom-avatar" />}>
        Files stay in this conversation.
      </ChatCard>,
    );
    expect(
      screen.getByRole("article", { name: "System message" }),
    ).toHaveAttribute("data-role", "system");
    expect(screen.getByTestId("custom-avatar")).toBeInTheDocument();
    expect(
      container.querySelector('[data-slot="chat-card-system-icon"]'),
    ).not.toBeInTheDocument();
  });
});

const STEPS: ChainOfThoughtStep[] = [
  {
    id: "read",
    title: "Read the brief",
    status: "done",
    durationMs: 820,
    detail: "Brief asks for a calmer empty state.",
  },
  {
    id: "draft",
    title: "Draft the layout",
    status: "running",
    detail: "Widening spacing first.",
    tools: [
      {
        id: "render",
        label: "render_preview · empty-state",
        status: "running",
      },
      {
        id: "search",
        label: "web_search · patterns",
        status: "done",
        durationMs: 1100,
      },
    ],
  },
  { id: "verify", title: "Verify the themes", status: "pending" },
];

describe("ChainOfThought", () => {
  it("collapses and expands the whole panel from the header", async () => {
    render(<ChainOfThought steps={STEPS} />);
    const header = screen.getByRole("button", { name: /thought process/i });
    expect(header).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/1 of 3 done/)).toBeInTheDocument();
    await userEvent.click(header);
    expect(header).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Read the brief")).not.toBeInTheDocument();
    await userEvent.click(header);
    expect(header).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/Read the brief/)).toBeInTheDocument();
  });

  it("expands a step to its detail and tool sub-steps", async () => {
    render(<ChainOfThought steps={STEPS} />);
    // Running step starts open with its tools; done step starts closed.
    expect(screen.getByText("Widening spacing first.")).toBeInTheDocument();
    expect(
      screen.getByText(/render_preview · empty-state/),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Brief asks for a calmer empty state."),
    ).not.toBeInTheDocument();

    const toggle = screen.getByRole("button", { name: /read the brief/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByText("Brief asks for a calmer empty state."),
    ).toBeInTheDocument();
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("marks the running step current and announces statuses", () => {
    const { container } = render(<ChainOfThought steps={STEPS} />);
    const items = container.querySelectorAll(
      '[data-slot="chain-of-thought-step"]',
    );
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveAttribute("data-status", "done");
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[2]).toHaveAttribute("data-status", "pending");
    // Step and its running tool both announce the status.
    expect(screen.getAllByText("(in progress)")).toHaveLength(2);
    expect(screen.getByText("820ms")).toBeInTheDocument();
    expect(screen.getByText("1.1s")).toBeInTheDocument();
  });
});

describe("ContextWindow", () => {
  const segments = [
    { id: "system", label: "System prompt", tokens: 10000 },
    { id: "history", label: "Conversation", tokens: 40000 },
  ];

  it("shows percent, amounts and legend in the accent tone", () => {
    const { container } = render(
      <ContextWindow used={50000} total={100000} segments={segments} />,
    );
    const root = container.querySelector('[data-slot="context-window"]');
    expect(root).toHaveAttribute("data-tone", "accent");
    expect(screen.getByText("50%")).toBeInTheDocument();
    expect(screen.getByText(/50k \/ 100k tokens/)).toBeInTheDocument();
    expect(screen.getByText(/50k left/)).toBeInTheDocument();
    const meter = screen.getByRole("meter", { name: "Context window" });
    expect(meter).toHaveAttribute("aria-valuenow", "50000");
    expect(meter).toHaveAttribute("aria-valuemax", "100000");
    expect(meter).toHaveAttribute(
      "aria-valuetext",
      "50k of 100k tokens used (50%)",
    );
    expect(screen.getByText("System prompt")).toBeInTheDocument();
    expect(screen.getByText("Conversation")).toBeInTheDocument();
    expect(screen.getByText("(10%)")).toBeInTheDocument();
    expect(screen.getByText("(40%)")).toBeInTheDocument();
  });

  it("turns warning at 75% and danger at 90% by default", () => {
    const { container, rerender } = render(
      <ContextWindow used={80000} total={100000} />,
    );
    const root = () => container.querySelector('[data-slot="context-window"]');
    expect(root()).toHaveAttribute("data-tone", "warning");
    expect(screen.getByText("80%")).toBeInTheDocument();
    expect(screen.getByText("Near limit")).toBeInTheDocument();

    rerender(<ContextWindow used={95000} total={100000} />);
    expect(root()).toHaveAttribute("data-tone", "danger");
    expect(screen.getByText("95%")).toBeInTheDocument();
    expect(screen.getByText("Almost full")).toBeInTheDocument();
  });

  it("opens the breakdown popover with exact counts", async () => {
    render(<ContextWindow used={50000} total={100000} segments={segments} />);
    await userEvent.click(screen.getByRole("button", { name: /breakdown/i }));
    expect(await screen.findByText(/10,000 tokens/)).toBeInTheDocument();
    expect(screen.getByText(/40,000 tokens/)).toBeInTheDocument();
    expect(screen.getByText("Remaining")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
  });

  it("renders the ring variant with meter semantics", () => {
    const { container } = render(
      <ContextWindow
        variant="ring"
        used={25000}
        total={100000}
        segments={segments}
      />,
    );
    const root = container.querySelector('[data-slot="context-window"]');
    expect(root).toHaveAttribute("data-variant", "ring");
    const meter = screen.getByRole("meter", { name: "Context window" });
    expect(meter).toHaveAttribute("aria-valuenow", "25000");
    expect(
      container.querySelectorAll('[data-slot="context-window-ring-segment"]')
        .length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText("25%").length).toBeGreaterThan(0);
  });
});

describe("ContextCompaction", () => {
  it("shows before/after counts and the saved percent", () => {
    const { container } = render(
      <ContextCompaction
        beforeTokens={100000}
        afterTokens={30000}
        durationMs={3400}
        timestamp="10:05 AM"
        dateTime="2026-12-26T10:05:00"
      />,
    );
    expect(screen.getByText("Context compacted")).toBeInTheDocument();
    expect(screen.getByText(/100k → 30k tokens/)).toBeInTheDocument();
    expect(screen.getByText(/saved 70% \(70k\)/)).toBeInTheDocument();
    expect(screen.getByText(/in 3.4s/)).toBeInTheDocument();
    const time = container.querySelector(
      '[data-slot="context-compaction-timestamp"]',
    );
    expect(time).toHaveAttribute("datetime", "2026-12-26T10:05:00");
  });

  it("expands and collapses the summary", async () => {
    render(
      <ContextCompaction
        beforeTokens={100000}
        afterTokens={30000}
        summary="Kept the brief and token decisions."
      />,
    );
    const toggle = screen.getByRole("button", { name: /show summary/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByText("Kept the brief and token decisions."),
    ).not.toBeInTheDocument();
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByText("Kept the brief and token decisions."),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: /hide summary/i }),
    );
    expect(
      screen.queryByText("Kept the brief and token decisions."),
    ).not.toBeInTheDocument();
  });

  it("shows running progress without an after count", () => {
    const { container } = render(
      <ContextCompaction status="running" beforeTokens={118400} />,
    );
    const root = container.querySelector('[data-slot="context-compaction"]');
    expect(root).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Compacting context")).toBeInTheDocument();
    expect(
      screen.getByRole("status", { name: "Compaction in progress" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/118.4k tokens/)).toBeInTheDocument();
    expect(screen.queryByText(/saved/)).not.toBeInTheDocument();
  });

  it("shows the error state with a retry action", async () => {
    const onRetry = vi.fn();
    render(
      <ContextCompaction
        status="error"
        beforeTokens={118400}
        error="The summary service timed out."
        onRetry={onRetry}
      />,
    );
    expect(screen.getByText("Compaction failed")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "The summary service timed out.",
    );
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
