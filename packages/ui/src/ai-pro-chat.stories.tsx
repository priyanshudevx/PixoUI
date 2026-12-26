import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Badge } from "./badge";
import { Button } from "./button";
import { ChainOfThought, type ChainOfThoughtStep } from "./chain-of-thought";
import { ChatCard } from "./chat-card";
import {
  ContextCompaction,
  type ContextCompactionStatus,
} from "./context-compaction";
import { ContextWindow } from "./context-window";

const meta = {
  title: "AI/Pro Chat and Context",
  component: ChatCard,
} satisfies Meta<typeof ChatCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ChatCards: Story = {
  render: () => (
    <div className="flex w-[32rem] flex-col gap-3">
      <ChatCard
        variant="system"
        timestamp="9:41 AM"
        dateTime="2026-12-26T09:41:00"
      >
        You are chatting with a design assistant. Files you attach stay in this
        conversation.
      </ChatCard>
      <ChatCard
        variant="user"
        name="Priyanshu"
        timestamp="9:42 AM"
        dateTime="2026-12-26T09:42:00"
        attachments={
          <>
            <Badge tone="neutral">brief.pdf</Badge>
            <Badge tone="neutral">tokens.json</Badge>
          </>
        }
        onEdit={() => {}}
        onCopy={() => {}}
      >
        Make the empty state feel calmer, but keep the primary action obvious.
      </ChatCard>
      <ChatCard
        variant="assistant"
        name="Assistant"
        timestamp="9:42 AM"
        dateTime="2026-12-26T09:42:30"
        copyText="Softened the illustration, widened the spacing, and kept the primary button at full contrast."
        onRetry={() => {}}
        actions={
          <Button variant="ghost" size="xs">
            React
          </Button>
        }
      >
        Softened the illustration, widened the spacing, and kept the primary
        button at full contrast. The secondary action now reads as a quiet text
        button.
      </ChatCard>
      <ChatCard
        variant="assistant"
        name="Assistant"
        streaming
        timestamp="9:43 AM"
        dateTime="2026-12-26T09:43:00"
      >
        Checking the dark theme next, starting with the surface tokens
      </ChatCard>
      <ChatCard
        variant="assistant"
        name="Assistant"
        error="The response stopped before it finished."
        onRetry={() => {}}
      >
        Here is the first half of the comparison…
      </ChatCard>
    </div>
  ),
};

export const ChatCardInteractive: Story = {
  render: function InteractiveStory() {
    const [streaming, setStreaming] = useState(true);
    const [log, setLog] = useState<string[]>([]);
    const note = (entry: string) =>
      setLog((current) => [...current.slice(-3), entry]);
    return (
      <div className="flex w-[32rem] flex-col gap-4">
        <ChatCard
          variant="assistant"
          name="Assistant"
          streaming={streaming}
          copyText="A calmer empty state, with the primary action still obvious."
          onCopy={() => note("Copied")}
          onRetry={() => note("Retry requested")}
          onEdit={() => note("Edit requested")}
        >
          A calmer empty state, with the primary action still obvious
          {streaming ? "" : "."}
        </ChatCard>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setStreaming((value) => !value)}
          >
            {streaming ? "Finish stream" : "Restart stream"}
          </Button>
          <span className="text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
            {log.length > 0 ? log.join(" · ") : "Try copy, retry or edit"}
          </span>
        </div>
      </div>
    );
  },
};

const CHAIN_STEPS: ChainOfThoughtStep[] = [
  {
    id: "read",
    title: "Read the brief and attached files",
    status: "done",
    durationMs: 820,
    detail:
      "brief.pdf sets a calm tone; tokens.json already defines surface and accent values for both themes.",
  },
  {
    id: "compare",
    title: "Compare empty-state patterns",
    status: "done",
    durationMs: 2400,
    tools: [
      {
        id: "search",
        label: "web_search · empty state patterns",
        status: "done",
        durationMs: 1100,
        detail: "12 results, 3 kept",
      },
      {
        id: "read-file",
        label: "read_file · tokens.json",
        status: "done",
        durationMs: 140,
      },
    ],
  },
  {
    id: "draft",
    title: "Draft the calmer layout",
    status: "running",
    detail: "Widening spacing first, then re-checking button contrast.",
    tools: [
      {
        id: "render",
        label: "render_preview · empty-state",
        status: "running",
      },
    ],
  },
  {
    id: "verify",
    title: "Verify dark theme and keyboard flow",
    status: "pending",
  },
];

