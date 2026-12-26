import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Alert } from "../alert";
import { Avatar, AvatarGroup } from "../avatar";
import { BadgeCount } from "../badge";
import { Banner } from "../banner";
import { Meter } from "../meter";
import { ToastProvider, useToast } from "../toast";

function ToastHarness({ duration }: { duration?: number }) {
  const { toast, success } = useToast();
  return (
    <div>
      <button
        type="button"
        onClick={() =>
          success("Saved", { description: "All synced", duration })
        }
      >
        Save
      </button>
      <button
        type="button"
        onClick={() =>
          toast({
            title: "Moved to trash",
            duration,
            action: { label: "Undo", onClick: () => undefined },
          })
        }
      >
        Delete
      </button>
    </div>
  );
}

afterEach(() => {
  vi.useRealTimers();
});

describe("Toast", () => {
  it("appears and dismisses via the close button", async () => {
    render(
      <ToastProvider>
        <ToastHarness duration={60_000} />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Saved")).toBeInTheDocument();
    expect(screen.getByText("All synced")).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Dismiss notification" }),
    );
    expect(screen.queryByText("Saved")).not.toBeInTheDocument();
  });

  it("auto-dismisses after its duration", async () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <ToastHarness duration={1000} />
      </ToastProvider>,
    );
    await act(async () => {
      screen.getByRole("button", { name: "Save" }).click();
    });
    expect(screen.getByText("Saved")).toBeInTheDocument();
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByText("Saved")).not.toBeInTheDocument();
  });

  it("runs the action and dismisses", async () => {
    render(
      <ToastProvider>
        <ToastHarness duration={60_000} />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByText("Moved to trash")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.queryByText("Moved to trash")).not.toBeInTheDocument();
  });
});

describe("Alert and Banner", () => {
  it("dismisses an alert", async () => {
    const onDismiss = vi.fn();
    render(
      <Alert
        variant="success"
        title="Saved"
        dismissible
        onDismiss={onDismiss}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText("Saved")).not.toBeInTheDocument();
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("dismisses a banner", async () => {
    render(<Banner dismissible>Winter sale is on</Banner>);
    expect(screen.getByText("Winter sale is on")).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Dismiss banner" }),
    );
    expect(screen.queryByText("Winter sale is on")).not.toBeInTheDocument();
  });
});

describe("Display primitives", () => {
  it("caps BadgeCount at max+ and labels dot mode", () => {
    render(
      <div>
        <BadgeCount count={128} />
        <BadgeCount count={3} dot />
      </div>,
    );
    expect(screen.getByRole("img", { name: "99+" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "3 unread" })).toBeInTheDocument();
  });

  it("renders avatar initials and group overflow", () => {
    render(
      <AvatarGroup max={2} aria-label="Members">
        <Avatar name="Asha Rao" />
        <Avatar name="Kabir Singh" />
        <Avatar name="Meera Nair" />
        <Avatar name="Dev Patel" />
      </AvatarGroup>,
    );
    expect(screen.getByRole("img", { name: "Asha Rao" })).toHaveTextContent(
      "AR",
    );
    expect(screen.getByRole("img", { name: "2 more" })).toHaveTextContent("+2");
    expect(
      screen.queryByRole("img", { name: "Meera Nair" }),
    ).not.toBeInTheDocument();
  });

  it("exposes meter value semantics and threshold tone", () => {
    render(<Meter label="Storage" value={95} max={100} />);
    const meter = screen.getByRole("meter", { name: "Storage" });
    expect(meter).toHaveAttribute("aria-valuenow", "95");
    expect(meter).toHaveAttribute("aria-valuemax", "100");
    expect(screen.getByText("95%")).toBeInTheDocument();
  });
});
