import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import { AIField } from "./ai-field";
import { Button } from "./button";
import {
  ChatComposer,
  type ChatComposerAttachment,
  type ChatComposerStatus,
} from "./chat-composer";
import { Chip } from "./chip";
import { PromptInput } from "./prompt-input";
import { SwitchRow } from "./switch";

const meta = {
  title: "AI/Chat input",
  component: ChatComposer,
} satisfies Meta<typeof ChatComposer>;

export default meta;
type Story = StoryObj<typeof meta>;

function Log({ lines }: { lines: string[] }) {
  if (lines.length === 0) return null;
  return (
    <ul className="flex flex-col gap-1 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]">
      {lines.map((line, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: log lines may repeat
        <li key={`${line}-${index}`}>{line}</li>
      ))}
    </ul>
  );
}

export const Composer: Story = {
  render: function ComposerStory() {
    const [status, setStatus] = useState<ChatComposerStatus>("ready");
    const [effort, setEffort] = useState<0 | 1 | 2 | 3>(1);
    const [dictating, setDictating] = useState(false);
    const [files, setFiles] = useState<ChatComposerAttachment[]>([
      { id: "1", name: "tokens.fig", status: "ready" },
      { id: "2", name: "screenshot.png", status: "uploading", progress: 62 },
    ]);
    const [log, setLog] = useState<string[]>([]);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(
      () => () => {
        if (timer.current) clearTimeout(timer.current);
      },
      [],
    );

    const push = (line: string) => setLog((lines) => [line, ...lines]);

    const handleSubmit = (draft: { text: string }) => {
      push(`Sent: ${draft.text}`);
      setStatus("streaming");
      timer.current = setTimeout(() => setStatus("ready"), 6000);
    };

    const handleStop = () => {
      if (timer.current) clearTimeout(timer.current);
      setStatus("ready");
      push("Stopped");
    };

    return (
      <div className="flex w-[36rem] max-w-full flex-col gap-4">
        <ChatComposer
          status={status}
          placeholder="Ask about your design system…"
          quote="Buttons should feel instant."
          onClearQuote={() => push("Quote cleared")}
          attachments={files}
          onRemoveAttachment={(id) =>
            setFiles((current) => current.filter((file) => file.id !== id))
          }
          onFiles={(picked) =>
            push(
              `Files reported: ${picked.map((file) => file.name).join(", ")}`,
            )
          }
          onSubmit={handleSubmit}
          onQueue={(draft) => push(`Queued: ${draft.text}`)}
          onStop={handleStop}
          onEditLast={() => push("Edit last message")}
          onCommandTrigger={(trigger) => push(`Trigger: ${trigger}`)}
          mentionSlot={
            <Button variant="ghost" size="md">
              @ Mention
            </Button>
          }
          toolsSlot={<Chip size="sm">Web</Chip>}
          modelSlot={<Chip size="sm">Model: Swift</Chip>}
          effort={effort}
          onEffortChange={setEffort}
          dictating={dictating}
          onDictate={() => setDictating((current) => !current)}
          onCancelDictation={() => setDictating(false)}
          folderSlot={<span>~/projects/design-system</span>}
          branchSlot={<span>feat/composer</span>}
          permissionSlot={<span>Ask before edits</span>}
        />
        <div className="flex flex-wrap items-center gap-4">
          <SwitchRow
            label="Streaming"
            checked={status === "streaming"}
            onCheckedChange={(checked) =>
              checked ? handleSubmit({ text: "(simulated)" }) : handleStop()
            }
          />
          <SwitchRow
            label="Error"
            checked={status === "error"}
            onCheckedChange={(checked) =>
              setStatus(checked ? "error" : "ready")
            }
          />
        </div>
        <p className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-faint)]">
          While streaming, typing turns Stop into Queue. Enter sends,
          Shift+Enter adds a line, ArrowUp in an empty box edits the last
          message, Cmd/Ctrl+K focuses.
        </p>
        <Log lines={log} />
      </div>
    );
  },
};

export const Prompt: Story = {
  render: function PromptStory() {
    const [fillMode, setFillMode] = useState(false);
    const [log, setLog] = useState<string[]>([]);
    return (
      <div className="flex w-[32rem] max-w-full flex-col gap-4">
        <PromptInput
          placeholder="What should we design today?"
          suggestions={[
            "Summarise this thread",
            "Draft a release note",
            "Explain tokens simply",
          ]}
          suggestionBehavior={fillMode ? "fill" : "submit"}
          onSubmit={(text) => setLog((lines) => [`Prompt: ${text}`, ...lines])}
          onSuggestion={(suggestion) =>
            setLog((lines) => [`Suggestion: ${suggestion}`, ...lines])
          }
        />
        <SwitchRow
          label="Suggestions fill instead of submit"
          checked={fillMode}
          onCheckedChange={setFillMode}
        />
        <Log lines={log} />
      </div>
    );
  },
};

export const AIFieldStory: Story = {
  name: "AI field",
  render: function AIFieldStory() {
    const [value, setValue] = useState("A calmer empty state");
    const [loading, setLoading] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(
      () => () => {
        if (timer.current) clearTimeout(timer.current);
      },
      [],
    );

    const generate = (current: string) => {
      setLoading(true);
      timer.current = setTimeout(() => {
        setLoading(false);
        setValue(`${current} — rewritten with a softer tone.`);
      }, 1800);
    };

    return (
      <div className="flex w-[32rem] max-w-full flex-col gap-4">
        <AIField
          aria-label="Headline"
          value={value}
          onValueChange={setValue}
          loading={loading}
          loadingLabel="Writing…"
          onGenerate={generate}
        />
        <SwitchRow
          label="Loading"
          checked={loading}
          onCheckedChange={setLoading}
        />
        <AIField
          aria-label="Disabled headline"
          defaultValue="Locked while publishing"
          disabled
        />
      </div>
    );
  },
};
