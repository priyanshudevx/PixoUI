import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "./button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { IconButton } from "./icon-button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { SplitButton } from "./split-button";
import { Tabs, TabsList, TabsPanel } from "./tabs";
import { Tooltip, TooltipProvider } from "./tooltip";

const meta = {
  title: "Core/Overlays",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function DotsGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="5" cy="12" r="1.8" />
      <circle cx="12" cy="12" r="1.8" />
      <circle cx="19" cy="12" r="1.8" />
    </svg>
  );
}

export const Dropdown: Story = {
  render: function DropdownStory() {
    const [showGrid, setShowGrid] = useState(true);
    const [density, setDensity] = useState("comfortable");
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton aria-label="More actions" variant="secondary">
            <DotsGlyph />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuLabel>Project</DropdownMenuLabel>
          <DropdownMenuItem shortcut="⌘E">Rename</DropdownMenuItem>
          <DropdownMenuItem shortcut="⌘D">Duplicate</DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>Archive</DropdownMenuItem>
              <DropdownMenuItem>Shared folder</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem
            checked={showGrid}
            onCheckedChange={setShowGrid}
          >
            Show grid
          </DropdownMenuCheckboxItem>
          <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
            <DropdownMenuRadioItem value="comfortable">
              Comfortable
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="compact">
              Compact
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled>Export (soon)</DropdownMenuItem>
          <DropdownMenuItem destructive>Delete project</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  },
};

export const SplitButtonMenu: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <SplitButton
        menuItems={[
          { label: "Save as draft", shortcut: "⌘S" },
          { label: "Save and publish" },
          { label: "Discard changes", destructive: true },
        ]}
      >
        Save
      </SplitButton>
      <SplitButton variant="secondary" onMenuClick={() => {}}>
        Export
      </SplitButton>
    </div>
  ),
};

export const TabsVariants: Story = {
  render: () => (
    <div className="flex max-w-xl flex-col gap-8">
      <Tabs defaultValue="overview">
        <TabsList
          options={[
            { value: "overview", label: "Overview" },
            { value: "activity", label: "Activity", count: 12 },
            { value: "settings", label: "Settings" },
            { value: "billing", label: "Billing", disabled: true },
          ]}
        />
        <TabsPanel value="overview">Project overview panel.</TabsPanel>
        <TabsPanel value="activity">Recent activity panel.</TabsPanel>
        <TabsPanel value="settings">Settings panel.</TabsPanel>
        <TabsPanel value="billing">Billing panel.</TabsPanel>
      </Tabs>
      <Tabs defaultValue="day" variant="pill" size="sm">
        <TabsList
          options={[
            { value: "day", label: "Day" },
            { value: "week", label: "Week" },
            { value: "month", label: "Month" },
          ]}
        />
        <TabsPanel value="day">Daily view.</TabsPanel>
        <TabsPanel value="week">Weekly view.</TabsPanel>
        <TabsPanel value="month">Monthly view.</TabsPanel>
      </Tabs>
    </div>
  ),
};

export const Tooltips: Story = {
  render: () => (
    <TooltipProvider>
      <div className="flex items-center gap-3">
        <Tooltip label="Save changes" shortcut={["⌘", "S"]}>
          <Button variant="secondary">Save</Button>
        </Tooltip>
        <Tooltip label="More actions" side="bottom" arrow>
          <IconButton aria-label="More actions" variant="secondary">
            <DotsGlyph />
          </IconButton>
        </Tooltip>
      </div>
    </TooltipProvider>
  ),
};

export const DialogSizes: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      {(["sm", "md", "lg"] as const).map((size) => (
        <Dialog key={size}>
          <DialogTrigger asChild>
            <Button variant="secondary">Open {size}</Button>
          </DialogTrigger>
          <DialogContent size={size}>
            <DialogHeader>
              <DialogTitle>Delete this project?</DialogTitle>
              <DialogDescription>
                The project and its files will be removed for everyone. This
                cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="ghost">Cancel</Button>
              </DialogClose>
              <Button variant="destructive">Delete</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ))}
    </div>
  ),
};

export const Drawers: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      {(["left", "right", "bottom"] as const).map((side) => (
        <Drawer key={side}>
          <DrawerTrigger asChild>
            <Button variant="secondary">Open {side}</Button>
          </DrawerTrigger>
          <DrawerContent side={side}>
            <DrawerHeader>
              <DrawerTitle>Filters</DrawerTitle>
              <DrawerDescription>
                Narrow the list, then apply.
              </DrawerDescription>
            </DrawerHeader>
            <p>Drawer body content goes here.</p>
            <DrawerFooter>
              <DrawerClose asChild>
                <Button variant="ghost">Cancel</Button>
              </DrawerClose>
              <Button>Apply filters</Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  ),
};

export const Popovers: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="secondary">Share</Button>
        </PopoverTrigger>
        <PopoverContent align="start">
          <div className="flex flex-col gap-1.5">
            <p className="font-[var(--pixoui-weight-medium)]">
              Share this page
            </p>
            <p className="text-[var(--pixoui-text-secondary)]">
              Anyone with the link can view it.
            </p>
          </div>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="secondary">With arrow</Button>
        </PopoverTrigger>
        <PopoverContent side="bottom" arrow>
          Anchored panel with an arrow.
        </PopoverContent>
      </Popover>
    </div>
  ),
};
