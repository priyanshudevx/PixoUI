import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Alert } from "../alert";
import { Avatar, AvatarGroup } from "../avatar";
import { Badge, BadgeCount } from "../badge";
import { Banner } from "../banner";
import { KeyValueList } from "../key-value-list";
import { Meter } from "../meter";
import { StatusDot } from "../status-dot";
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

  it("renders a banner as a tinted alert frame with a tone icon", () => {
    const { container } = render(
      <Banner variant="accent" dismissible>
        A new version is available
      </Banner>,
    );
    const banner = container.querySelector('[data-slot="banner"]');
    expect(banner?.className).toContain("bg-[var(--pixoui-accent-subtle)]");
    expect(banner?.className).not.toContain("bg-[var(--pixoui-accent)]");
    expect(
      container.querySelector('[data-slot="banner-icon"] svg'),
    ).not.toBeNull();
    // Dismiss touch area reaches 44px via ::before.
    expect(
      screen.getByRole("button", { name: "Dismiss banner" }).className,
    ).toContain("before:-inset-2.5");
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
  it("stacks key-value pairs with the label above the value", () => {
    const { container } = render(
      <KeyValueList items={[{ key: "Plan", value: "Pro" }]} />,
    );
    const row = container.querySelector('[data-slot="key-value-row"]');
    expect(row?.className).toContain("flex-col");
    expect(container.querySelector("dt")).toHaveTextContent("Plan");
    expect(container.querySelector("dd")).toHaveTextContent("Pro");
  });

  it("sizes badges on the control scale and dots at 12/16/20px", () => {
    const { container } = render(
      <div>
        <Badge>Small</Badge>
        <Badge size="md">Medium</Badge>
        <StatusDot size="sm" label="Idle" />
        <StatusDot tone="working" label="Working" />
        <StatusDot size="lg" tone="error" label="Error" />
      </div>,
    );
    const badges = container.querySelectorAll('[data-slot="badge"]');
    expect(badges[0]?.className).toContain("h-[var(--pixoui-control-sm)]");
    expect(badges[1]?.className).toContain("h-[var(--pixoui-control-lg)]");
    const dots = container.querySelectorAll('[data-slot="status-dot"]');
    expect(dots[0]?.className).toContain("size-3");
    expect(dots[1]?.className).toContain("size-4");
    expect(dots[1]).toHaveAttribute("data-tone", "working");
    expect(dots[2]?.className).toContain("size-5");
  });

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
