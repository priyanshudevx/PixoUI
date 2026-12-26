import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../button";
import { ConfirmButton } from "../confirm-button";
import { CopyButton } from "../copy-button";

describe("Button", () => {
  it("calls onClick when pressed", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Continue</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not call onClick while disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Continue
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Continue" });
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("ignores presses and reports busy while loading", async () => {
    const onClick = vi.fn();
    render(
      <Button loading loadingLabel="Saving" onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: /saving/i });
    expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("CopyButton", () => {
  it("writes to the clipboard and shows the copied state", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    const onCopy = vi.fn();
    render(
      <CopyButton value="hello pixoui" onCopy={onCopy}>
        Copy text
      </CopyButton>,
    );
    await userEvent.click(screen.getByRole("button", { name: /copy text/i }));
    expect(writeText).toHaveBeenCalledWith("hello pixoui");
    expect(onCopy).toHaveBeenCalledWith("hello pixoui");
    expect(await screen.findByRole("button", { name: /copied/i })).toBeTruthy();
  });
});

describe("ConfirmButton", () => {
  it("needs two presses in two-step mode", async () => {
    const onConfirm = vi.fn();
    render(<ConfirmButton onConfirm={onConfirm}>Delete project</ConfirmButton>);
    await userEvent.click(
      screen.getByRole("button", { name: "Delete project" }),
    );
    expect(onConfirm).not.toHaveBeenCalled();
    await userEvent.click(
      screen.getByRole("button", { name: /click again to confirm/i }),
    );
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
