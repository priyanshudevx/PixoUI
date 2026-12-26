import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Field } from "./field";
import { Input } from "./input";

const meta = {
  title: "Core/Input and field",
  component: Input,
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Sizes: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-3">
      <Input size="sm" placeholder="Small 28" aria-label="Small" />
      <Input size="md" placeholder="Medium 32" aria-label="Medium" />
      <Input size="lg" placeholder="Large 36" aria-label="Large" />
      <Input size="xl" placeholder="Extra large 44" aria-label="Extra large" />
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <Field
        label="Project name"
        hint="Required"
        description="Shown in the workspace switcher."
      >
        <Input placeholder="Northloop" />
      </Field>
      <Field label="Email" error="That address looks incomplete.">
        <Input type="email" defaultValue="priyanshu@" />
      </Field>
      <Field label="Username" description="Available.">
        <Input defaultValue="priyanshu" valid />
      </Field>
      <Field label="Workspace ID" description="Set by your admin.">
        <Input defaultValue="ws-1042" disabled />
      </Field>
    </div>
  ),
};

export const AffixesAndCount: Story = {
  render: function AffixStory() {
    const [value, setValue] = useState("northloop");
    return (
      <div className="flex w-80 flex-col gap-4">
        <Field label="Budget" description="Per month, before tax.">
          <Input
            prefix="₹"
            suffix="INR"
            inputMode="numeric"
            defaultValue="5000"
          />
        </Field>
        <Field
          label="Slug"
          count={{ value: value.length, max: 24 }}
          description="Lowercase letters and dashes."
        >
          <Input
            value={value}
            maxLength={28}
            onChange={(event) => setValue(event.target.value)}
          />
        </Field>
      </div>
    );
  },
};
