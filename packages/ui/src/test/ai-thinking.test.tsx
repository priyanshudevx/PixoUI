import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CodeBlock } from "../code-block";
import { StreamingText, useStreamingText } from "../streaming-text";
import { ThinkingIndicator } from "../thinking-indicator";
import { ThinkingState } from "../thinking-state";
import { ToolCall } from "../tool-call";

function mockReducedMotion(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

function mockClipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
  return writeText;
}

afterEach(() => {
  vi.useRealTimers();
  mockReducedMotion(false);
});

describe("ThinkingState", () => {
  it("expands and collapses the step list", async () => {
    render(
      <ThinkingState status="streaming" words="Searching">
        Step detail here
      </ThinkingState>,
    );
    const header = screen.getByRole("button", { name: /searching/i });
    expect(header).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(header);
    expect(header).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Step detail here")).toBeInTheDocument();
    await userEvent.click(header);
    expect(header).toHaveAttribute("aria-expanded", "false");
  });

  it("folds to a summary with elapsed and keeps the flag visible", () => {
    render(
      <ThinkingState status="ready" elapsedSeconds={42} flag="Retried once" />,
    );
    expect(screen.getByText("Thought for 42s")).toBeInTheDocument();
    expect(screen.getByText("Retried once")).toBeInTheDocument();
    // No steps: plain text, nothing focusable.
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("ticks the elapsed timer while streaming and freezes when ready", () => {
    vi.useFakeTimers();
    const { rerender, container } = render(
      <ThinkingState status="streaming" words="Working" elapsedSeconds={5} />,
    );
    const elapsed = () =>
      container.querySelector('[data-slot="thinking-state-elapsed"]')
        ?.textContent;
    expect(elapsed()).toBe("5s");
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(elapsed()).toBe("7s");
    rerender(
      <ThinkingState status="ready" words="Working" elapsedSeconds={7} />,
    );
    expect(screen.getByText("Thought for 7s")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByText("Thought for 7s")).toBeInTheDocument();
  });

  it("auto-folds the step list when status reaches ready", () => {
    const { rerender } = render(
      <ThinkingState status="streaming" words="Working" defaultOpen>
        Steps
      </ThinkingState>,
    );
    expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "true");
    rerender(
      <ThinkingState status="ready" elapsedSeconds={3} defaultOpen>
        Steps
      </ThinkingState>,
    );
    expect(screen.getByRole("button")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });
});

describe("ThinkingIndicator", () => {
  it("exposes a status role and rotates visible labels", () => {
    vi.useFakeTimers();
    render(
      <ThinkingIndicator
        labels={["Reading", "Planning"]}
        labelIntervalMs={1000}
      />,
    );
    const status = screen.getByRole("status", { name: "Thinking" });
    expect(status).toHaveTextContent("Reading");
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(status).toHaveTextContent("Planning");
    // Accessible name stays stable while the visible label rotates.
    expect(screen.getByRole("status", { name: "Thinking" })).toBe(status);
  });

  it("does not rotate labels under reduced motion", () => {
    vi.useFakeTimers();
    mockReducedMotion(true);
    render(
      <ThinkingIndicator
        variant="orb"
        labels={["Reading", "Planning"]}
        labelIntervalMs={1000}
      />,
    );
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByRole("status")).toHaveTextContent("Reading");
  });
});

function StreamingHarness({ text }: { text: string }) {
  const { displayed, done, pause, resume, reset } = useStreamingText(text, {
    charsPerSecond: 100,
    writeIn: true,
  });
  return (
    <div>
      <p data-testid="displayed">{displayed}</p>
      <p data-testid="done">{done ? "done" : "streaming"}</p>
      <button type="button" onClick={pause}>
        Pause
      </button>
      <button type="button" onClick={resume}>
        Resume
      </button>
      <button type="button" onClick={reset}>
        Reset
      </button>
    </div>
  );
}

describe("StreamingText", () => {
  it("reveals at a steady pace and announces the full text once done", () => {
    vi.useFakeTimers();
    const text = "a".repeat(50);
    const { container } = render(
      <StreamingText text={text} writeIn charsPerSecond={100} />,
    );
    const displayed = () =>
      container.querySelector('[data-slot="streaming-text-displayed"]')
        ?.textContent ?? "";
    const live = () =>
      container.querySelector('[data-slot="streaming-text-live"]')
        ?.textContent ?? "";
    expect(displayed()).toBe("");
    act(() => {
      vi.advanceTimersByTime(200);
    });
    // 100 chars/sec for 200ms = 20 characters.
    expect(displayed()).toHaveLength(20);
    expect(live()).toBe("");
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(displayed()).toBe(text);
    expect(live()).toBe(text);
    expect(
      container.querySelector('[data-slot="streaming-text"]'),
    ).toHaveAttribute("data-done", "true");
  });

  it("lands pre-filled text instantly without writeIn", () => {
    const { container } = render(<StreamingText text="Already complete" />);
    expect(
      container.querySelector('[data-slot="streaming-text-displayed"]')
        ?.textContent,
    ).toBe("Already complete");
  });

  it("supports pause, resume and reset through the hook", () => {
    vi.useFakeTimers();
    render(<StreamingHarness text={"b".repeat(50)} />);
    const displayed = () => screen.getByTestId("displayed").textContent ?? "";
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(displayed()).toHaveLength(20);
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(displayed()).toHaveLength(20);
    fireEvent.click(screen.getByRole("button", { name: "Resume" }));
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(displayed()).toHaveLength(40);
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(displayed()).toBe("");
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(displayed()).toHaveLength(50);
    expect(screen.getByTestId("done")).toHaveTextContent("done");
  });

  it("chases appended text and lands instantly on ready", () => {
    vi.useFakeTimers();
    const { container, rerender } = render(
      <StreamingText text="Hello" status="streaming" charsPerSecond={100} />,
    );
    const displayed = () =>
      container.querySelector('[data-slot="streaming-text-displayed"]')
        ?.textContent ?? "";
    // Pre-filled portion landed; the append reveals.
    expect(displayed()).toBe("Hello");
    rerender(
      <StreamingText
        text={`Hello${" world".repeat(5)}`}
        status="streaming"
        charsPerSecond={100}
      />,
    );
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(displayed().length).toBeGreaterThan(5);
    expect(displayed().length).toBeLessThan(35);
    rerender(
      <StreamingText
        text={`Hello${" world".repeat(5)}`}
        status="ready"
        charsPerSecond={100}
      />,
    );
    expect(displayed()).toHaveLength(35);
  });

  it("stops where it is on error and calls onStop", () => {
    vi.useFakeTimers();
    const onStop = vi.fn();
    const text = "c".repeat(50);
    const { container, rerender } = render(
      <StreamingText
        text={text}
        writeIn
        status="streaming"
        charsPerSecond={100}
        onStop={onStop}
      />,
    );
    const displayed = () =>
      container.querySelector('[data-slot="streaming-text-displayed"]')
        ?.textContent ?? "";
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(displayed()).toHaveLength(20);
    rerender(
      <StreamingText
        text={text}
        writeIn
        status="error"
        charsPerSecond={100}
        onStop={onStop}
      />,
    );
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(displayed()).toHaveLength(20);
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("reveals whole chunks at once under reduced motion", () => {
    vi.useFakeTimers();
    mockReducedMotion(true);
    const text = "d".repeat(700);
    const { container } = render(
      <StreamingText text={text} writeIn charsPerSecond={100} />,
    );
    const displayed = () =>
      container.querySelector('[data-slot="streaming-text-displayed"]')
        ?.textContent ?? "";
    // First chunk lands immediately, whole — no per-character reveal.
    expect(displayed()).toHaveLength(320);
    act(() => {
      vi.advanceTimersByTime(450);
    });
    expect(displayed()).toHaveLength(640);
    act(() => {
      vi.advanceTimersByTime(450);
    });
    expect(displayed()).toBe(text);
  });
});

describe("ToolCall", () => {
  it("renders status, duration and JSON, and collapses", async () => {
    render(
      <ToolCall
        name="database"
        functionName="query"
        durationMs={1240}
        args={{ table: "users" }}
        result={{ rows: 3 }}
      />,
    );
    expect(screen.getByText("Success")).toBeInTheDocument();
    expect(screen.getByText("1.2s")).toBeInTheDocument();
    expect(screen.getByText(/"table": "users"/)).toBeInTheDocument();
    expect(screen.getByText(/"rows": 3/)).toBeInTheDocument();
    const header = screen.getByRole("button", { name: /database/i });
    expect(header).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(header);
    expect(header).toHaveAttribute("aria-expanded", "false");
  });

  it("derives running status when there is no result yet", () => {
    render(<ToolCall name="web_search" args={{ query: "pixoui" }} />);
    expect(screen.getByText("Running")).toBeInTheDocument();
  });

  it("masks secrets in display and in copies", async () => {
    const writeText = mockClipboard();
    render(
      <ToolCall
        name="api"
        args={{
          api_key: "sk-live-1234567890abcdef",
          note: "visible",
          nested: { token: "abc123" },
        }}
        result={{ ok: true }}
        secrets={["api_key"]}
      />,
    );
    expect(screen.queryByText(/sk-live/)).not.toBeInTheDocument();
    expect(screen.queryByText(/abc123/)).not.toBeInTheDocument();
    expect(screen.getByText(/"note": "visible"/)).toBeInTheDocument();
    const copyButtons = screen.getAllByRole("button", { name: "Copy" });
    await userEvent.click(copyButtons[0]);
    expect(writeText).toHaveBeenCalledTimes(1);
    const copied = writeText.mock.calls[0][0] as string;
    expect(copied).toContain("••••••");
    expect(copied).not.toContain("sk-live");
    expect(copied).not.toContain("abc123");
  });

  it("folds long results behind a more-lines toggle", async () => {
    render(
      <ToolCall
        name="list_files"
        args={{ path: "src" }}
        result={Array.from({ length: 20 }, (_, i) => `file-${i + 1}.tsx`)}
      />,
    );
    const fold = screen.getByRole("button", { name: /\+\d+ more lines/ });
    expect(screen.queryByText(/file-20/)).not.toBeInTheDocument();
    await userEvent.click(fold);
    expect(screen.getByText(/file-20/)).toBeInTheDocument();
  });

  it("shows the error slot in error state", () => {
    render(
      <ToolCall
        name="fetch_url"
        status="error"
        args={{ url: "https://example.com" }}
        error="404 Not Found"
      />,
    );
    // Badge label plus the error section title.
    expect(screen.getAllByText("Error")).toHaveLength(2);
    expect(screen.getByText("404 Not Found")).toBeInTheDocument();
  });
});

describe("CodeBlock", () => {
  it("shows filename, language, line numbers and copies the code", async () => {
    const writeText = mockClipboard();
    const code = "const a = 1;\nconst b = 2;\nconst c = 3;";
    const { container } = render(
      <CodeBlock filename="demo.ts" language="ts" lineNumbers code={code} />,
    );
    expect(screen.getByText("demo.ts")).toBeInTheDocument();
    expect(screen.getByText("ts")).toBeInTheDocument();
    const gutter = container.querySelector('[data-slot="code-block-gutter"]');
    expect(gutter?.textContent).toBe("123");
    await userEvent.click(screen.getByRole("button", { name: /copy/i }));
    expect(writeText).toHaveBeenCalledWith(code);
  });

  it("omits the gutter and header when not asked for", () => {
    const { container } = render(<CodeBlock code="plain" copyable={false} />);
    expect(
      container.querySelector('[data-slot="code-block-gutter"]'),
    ).not.toBeInTheDocument();
    expect(
      container.querySelector('[data-slot="code-block-header"]'),
    ).not.toBeInTheDocument();
    expect(screen.getByText("plain")).toBeInTheDocument();
  });
});
