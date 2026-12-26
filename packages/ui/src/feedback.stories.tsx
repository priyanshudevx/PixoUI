import type { Meta, StoryObj } from "@storybook/react-vite";
import { Alert } from "./alert";
import { Banner } from "./banner";
import { Button } from "./button";
import { ToastProvider, useToast } from "./toast";

const meta = {
  title: "Core/Feedback",
  component: Alert,
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Alerts: Story = {
  render: () => (
    <div className="flex w-96 flex-col gap-3">
      <Alert
        variant="info"
        title="Heads up"
        description="A new version is ready to install."
      />
      <Alert
        variant="success"
        title="Saved"
        description="Your changes are live."
        dismissible
      />
      <Alert
        variant="warning"
        title="Storage almost full"
        description="You have used 92% of your space."
        action={
          <Button size="sm" variant="secondary">
            Manage storage
          </Button>
        }
      />
      <Alert
        variant="danger"
        title="Upload failed"
        description="Check your connection and try again."
      />
      <Alert variant="neutral" title="Maintenance on Sunday" />
    </div>
  ),
};

export const Banners: Story = {
  render: () => (
    <div className="flex w-[32rem] flex-col gap-3">
      <Banner variant="accent" dismissible>
        Winter sale is on — up to 40% off annual plans.
      </Banner>
      <Banner
        variant="warning"
        action={
          <Button size="sm" variant="secondary">
            Verify
          </Button>
        }
      >
        Please verify your email to keep your account active.
      </Banner>
      <Banner variant="neutral" dismissible>
        Scheduled maintenance this Sunday, 2–3 AM.
      </Banner>
    </div>
  ),
};

function ToastDemo() {
  const { toast, success, danger } = useToast();
  return (
    <div className="flex gap-2">
      <Button
        onClick={() =>
          success("Project saved", { description: "All changes synced." })
        }
      >
        Success toast
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast({
            title: "Item moved to trash",
            action: { label: "Undo", onClick: () => success("Restored") },
          })
        }
      >
        Toast with action
      </Button>
      <Button
        variant="destructive"
        onClick={() => danger("Something went wrong")}
      >
        Danger toast
      </Button>
    </div>
  );
}

export const Toasts: Story = {
  render: () => (
    <ToastProvider>
      <ToastDemo />
    </ToastProvider>
  ),
};
