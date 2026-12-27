import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ActionButton, type ActionButtonState } from "./action-button";
import { Button } from "./button";
import { ButtonGroup } from "./button-group";
import { ConfirmButton } from "./confirm-button";
import { CopyButton } from "./copy-button";
import { IconButton } from "./icon-button";
import { SignInButtons } from "./sign-in-buttons";
import { SplitButton } from "./split-button";

const meta = {
  title: "Core/Button family",
  component: Button,
  args: { children: "Continue" },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary">Get started</Button>
      <Button>Continue</Button>
      <Button variant="secondary-2">Skip</Button>
      <Button variant="danger">Delete project</Button>
      <Button variant="danger-quiet">Delete</Button>
      <Button variant="soft">Soft</Button>
      <Button variant="link">Learn more</Button>
      <Button variant="primary" disabled>
        Disabled
      </Button>
      <Button disabled>Disabled</Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="primary" size="xs">
          Extra small
        </Button>
        <Button variant="primary" size="sm">
          Small
        </Button>
        <Button variant="primary" size="md">
          Medium
        </Button>
        <Button variant="primary" size="lg">
          Large
        </Button>
        <Button variant="primary" size="xl">
          Extra large
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="xs">Extra small</Button>
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
        <Button size="xl">Extra large</Button>
      </div>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button loading loadingLabel="Saving">
        Save
      </Button>
      <Button done>Saved</Button>
      <Button block className="max-w-64">
        Block
      </Button>
    </div>
  ),
};

export const IconButtons: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <IconButton aria-label="Add" variant="primary">
        <PlusGlyph />
      </IconButton>
      <IconButton aria-label="Search" variant="secondary">
        <SearchGlyph />
      </IconButton>
      <IconButton aria-label="More actions">
        <DotsGlyph />
      </IconButton>
      <IconButton aria-label="Remove" variant="danger" size="sm">
        <PlusGlyph />
      </IconButton>
    </div>
  ),
};

export const Groups: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-4">
      <ButtonGroup aria-label="View mode">
        <Button variant="secondary">Day</Button>
        <Button variant="secondary">Week</Button>
        <Button variant="secondary">Month</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Alignment" orientation="vertical">
        <Button variant="secondary">Left</Button>
        <Button variant="secondary">Centre</Button>
        <Button variant="secondary">Right</Button>
      </ButtonGroup>
    </div>
  ),
};

export const Split: Story = {
  render: function SplitStory() {
    const [expanded, setExpanded] = useState(false);
    return (
      <SplitButton
        menuExpanded={expanded}
        onMenuClick={() => setExpanded((value) => !value)}
      >
        Publish
      </SplitButton>
    );
  },
};

export const ActionStates: Story = {
  render: function ActionStory() {
    const [state, setState] = useState<ActionButtonState>("rest");
    return (
      <div className="flex items-center gap-3">
        <ActionButton
          state={state}
          onClick={() => {
            setState("pending");
            setTimeout(() => setState("done"), 900);
          }}
        >
          Run agent
        </ActionButton>
        <ActionButton state="error">Retry sync</ActionButton>
      </div>
    );
  },
};

export const Copy: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <CopyButton value="npx shadcn@latest add @pixoui/button">
        Copy install command
      </CopyButton>
      <CopyButton value="hello" iconOnly />
    </div>
  ),
};

export const Confirm: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <ConfirmButton onConfirm={() => undefined}>Delete project</ConfirmButton>
      <ConfirmButton mode="hold" onConfirm={() => undefined}>
        Hold to delete
      </ConfirmButton>
    </div>
  ),
};

export const SignIn: Story = {
  render: () => (
    <div className="w-80">
      <SignInButtons onProvider={() => undefined} />
    </div>
  ),
};

function PlusGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 5v14M5 12h14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SearchGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2" />
      <path
        d="m16 16 4.5 4.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DotsGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="5" cy="12" r="1.8" />
      <circle cx="12" cy="12" r="1.8" />
      <circle cx="19" cy="12" r="1.8" />
    </svg>
  );
}
