import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import { AgentAvatar } from "./agent-avatar";
import { AgentStatus } from "./agent-status";
import { ApprovalCard, type ApprovalPhase } from "./approval-card";
import { ClarifyingQuestion } from "./clarifying-question";
import {
  PermissionRequest,
  PermissionRequestStack,
} from "./permission-request";
import { StepList } from "./step-list";
import { UsageMeter } from "./usage-meter";

const meta = {
  title: "AI/Agent",
  component: ApprovalCard,
  args: { title: "Run the migration?" },
} satisfies Meta<typeof ApprovalCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ApprovalWaiting: Story = {
  render: () => (
    <div className="flex w-[28rem] flex-col gap-4">
      <ApprovalCard
        title="Send the summary email?"
        description="The agent drafted a recap for the whole team."
        reason="You asked for a recap after every release."
        rule="Rule: external sends need approval"
        holdToApprove={false}
        changes={[
          { label: "Send to design-team@example.com" },
          { label: "Attach release-notes.pdf" },
        ]}
        onApprove={() => undefined}
        onDeny={() => undefined}
      />
      <ApprovalCard
        title="Delete 42 stale branches?"
        description="This cannot be undone. Approving is press-and-hold by default."
        approveLabel="Hold to delete"
        changes={[
          { label: "Delete 42 merged branches" },
          { label: "Oldest: feature/old-landing (214 days)" },
        ]}
        onApprove={() => undefined}
        onDeny={() => undefined}
      />
    </div>
  ),
};

export const ApprovalInteractive: Story = {
  render: function ApprovalInteractiveStory() {
    const [phase, setPhase] = useState<ApprovalPhase>("waiting");
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    useEffect(
      () => () => {
        if (timer.current) clearTimeout(timer.current);
      },
      [],
    );
    return (
      <div className="flex w-[28rem] flex-col gap-3">
        <ApprovalCard
          title="Deploy to production?"
          description="Hold to approve and watch it work, then resolve. Deny collapses straight to the receipt."
          phase={phase}
          workingLabel="Deploying…"
          onApprove={() => {
            setPhase("working");
            timer.current = setTimeout(() => setPhase("done"), 1600);
          }}
          onDeny={() => setPhase("denied")}
          changes={[
            {
              label: "Build #128",
              status: phase === "waiting" ? "pending" : "done",
            },
            {
              label: "Ship 14 changed files",
              status:
                phase === "working"
                  ? "running"
                  : phase === "done"
                    ? "done"
                    : "pending",
            },
          ]}
        />
        <button
          type="button"
          className="self-start text-sm underline"
          onClick={() => setPhase("waiting")}
        >
          Reset demo
        </button>
      </div>
    );
  },
};

export const ApprovalResolved: Story = {
  render: () => (
    <div className="flex w-[28rem] flex-col gap-2">
      <ApprovalCard
        title="Send the summary email to the whole team?"
        topic="Summary email"
        phase="done"
        changes={[
          { label: "Send to design-team@example.com", status: "done" },
          { label: "Attach release-notes.pdf", status: "done" },
        ]}
      />
      <ApprovalCard title="Delete 42 stale branches?" phase="denied" />
      <ApprovalCard
        title="Deploy to production?"
        phase="failed"
        failedLabel="Failed — build error"
        changes={[
          { label: "Build #128", status: "done" },
          { label: "Ship 14 changed files", status: "failed" },
        ]}
        onRetry={() => undefined}
        onDeny={() => undefined}
      />
      <ApprovalCard
        title="Run the migration?"
        phase="working"
        workingLabel="Migrating 12 tables…"
        changes={[
          { label: "users table", status: "done" },
          { label: "orders table", status: "running" },
          { label: "invoices table", status: "pending" },
        ]}
      />
    </div>
  ),
};

export const Clarifying: Story = {
  render: function ClarifyingStory() {
    const [answer, setAnswer] = useState<string>("—");
    return (
      <div className="flex w-[28rem] flex-col gap-4">
        <ClarifyingQuestion
          question="Which tone should the announcement use?"
          description="Pick one, or describe your own."
          options={[
            {
              value: "playful",
              label: "Playful",
              description: "Light, a little cheeky",
            },
            {
              value: "formal",
              label: "Formal",
              description: "Safe for enterprise readers",
            },
            { value: "short", label: "Short and direct" },
          ]}
          allowOther
          onSubmit={(value, otherText) =>
            setAnswer(otherText ? `other: ${otherText}` : value)
          }
          onSkip={() => setAnswer("skipped")}
        />
        <ClarifyingQuestion
          question="How long should it be?"
          variant="chips"
          options={[
            { value: "tweet", label: "One line" },
            { value: "para", label: "A paragraph" },
            { value: "post", label: "Full post" },
          ]}
          allowOther
          onSubmit={(value, otherText) =>
            setAnswer(otherText ? `other: ${otherText}` : value)
          }
        />
        <p className="text-sm">Last answer: {answer}</p>
      </div>
    );
  },
};

