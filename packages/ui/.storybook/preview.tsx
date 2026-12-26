import type { Decorator, Preview } from "@storybook/react-vite";
import { useEffect } from "react";
import "./preview.css";

const withThemeAndStyle: Decorator = (Story, context) => {
  const theme = (context.globals.theme as string) ?? "light";
  const style = (context.globals.style as string) ?? "lively";
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.style = style;
  }, [theme, style]);
  return (
    <div className="bg-[var(--pixoui-background)] p-6 text-[var(--pixoui-foreground)]">
      <Story />
    </div>
  );
};

const preview: Preview = {
  decorators: [withThemeAndStyle],
  globalTypes: {
    theme: {
      description: "Colour theme",
      defaultValue: "light",
      toolbar: {
        title: "Theme",
        icon: "circlehollow",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
    style: {
      description: "Style personality",
      defaultValue: "lively",
      toolbar: {
        title: "Style",
        icon: "paintbrush",
        items: [
          { value: "lively", title: "Lively" },
          { value: "quiet", title: "Quiet" },
        ],
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    layout: "centered",
    controls: { matchers: { color: /(background|color)$/i } },
  },
};

export default preview;
