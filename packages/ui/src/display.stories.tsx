import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Avatar, AvatarGroup } from "./avatar";
import { Badge, BadgeCount } from "./badge";
import { Chip } from "./chip";
import { Kbd } from "./kbd";
import { KeyValueList } from "./key-value-list";
import { ListRow } from "./list-row";
import { Meter } from "./meter";
import { StatusDot } from "./status-dot";

const meta = {
  title: "Core/Display",
  component: Badge,
  args: { children: "Badge" },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const BadgesAndChips: Story = {
  render: function BadgeStory() {
    const [tags, setTags] = useState(["Design", "Research"]);
    return (
      <div className="flex w-96 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Neutral</Badge>
          <Badge tone="success" dot>
            Active
          </Badge>
          <Badge tone="warning" variant="outline">
            Pending
          </Badge>
          <Badge tone="danger" variant="solid">
            Failed
          </Badge>
          <Badge tone="accent" size="md">
            Pro
          </Badge>
          <Badge tone="info" variant="plain">
            Beta
          </Badge>
          <BadgeCount count={7} />
          <BadgeCount count={128} />
          <BadgeCount count={3} dot />
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Chip
              key={tag}
              selected={tag === "Design"}
              removeLabel={`Remove ${tag}`}
              onRemove={() => setTags(tags.filter((item) => item !== tag))}
            >
              {tag}
            </Chip>
          ))}
        </div>
      </div>
    );
  },
};

export const AvatarsAndStatus: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Avatar name="Priyanshu Gupta" size="xs" />
        <Avatar
          name="Priyanshu Gupta"
          size="sm"
          status="success"
          statusLabel="Online"
        />
        <Avatar name="Asha Rao" status="warning" statusLabel="Away" />
        <Avatar name="Kabir Singh" size="lg" />
        <Avatar
          name="Meera Nair"
          size="xl"
          status="danger"
          statusLabel="Busy"
        />
      </div>
      <AvatarGroup max={3} aria-label="Project members">
        <Avatar name="Asha Rao" />
        <Avatar name="Kabir Singh" />
        <Avatar name="Meera Nair" />
        <Avatar name="Dev Patel" />
        <Avatar name="Ira Bose" />
      </AvatarGroup>
      <div className="flex items-center gap-4">
        <StatusDot tone="success" pulse label="Live" showLabel />
        <StatusDot tone="warning" label="Degraded" showLabel />
        <StatusDot tone="danger" label="Down" showLabel />
      </div>
      <div className="flex items-center gap-4">
        <StatusDot tone="idle" label="Idle" showLabel />
        <StatusDot tone="working" pulse label="Working" showLabel />
        <StatusDot tone="waiting" label="Waiting" showLabel />
        <StatusDot tone="done" label="Done" showLabel />
        <StatusDot tone="error" label="Error" showLabel />
      </div>
    </div>
  ),
};

export const ListsAndMeter: Story = {
  render: () => (
    <div className="flex w-96 flex-col gap-6">
      <div className="flex flex-col">
        <ListRow
          leading={<Avatar name="Asha Rao" size="sm" />}
          title="Asha Rao"
          description="asha@example.com"
          trailing={
            <Badge tone="success" dot>
              Active
            </Badge>
          }
          onClick={() => undefined}
        />
        <ListRow
          leading={<Avatar name="Kabir Singh" size="sm" />}
          title="Kabir Singh"
          description="kabir@example.com"
          selected
          href="#kabir"
        />
        <ListRow title="Archived workspace" description="Read only" disabled />
      </div>
      <KeyValueList
        items={[
          { key: "Plan", value: "Pro (annual)" },
          { key: "Seats", value: "8 of 10" },
          { key: "Renews", value: "12 Jan 2027" },
        ]}
      />
      <Meter label="Storage" value={72} valueText="7.2 GB of 10 GB" />
      <Meter label="API usage" value={94} />
      <p className="flex items-center gap-2 text-sm">
        Press <Kbd keys={["Ctrl", "K"]} /> to search, <Kbd>Esc</Kbd> to close.
      </p>
    </div>
  ),
};