export const Permissions: Story = {
  render: () => (
    <div className="flex w-[28rem] flex-col gap-4">
      <PermissionRequest
        title="Read your calendar?"
        description="To find a slot that works for everyone."
        scopes={["View event titles", "View free/busy times"]}
        riskLevel="low"
        onDecision={() => undefined}
      />
      <PermissionRequest
        title="Send email on your behalf?"
        scopes={["Send from your address", "Read replies in the thread"]}
        riskLevel="medium"
        onDecision={() => undefined}
      />
      <PermissionRequest
        title="Run shell commands?"
        description="Commands run with your user permissions."
        scopes={["Execute arbitrary commands", "Access the filesystem"]}
        riskLevel="high"
        onDecision={() => undefined}
      />
      <PermissionRequest
        title="Read your calendar?"
        scopes={["View event titles"]}
        resolved="allow-once"
      />
      <PermissionRequest
        title="Run shell commands?"
        scopes={["Execute arbitrary commands"]}
        riskLevel="high"
        resolved="deny"
      />
    </div>
  ),
};

export const PermissionStack: Story = {
  render: () => (
    <div className="w-[28rem]">
      <PermissionRequestStack
        keyboardScope
        requests={[
          {
            id: "push",
            title: "Push to origin?",
            description: "Publishes the current branch.",
            command: "git push origin feature/approval-card",
          },
          {
            id: "post",
            title: "Post the release note?",
            scopes: ["Publish to the team channel"],
          },
          {
            id: "wipe",
            title: "Delete the build cache?",
            description: "Destructive: excluded from Allow all.",
            command: "rm -rf .cache/build",
            destructive: true,
            details: "Frees 1.2 GB. Next build starts cold.",
          },
        ]}
      />
    </div>
  ),
};

export const StatusAndAvatar: Story = {
  render: function StatusStory() {
    const [startedAt] = useState(() => Date.now() - 65_000);
    return (
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-4">
          <AgentAvatar name="Scout Agent" size="xs" state="idle" />
          <AgentAvatar name="Scout Agent" size="sm" state="waiting" />
          <AgentAvatar name="Scout Agent" state="working" />
          <AgentAvatar name="Research Agent" size="lg" state="done" />
          <AgentAvatar name="Deploy Agent" size="xl" state="error" />
        </div>
        <div className="flex flex-col gap-2">
          <AgentStatus state="idle" />
          <AgentStatus
            state="working"
            label="Searching the web"
            startedAt={startedAt}
          />
          <AgentStatus state="waiting" label="Waiting for your approval" />
          <AgentStatus
            state="error"
            label="Tool call failed"
            elapsedSeconds={754}
          />
          <AgentStatus state="done" label="Finished" elapsedSeconds={754} />
        </div>
      </div>
    );
  },
};

export const Steps: Story = {
  render: () => (
    <div className="w-[28rem]">
      <StepList
        aria-label="Run steps"
        steps={[
          {
            id: "plan",
            title: "Plan the approach",
            status: "done",
            detail: "Broke the task into 5 steps.",
          },
          {
            id: "search",
            title: "Search the docs",
            description: "12 sources checked",
            status: "done",
          },
          {
            id: "draft",
            title: "Draft the summary",
            status: "active",
            detail: "Writing section 2 of 3…",
          },
          { id: "review", title: "Self-review", status: "pending" },
          {
            id: "send",
            title: "Send for approval",
            status: "error",
            detail: "Approval channel unreachable; will retry.",
          },
        ]}
      />
    </div>
  ),
};

export const Usage: Story = {
  render: () => (
    <div className="flex w-96 flex-col gap-6">
      <UsageMeter
        label="Tokens this run"
        used={12_400}
        limit={100_000}
        cost="$0.18"
        breakdown={[
          { label: "Input", value: 9_800 },
          { label: "Output", value: 2_600 },
        ]}
      />
      <UsageMeter
        label="Credits this month"
        used={820}
        limit={1_000}
        unit="credits"
        breakdown={[
          { label: "Chat", value: 510 },
          { label: "Agents", value: 310 },
        ]}
      />
      <UsageMeter label="Tokens this run" used={97_500} limit={100_000} />
    </div>
  ),
};
