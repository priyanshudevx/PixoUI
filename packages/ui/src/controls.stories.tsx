import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Checkbox, CheckboxRow } from "./checkbox";
import { ChipGroup } from "./chip-group";
import { InlineEdit } from "./inline-edit";
import { RadioGroup } from "./radio-group";
import { SearchField } from "./search-field";
import { SecretField } from "./secret-field";
import { SegmentedControl } from "./segmented-control";
import { Switch, SwitchRow } from "./switch";
import { Textarea } from "./textarea";

const meta = {
  title: "Core/Controls",
  component: Checkbox,
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Checkboxes: Story = {
  render: function CheckboxStory() {
    const [mixed, setMixed] = useState<boolean | "indeterminate">(
      "indeterminate",
    );
    return (
      <div className="flex w-80 flex-col gap-3">
        <CheckboxRow
          label="Email updates"
          description="Weekly digest only."
          defaultChecked
        />
        <CheckboxRow label="SMS alerts" size="lg" />
        <CheckboxRow
          label="Select all files"
          checked={mixed}
          onCheckedChange={setMixed}
        />
        <CheckboxRow label="Locked by admin" disabled defaultChecked />
      </div>
    );
  },
};

export const RadiosAndSwitches: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-6">
      <RadioGroup
        aria-label="Plan"
        defaultValue="pro"
        options={[
          {
            value: "free",
            label: "Free",
            description: "For trying things out.",
          },
          { value: "pro", label: "Pro", description: "For everyday work." },
          { value: "team", label: "Team", disabled: true },
        ]}
      />
      <div className="flex flex-col gap-3">
        <SwitchRow
          label="Notifications"
          description="Push and email."
          defaultChecked
        />
        <SwitchRow label="Auto-save" size="lg" trailing />
        <Switch aria-label="Compact mode" disabled />
      </div>
    </div>
  ),
};

export const SegmentedAndChips: Story = {
  render: function SegmentedStory() {
    const [view, setView] = useState("list");
    const [tags, setTags] = useState<string[]>(["design"]);
    return (
      <div className="flex w-96 flex-col gap-5">
        <SegmentedControl
          aria-label="View"
          value={view}
          onValueChange={setView}
          options={[
            { value: "list", label: "List", count: 12 },
            { value: "board", label: "Board", count: 4 },
            { value: "calendar", label: "Calendar", disabled: true },
          ]}
        />
        <ChipGroup
          aria-label="Topics"
          value={tags}
          onValueChange={setTags}
          options={[
            { value: "design", label: "Design" },
            { value: "code", label: "Code" },
            { value: "music", label: "Music" },
            { value: "travel", label: "Travel", disabled: true },
          ]}
        />
      </div>
    );
  },
};

export const Fields: Story = {
  render: function FieldStory() {
    const [title, setTitle] = useState("Untitled project");
    return (
      <div className="flex w-80 flex-col gap-4">
        <SearchField aria-label="Search projects" defaultValue="north" />
        <SecretField aria-label="Password" defaultValue="hunter2hunter" />
        <Textarea aria-label="Notes" placeholder="Write a note…" rows={3} />
        <Textarea aria-label="Bio" defaultValue="Too short" invalid rows={2} />
        <InlineEdit
          value={title}
          onCommit={setTitle}
          editLabel="Edit project title"
        />
      </div>
    );
  },
};
