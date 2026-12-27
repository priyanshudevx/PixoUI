import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { Button } from "../button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "../drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import { SplitButton } from "../split-button";
import { Tabs, TabsList, TabsPanel } from "../tabs";
import { Tooltip, TooltipProvider } from "../tooltip";

// Radix primitives lean on pointer capture / scroll APIs jsdom lacks.
beforeAll(() => {
  if (!HTMLElement.prototype.hasPointerCapture) {
    HTMLElement.prototype.hasPointerCapture = () => false;
  }
  if (!HTMLElement.prototype.setPointerCapture) {
    HTMLElement.prototype.setPointerCapture = () => {};
  }
  if (!HTMLElement.prototype.releasePointerCapture) {
    HTMLElement.prototype.releasePointerCapture = () => {};
  }
  if (!HTMLElement.prototype.scrollIntoView) {
    HTMLElement.prototype.scrollIntoView = () => {};
  }
  if (typeof globalThis.ResizeObserver === "undefined") {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});

describe("Dialog", () => {
  it("opens from the trigger and closes with Escape", async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger asChild>
          <Button>Delete project</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Delete this project?</DialogTitle>
          <DialogDescription>This cannot be undone.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Delete project" }));
    expect(
      await screen.findByRole("dialog", { name: "Delete this project?" }),
    ).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("closes from the built-in close button", async () => {
    const user = userEvent.setup();
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>Adjust things.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    await user.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("Drawer", () => {
  it("opens from the trigger and closes with its close button", async () => {
    const user = userEvent.setup();
    render(
      <Drawer>
        <DrawerTrigger asChild>
          <Button>Open filters</Button>
        </DrawerTrigger>
        <DrawerContent side="left">
          <DrawerTitle>Filters</DrawerTitle>
          <DrawerDescription>Narrow the list.</DrawerDescription>
        </DrawerContent>
      </Drawer>,
    );
    await user.click(screen.getByRole("button", { name: "Open filters" }));
    const drawer = await screen.findByRole("dialog", { name: "Filters" });
    expect(drawer).toHaveAttribute("data-side", "left");
    await user.click(screen.getByRole("button", { name: "Close drawer" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("Tabs", () => {
  function renderTabs() {
    render(
      <Tabs defaultValue="overview">
        <TabsList
          options={[
            { value: "overview", label: "Overview" },
            { value: "activity", label: "Activity", count: 3 },
            { value: "settings", label: "Settings" },
          ]}
        />
        <TabsPanel value="overview">Overview panel</TabsPanel>
        <TabsPanel value="activity">Activity panel</TabsPanel>
        <TabsPanel value="settings">Settings panel</TabsPanel>
      </Tabs>,
    );
  }

  it("defaults to the pill variant in a 32px container", () => {
    const { container } = render(
      <Tabs defaultValue="overview">
        <TabsList options={[{ value: "overview", label: "Overview" }]} />
        <TabsPanel value="overview">Overview panel</TabsPanel>
      </Tabs>,
    );
    expect(container.querySelector('[data-slot="tabs"]')).toHaveAttribute(
      "data-variant",
      "pill",
    );
    // 28px trigger + 2px list padding each side = 32px container, and
    // ::before extends the trigger touch area to 44px.
    const trigger = screen.getByRole("tab", { name: "Overview" });
    expect(trigger.className).toContain(
      "h-[calc(var(--pixoui-control-md)-4px)]",
    );
    expect(trigger.className).toContain("before:-inset-y-2");
    expect(
      container.querySelector('[data-slot="tabs-list"]')?.className,
    ).toContain("p-0.5");
  });

  it("switches panels on click", async () => {
    const user = userEvent.setup();
    renderTabs();
    expect(screen.getByText("Overview panel")).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: /Activity/ }));
    expect(screen.getByText("Activity panel")).toBeInTheDocument();
    expect(screen.queryByText("Overview panel")).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Activity/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("moves selection with arrow keys", async () => {
    const user = userEvent.setup();
    renderTabs();
    const overview = screen.getByRole("tab", { name: "Overview" });
    overview.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: /Activity/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("Activity panel")).toBeInTheDocument();
    await user.keyboard("{ArrowLeft}");
    expect(overview).toHaveAttribute("aria-selected", "true");
  });
});

describe("DropdownMenu", () => {
  it("opens and fires onSelect for the chosen item", async () => {
    const user = userEvent.setup();
    const onRename = vi.fn();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>Actions</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={onRename}>Rename</DropdownMenuItem>
          <DropdownMenuItem destructive>Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole("button", { name: "Actions" }));
    const item = await screen.findByRole("menuitem", { name: "Rename" });
    await user.click(item);
    expect(onRename).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
});

describe("SplitButton menu wiring", () => {
  it("opens the menu from the chevron and selects an item", async () => {
    const user = userEvent.setup();
    const onMain = vi.fn();
    const onDraft = vi.fn();
    render(
      <SplitButton
        onClick={onMain}
        menuItems={[
          { label: "Save as draft", onSelect: onDraft },
          { label: "Discard", destructive: true },
        ]}
      >
        Save
      </SplitButton>,
    );
    const chevron = screen.getByRole("button", { name: "More actions" });
    expect(chevron).toHaveAttribute("aria-haspopup", "menu");
    expect(chevron).toHaveAttribute("aria-expanded", "false");
    await user.click(chevron);
    expect(chevron).toHaveAttribute("aria-expanded", "true");
    await user.click(
      await screen.findByRole("menuitem", { name: "Save as draft" }),
    );
    expect(onDraft).toHaveBeenCalledTimes(1);
    expect(onMain).not.toHaveBeenCalled();
  });

  it("keeps onMenuClick behaviour when no menu is given", async () => {
    const user = userEvent.setup();
    const onMenuClick = vi.fn();
    render(
      <SplitButton onMenuClick={onMenuClick} menuExpanded>
        Export
      </SplitButton>,
    );
    const chevron = screen.getByRole("button", { name: "More actions" });
    expect(chevron).toHaveAttribute("aria-expanded", "true");
    await user.click(chevron);
    expect(onMenuClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
});

describe("Tooltip", () => {
  it("shows the label with its shortcut on focus", async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <Tooltip label="Save changes" shortcut={["⌘", "S"]} delayDuration={0}>
          <Button>Save</Button>
        </Tooltip>
      </TooltipProvider>,
    );
    await user.tab();
    expect(screen.getByRole("button", { name: "Save" })).toHaveFocus();
    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveTextContent("Save changes");
    expect(tooltip).toHaveTextContent("⌘");
  });

  it("shows on hover", async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <Tooltip label="More info" delayDuration={0}>
          <Button>Info</Button>
        </Tooltip>
      </TooltipProvider>,
    );
    await user.hover(screen.getByRole("button", { name: "Info" }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("More info");
  });
});

describe("Popover", () => {
  it("opens anchored content from the trigger", async () => {
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverTrigger asChild>
          <Button>Share</Button>
        </PopoverTrigger>
        <PopoverContent>Anyone with the link can view.</PopoverContent>
      </Popover>,
    );
    await user.click(screen.getByRole("button", { name: "Share" }));
    expect(
      await screen.findByText("Anyone with the link can view."),
    ).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(
      screen.queryByText("Anyone with the link can view."),
    ).not.toBeInTheDocument();
  });
});
