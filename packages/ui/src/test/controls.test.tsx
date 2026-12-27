import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Checkbox, CheckboxRow } from "../checkbox";
import { ChipGroup } from "../chip-group";
import { InlineEdit } from "../inline-edit";
import { RadioGroup } from "../radio-group";
import { SearchField } from "../search-field";
import { SecretField } from "../secret-field";
import { SegmentedControl } from "../segmented-control";
import { SwitchRow } from "../switch";

function ControlledSearch() {
  const [value, setValue] = useState("pixoui");
  return (
    <SearchField
      aria-label="Search"
      value={value}
      onChange={(event) => setValue(event.target.value)}
    />
  );
}

describe("Checkbox", () => {
  it("toggles and reports the new state", async () => {
    const onCheckedChange = vi.fn();
    render(
      <CheckboxRow label="Email updates" onCheckedChange={onCheckedChange} />,
    );
    const box = screen.getByRole("checkbox", { name: "Email updates" });
    expect(box).toHaveAttribute("aria-checked", "false");
    await userEvent.click(box);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(box).toHaveAttribute("aria-checked", "true");
  });

  it("accepts 'mixed' as indeterminate and checks on click", async () => {
    const onCheckedChange = vi.fn();
    render(
      <Checkbox
        aria-label="Select all"
        checked="mixed"
        onCheckedChange={onCheckedChange}
      />,
    );
    const box = screen.getByRole("checkbox", { name: "Select all" });
    expect(box).toHaveAttribute("aria-checked", "mixed");
    await userEvent.click(box);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("does not toggle while disabled", async () => {
    const onCheckedChange = vi.fn();
    render(
      <CheckboxRow label="Locked" disabled onCheckedChange={onCheckedChange} />,
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Locked" }));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });
});

describe("RadioGroup and Switch", () => {
  it("selects a radio option", async () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup
        aria-label="Plan"
        defaultValue="free"
        onValueChange={onValueChange}
        options={[
          { value: "free", label: "Free" },
          { value: "pro", label: "Pro", description: "For everyday work" },
        ]}
      />,
    );
    await userEvent.click(screen.getByRole("radio", { name: /pro/i }));
    expect(onValueChange).toHaveBeenCalledWith("pro");
    expect(screen.getByRole("radio", { name: /pro/i })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("toggles the switch via its label row", async () => {
    const onCheckedChange = vi.fn();
    render(
      <SwitchRow label="Notifications" onCheckedChange={onCheckedChange} />,
    );
    const toggle = screen.getByRole("switch", { name: "Notifications" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    await userEvent.click(screen.getByText("Notifications"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(toggle).toHaveAttribute("aria-checked", "true");
  });
});

describe("SegmentedControl", () => {
  it("moves selection with arrow keys and Home/End", async () => {
    const onValueChange = vi.fn();
    render(
      <SegmentedControl
        aria-label="View"
        defaultValue="list"
        onValueChange={onValueChange}
        options={[
          { value: "list", label: "List" },
          { value: "board", label: "Board" },
          { value: "calendar", label: "Calendar", disabled: true },
          { value: "grid", label: "Grid" },
        ]}
      />,
    );
    const list = screen.getByRole("radio", { name: "List" });
    list.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith("board");
    expect(screen.getByRole("radio", { name: "Board" })).toHaveFocus();
    // Disabled option is skipped.
    await userEvent.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith("grid");
    await userEvent.keyboard("{Home}");
    expect(onValueChange).toHaveBeenLastCalledWith("list");
    await userEvent.keyboard("{End}");
    expect(onValueChange).toHaveBeenLastCalledWith("grid");
    expect(screen.getByRole("radio", { name: "Grid" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });
});

describe("ChipGroup", () => {
  it("toggles multiple values with aria-pressed", async () => {
    const onValueChange = vi.fn();
    render(
      <ChipGroup
        aria-label="Topics"
        defaultValue={["design"]}
        onValueChange={onValueChange}
        options={[
          { value: "design", label: "Design" },
          { value: "code", label: "Code" },
        ]}
      />,
    );
    const code = screen.getByRole("button", { name: "Code" });
    expect(code).toHaveAttribute("aria-pressed", "false");
    // Selected chips use the accent tint, not a solid fill, and the
    // touch area is extended to 44px via ::before.
    const design = screen.getByRole("button", { name: "Design" });
    expect(design.className).toContain("bg-[var(--pixoui-accent-subtle)]");
    expect(design.className).toContain("text-[var(--pixoui-accent-strong)]");
    expect(design.className).not.toContain("bg-[var(--pixoui-accent)]");
    expect(design.className).toContain("before:-inset-y-[7px]");
    await userEvent.click(code);
    expect(onValueChange).toHaveBeenLastCalledWith(["design", "code"]);
    expect(code).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "Design" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["code"]);
  });
});

describe("SearchField and SecretField", () => {
  it("clears with the clear button and with Escape (uncontrolled)", async () => {
    const onClear = vi.fn();
    render(
      <SearchField
        aria-label="Search"
        defaultValue="north"
        onClear={onClear}
      />,
    );
    const input = screen.getByRole("searchbox", { name: "Search" });
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(input).toHaveValue("");
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(
      screen.queryByRole("button", { name: "Clear search" }),
    ).not.toBeInTheDocument();

    await userEvent.type(input, "loop");
    expect(input).toHaveValue("loop");
    await userEvent.keyboard("{Escape}");
    expect(input).toHaveValue("");
    expect(onClear).toHaveBeenCalledTimes(2);
  });

  it("reports clear to a controlled parent", async () => {
    render(<ControlledSearch />);
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByRole("searchbox", { name: "Search" })).toHaveValue("");
  });

  it("toggles secret visibility", async () => {
    render(<SecretField aria-label="Password" defaultValue="hunter2" />);
    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");
    await userEvent.click(
      screen.getByRole("button", { name: "Show password" }),
    );
    expect(input).toHaveAttribute("type", "text");
    await userEvent.click(
      screen.getByRole("button", { name: "Hide password" }),
    );
    expect(input).toHaveAttribute("type", "password");
  });
});

describe("InlineEdit", () => {
  it("commits on Enter", async () => {
    const onCommit = vi.fn();
    render(
      <InlineEdit
        value="Old title"
        onCommit={onCommit}
        editLabel="Edit title"
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Edit title:/ }));
    const input = screen.getByRole("textbox");
    await userEvent.clear(input);
    await userEvent.type(input, "New title{Enter}");
    expect(onCommit).toHaveBeenCalledWith("New title");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("cancels on Escape without committing", async () => {
    const onCommit = vi.fn();
    const onCancel = vi.fn();
    render(
      <InlineEdit
        value="Keep me"
        onCommit={onCommit}
        onCancel={onCancel}
        editLabel="Edit title"
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Edit title:/ }));
    const input = screen.getByRole("textbox");
    await userEvent.type(input, " changed{Escape}");
    expect(onCommit).not.toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Keep me")).toBeInTheDocument();
  });
});
