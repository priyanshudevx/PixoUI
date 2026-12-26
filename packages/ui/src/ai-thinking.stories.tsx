import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import { Button } from "./button";
import { CodeBlock } from "./code-block";
import { StreamingText, useStreamingText } from "./streaming-text";
import { ThinkingIndicator } from "./thinking-indicator";
import { ThinkingState, type ThinkingStatus } from "./thinking-state";
import { ToolCall } from "./tool-call";

const meta = {
  title: "AI/Thinking and Streaming",
  component: ThinkingState,
} satisfies Meta<typeof ThinkingState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ThinkingStates: Story = {
  render: () => (
    <div className="flex w-[28rem] flex-col gap-4">
      <ThinkingState status="submitted" words="Reading your message" />
      <ThinkingState
        status="streaming"
        words="Searching the docs"
        elapsedSeconds={7}
        flag="Retried once"
      />
      <ThinkingState status="streaming" mark="dots" words="Planning" />
      <ThinkingState status="ready" elapsedSeconds={42} />
      <ThinkingState status="ready" elapsedSeconds={125} headMode="action" />
      <ThinkingState status="error" elapsedSeconds={9} flag="Tool timed out" />
      <ThinkingState status="ready" elapsedSeconds={18} size="md" />
      <ThinkingState status="streaming" words="Working through it" defaultOpen>
        {
          "Checked the token values\nCompared light and dark\nDrafting the answer"
        }
      </ThinkingState>
    </div>
  ),
};

export const ThinkingTimerToggle: Story = {
  render: function TimerStory() {
    const [status, setStatus] = useState<ThinkingStatus>("streaming");
    const [startedAt, setStartedAt] = useState(() => Date.now());
    const restart = () => {
      setStartedAt(Date.now());
      setStatus("streaming");
    };
    return (
      <div className="flex w-[28rem] flex-col gap-4">
        <ThinkingState
          status={status}
          words="Reasoning about the layout"
          startedAt={startedAt}
          defaultOpen
        >
          {
            "Measured the row height\nChecked the fold timing\nWriting the summary"
          }
        </ThinkingState>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={restart}>
            Restart timer
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setStatus("ready")}
          >
            Finish (folds to summary)
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setStatus("error")}
          >
            Fail
          </Button>
        </div>
      </div>
    );
  },
};

export const ThinkingIndicators: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <ThinkingIndicator />
      <ThinkingIndicator variant="orb" label="Thinking" />
      <ThinkingIndicator
        variant="orb"
        size="sm"
        labels={["Reading", "Planning", "Writing"]}
      />
      <ThinkingIndicator
        labels={["Searching", "Comparing sources", "Drafting"]}
        labelIntervalMs={1600}
      />
      <ThinkingIndicator showLabel={false} />
    </div>
  ),
};

const ANSWER =
  "The reveal runs at a steady pace and speeds up when it falls behind the stream, so a fast model never leaves the text lagging.\n\nA blank line starts a new paragraph. When the status lands on ready, the whole answer settles into plain, selectable text.";

export const StreamingControls: Story = {
  render: function StreamingStory() {
    const [speed, setSpeed] = useState(120);
    const { displayed, done, streaming, paused, pause, resume, reset } =
      useStreamingText(ANSWER, { charsPerSecond: speed, writeIn: true });
    return (
      <div className="flex w-[32rem] flex-col gap-4">
        <p className="min-h-24 whitespace-pre-wrap text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]">
          {displayed}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {streaming || !paused ? (
            <Button size="sm" variant="secondary" onClick={pause}>
              Pause
            </Button>
          ) : (
            <Button size="sm" variant="secondary" onClick={resume}>
              Play
            </Button>
          )}
          <Button size="sm" variant="secondary" onClick={reset}>
            Reset
          </Button>
          {[60, 120, 300].map((value) => (
            <Button
              key={value}
              size="sm"
              variant={speed === value ? "primary" : "ghost"}
              onClick={() => setSpeed(value)}
            >
              {value}/s
            </Button>
          ))}
          <span className="text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
            {done ? "Done" : paused ? "Paused" : "Streaming"}
          </span>
        </div>
      </div>
    );
  },
};

const CHUNKS = [
  "Chunks arrive from the host ",
  "and the text reveals at a steady pace, ",
  "with a soft leading edge instead of a blinking cursor.\n\n",
  "Reduced-motion readers get whole chunks at once.",
];

export const StreamingLiveChunks: Story = {
  render: function LiveStory() {
    const [text, setText] = useState("");
    const [status, setStatus] = useState<"streaming" | "ready">("streaming");
    const timer = useRef<ReturnType<typeof setInterval> | null>(null);
    const play = () => {
      if (timer.current) clearInterval(timer.current);
      setText("");
      setStatus("streaming");
      let index = 0;
      timer.current = setInterval(() => {
        index += 1;
        setText(CHUNKS.slice(0, index).join(""));
        if (index >= CHUNKS.length) {
          if (timer.current) clearInterval(timer.current);
          setStatus("ready");
        }
      }, 900);
    };
    useEffect(
      () => () => {
        if (timer.current) clearInterval(timer.current);
      },
      [],
    );
    return (
      <div className="flex w-[32rem] flex-col gap-4">
        <div className="min-h-24">
          <StreamingText text={text} status={status} />
        </div>
        <div>
          <Button size="sm" variant="secondary" onClick={play}>
            Replay stream
          </Button>
        </div>
        <StreamingText
          text="Write-in on mount with a caret edge, for already-complete text."
          writeIn
          edge="caret"
          charsPerSecond={60}
        />
      </div>
    );
  },
};

export const ToolCalls: Story = {
  render: () => (
    <div className="flex w-[32rem] flex-col gap-3">
      <ToolCall
        name="web_search"
        functionName="search"
        args={{ query: "steady pace streaming text", limit: 5 }}
      />
      <ToolCall
        name="database"
        functionName="query"
        durationMs={1240}
        args={{
          table: "users",
          api_key: "sk-live-1234567890abcdef",
          filters: { plan: "pro", region: "in" },
        }}
        result={{ rows: 3, ids: ["u_1", "u_2", "u_3"] }}
        secrets={["api_key"]}
      />
      <ToolCall
        name="fetch_url"
        status="error"
        durationMs={320}
        args={{ url: "https://example.com/missing" }}
        error="404 Not Found: the page does not exist."
      />
      <ToolCall
        name="list_files"
        durationLabel="2.4s"
        defaultOpen={false}
        args={{ path: "src/components" }}
        result={Array.from({ length: 20 }, (_, i) => `file-${i + 1}.tsx`)}
      />
    </div>
  ),
};

export const CodeBlocks: Story = {
  render: () => (
    <div className="flex w-[32rem] flex-col gap-4">
      <CodeBlock
        filename="streaming-text.tsx"
        language="tsx"
        lineNumbers
        code={`const { displayed, done } = useStreamingText(text, {\n  charsPerSecond: 120,\n  status,\n});\n\nreturn <p>{displayed}</p>;`}
      />
      <CodeBlock language="bash" code="pnpm --filter @pixoui/ui test" />
      <CodeBlock
        copyable={false}
        wrap
        code="A long line without a header or copy button wraps instead of scrolling sideways when wrap is on."
      />
    </div>
  ),
};