export const ChainOfThoughtTimeline: Story = {
  render: () => (
    <div className="flex w-[32rem] flex-col gap-4">
      <ChainOfThought steps={CHAIN_STEPS} />
      <ChainOfThought
        title="Failed run"
        steps={[
          {
            id: "plan",
            title: "Plan the migration",
            status: "done",
            durationMs: 1500,
          },
          {
            id: "apply",
            title: "Apply token changes",
            status: "error",
            durationMs: 640,
            detail: "Write failed: the token file is read-only.",
            tools: [
              {
                id: "write",
                label: "write_file · tokens.json",
                status: "error",
                durationMs: 640,
                detail: "Permission denied",
              },
            ],
          },
          { id: "report", title: "Report the result", status: "pending" },
        ]}
      />
      <ChainOfThought steps={CHAIN_STEPS} defaultOpen={false} />
    </div>
  ),
};

const SEGMENTS = [
  {
    id: "system",
    label: "System prompt",
    tokens: 4200,
    tone: "accent" as const,
  },
  {
    id: "history",
    label: "Conversation",
    tokens: 38600,
    tone: "info" as const,
  },
  {
    id: "files",
    label: "Attached files",
    tokens: 12400,
    tone: "success" as const,
  },
  {
    id: "tools",
    label: "Tool results",
    tokens: 6800,
    tone: "warning" as const,
  },
];

export const ContextWindows: Story = {
  render: function ContextStory() {
    const [used, setUsed] = useState(62000);
    return (
      <div className="flex w-[28rem] flex-col gap-6">
        <ContextWindow used={62000} total={128000} segments={SEGMENTS} />
        <ContextWindow used={102400} total={128000} segments={SEGMENTS} />
        <ContextWindow used={121000} total={128000} />
        <div className="flex flex-col gap-2">
          <ContextWindow used={used} total={128000} label="Drag to fill" />
          <input
            type="range"
            min={0}
            max={128000}
            step={1000}
            value={used}
            aria-label="Used tokens"
            onChange={(event) => setUsed(Number(event.target.value))}
          />
        </div>
      </div>
    );
  },
};

export const ContextRing: Story = {
  render: () => (
    <div className="flex w-[28rem] flex-col gap-6">
      <ContextWindow
        variant="ring"
        used={62000}
        total={128000}
        segments={SEGMENTS}
      />
      <ContextWindow variant="ring" used={118000} total={128000} />
    </div>
  ),
};

export const ContextCompactions: Story = {
  render: function CompactionStory() {
    const [status, setStatus] = useState<ContextCompactionStatus>("done");
    return (
      <div className="flex w-[32rem] flex-col gap-4">
        <ContextCompaction
          status={status}
          beforeTokens={118400}
          afterTokens={status === "running" ? undefined : 31200}
          durationMs={status === "done" ? 3400 : undefined}
          timestamp="10:05 AM"
          dateTime="2026-12-26T10:05:00"
          error="The summary service timed out. Your full history is unchanged."
          onRetry={() => setStatus("running")}
          summary={
            "Kept: the calm empty-state brief, token decisions for both themes, and the open question about button contrast.\nDropped: superseded drafts and raw tool output."
          }
        />
        <div className="flex flex-wrap gap-2">
          {(["running", "done", "error"] as const).map((value) => (
            <Button
              key={value}
              size="sm"
              variant={status === value ? "primary" : "ghost"}
              onClick={() => setStatus(value)}
            >
              {value}
            </Button>
          ))}
        </div>
        <ContextCompaction
          beforeTokens={96000}
          afterTokens={28400}
          durationMs={2100}
          defaultOpen
          summary="Earlier turns folded into a short brief; attachments and decisions kept."
        />
      </div>
    );
  },
};
