import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AIField } from "../ai-field";
import { ChatComposer } from "../chat-composer";
import { PromptInput } from "../prompt-input";

describe("ChatComposer", () => {
  it("sends a trimmed draft on Enter and clears the box", async () => {
    const onSubmit = vi.fn();
    render(
      <ChatComposer
        quote="Earlier point"
        attachments={[{ id: "1", name: "notes.md" }]}
        onSubmit={onSubmit}
      />,
    );
    const input = screen.getByRole("textbox", { name: "Message" });
    await userEvent.type(input, "  hello there  {Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({
      text: "hello there",
      quote: "Earlier point",
      files: [{ id: "1", name: "notes.md" }],
    });
    expect(input).toHaveValue("");
  });

  it("keeps the draft when onSubmit returns false", async () => {
    const onSubmit = vi.fn(() => false);
    render(<ChatComposer onSubmit={onSubmit} />);
    const input = screen.getByRole("textbox", { name: "Message" });
    await userEvent.type(input, "not yet{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue("not yet");
  });

  it("does not send on Shift+Enter, it adds a line", async () => {
    const onSubmit = vi.fn();
    render(<ChatComposer onSubmit={onSubmit} />);
    const input = screen.getByRole("textbox", { name: "Message" });
    await userEvent.type(input, "first line");
    await userEvent.keyboard("{Shift>}{Enter}{/Shift}");
    await userEvent.type(input, "second line");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(input).toHaveValue("first line\nsecond line");
  });

  it("does not send while an IME composition is active", async () => {
    const onSubmit = vi.fn();
    render(<ChatComposer defaultValue="konnichiwa" onSubmit={onSubmit} />);
    const input = screen.getByRole("textbox", { name: "Message" });
    fireEvent.keyDown(input, { key: "Enter", isComposing: true });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ text: "konnichiwa" }),
    );
  });

  it("disables send while empty or whitespace-only", async () => {
    render(<ChatComposer onSubmit={vi.fn()} />);
    const send = screen.getByRole("button", { name: "Send message" });
    expect(send).toBeDisabled();
    const input = screen.getByRole("textbox", { name: "Message" });
    await userEvent.type(input, "   ");
    expect(send).toBeDisabled();
    await userEvent.type(input, "hi");
    expect(send).toBeEnabled();
  });

  it("shows Stop while working, then Queue once the user types", async () => {
    const onStop = vi.fn();
    const onQueue = vi.fn();
    const onSubmit = vi.fn();
    render(
      <ChatComposer
        status="streaming"
        onStop={onStop}
        onQueue={onQueue}
        onSubmit={onSubmit}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Send message" }),
    ).not.toBeInTheDocument();
    const stop = screen.getByRole("button", { name: "Stop generating" });
    expect(stop).toBeEnabled();
    await userEvent.click(stop);
    expect(onStop).toHaveBeenCalledTimes(1);

    const input = screen.getByRole("textbox", { name: "Message" });
    await userEvent.type(input, "follow-up thought");
    expect(
      screen.queryByRole("button", { name: "Stop generating" }),
    ).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Queue message" }),
    );
    expect(onQueue).toHaveBeenCalledWith(
      expect.objectContaining({ text: "follow-up thought" }),
    );
    expect(onSubmit).not.toHaveBeenCalled();
    expect(input).toHaveValue("");
  });

  it("Escape stops while working; ArrowUp in an empty box edits last", async () => {
    const onStop = vi.fn();
    const onEditLast = vi.fn();
    render(
      <ChatComposer
        status="submitted"
        onStop={onStop}
        onEditLast={onEditLast}
      />,
    );
    const input = screen.getByRole("textbox", { name: "Message" });
    input.focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(onEditLast).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("{Escape}");
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("focuses with Cmd/Ctrl+K", async () => {
    render(<ChatComposer />);
    await userEvent.keyboard("{Meta>}k{/Meta}");
    expect(screen.getByRole("textbox", { name: "Message" })).toHaveFocus();
  });

  it("reports slash and @ triggers at a word boundary", async () => {
    const onCommandTrigger = vi.fn();
    render(<ChatComposer onCommandTrigger={onCommandTrigger} />);
    const input = screen.getByRole("textbox", { name: "Message" });
    await userEvent.type(input, "/");
    expect(onCommandTrigger).toHaveBeenCalledWith("/");
    await userEvent.type(input, "help @");
    expect(onCommandTrigger).toHaveBeenCalledWith("@");
  });

  it("renders the tray only when tray parts are given", () => {
    const { container, rerender } = render(<ChatComposer />);
    expect(
      container.querySelector('[data-slot="chat-composer-tray"]'),
    ).not.toBeInTheDocument();
    rerender(
      <ChatComposer
        folderSlot={<span>~/project</span>}
        branchSlot={<span>main</span>}
        permissionSlot={<span>Ask first</span>}
      />,
    );
    expect(
      container.querySelector('[data-slot="chat-composer-tray"]'),
    ).toBeInTheDocument();
    expect(screen.getByText("~/project")).toBeInTheDocument();
    expect(screen.getByText("main")).toBeInTheDocument();
  });

  it("cycles effort 0-3 and reports dropped files capped at maxFiles", async () => {
    const onEffortChange = vi.fn();
    const onFiles = vi.fn();
    const { container } = render(
      <ChatComposer
        effort={3}
        onEffortChange={onEffortChange}
        onFiles={onFiles}
        maxFiles={2}
      />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: /effort level 3 of 3/i }),
    );
    expect(onEffortChange).toHaveBeenCalledWith(0);

    const box = container.querySelector('[data-slot="chat-composer-box"]');
    const files = ["a.txt", "b.txt", "c.txt"].map(
      (name) => new File(["x"], name, { type: "text/plain" }),
    );
    fireEvent.drop(box as Element, { dataTransfer: { files } });
    expect(onFiles).toHaveBeenCalledTimes(1);
    expect(onFiles.mock.calls[0][0]).toHaveLength(2);
  });

  it("caps at 2000 chars by default and counts near an explicit cap", async () => {
    const { rerender } = render(<ChatComposer />);
    const input = screen.getByRole("textbox", { name: "Message" });
    expect(input).toHaveAttribute("maxlength", "2000");
    expect(screen.queryByText("0/2000")).not.toBeInTheDocument();
    rerender(<ChatComposer maxLength={10} />);
    await userEvent.type(input, "abc");
    expect(screen.getByText("3/10")).toBeInTheDocument();
  });

  it("reports value changes, attach clicks and attachment removal", async () => {
    const onValueChange = vi.fn();
    const onAttach = vi.fn();
    const onRemoveAttachment = vi.fn();
    render(
      <ChatComposer
        attachments={[{ id: "9", name: "draft.md", status: "error" }]}
        onValueChange={onValueChange}
        onAttach={onAttach}
        onRemoveAttachment={onRemoveAttachment}
      />,
    );
    await userEvent.type(
      screen.getByRole("textbox", { name: "Message" }),
      "abc",
    );
    expect(onValueChange).toHaveBeenLastCalledWith("abc");
    await userEvent.click(screen.getByRole("button", { name: "Attach file" }));
    expect(onAttach).toHaveBeenCalledTimes(1);
    await userEvent.click(
      screen.getByRole("button", { name: "Remove draft.md" }),
    );
    expect(onRemoveAttachment).toHaveBeenCalledWith("9");
  });
});

describe("PromptInput", () => {
  it("submits on Enter and clears", async () => {
    const onSubmit = vi.fn();
    render(<PromptInput onSubmit={onSubmit} />);
    const input = screen.getByRole("textbox", { name: "Prompt" });
    await userEvent.type(input, "design a badge{Enter}");
    expect(onSubmit).toHaveBeenCalledWith("design a badge");
    expect(input).toHaveValue("");
  });

  it("submits a clicked suggestion by default", async () => {
    const onSubmit = vi.fn();
    const onSuggestion = vi.fn();
    render(
      <PromptInput
        suggestions={["Summarise this", "Draft a note"]}
        onSubmit={onSubmit}
        onSuggestion={onSuggestion}
      />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Summarise this" }),
    );
    expect(onSuggestion).toHaveBeenCalledWith("Summarise this");
    expect(onSubmit).toHaveBeenCalledWith("Summarise this");
    expect(screen.getByRole("textbox", { name: "Prompt" })).toHaveValue("");
  });

  it("fills instead of submitting when suggestionBehavior is fill", async () => {
    const onSubmit = vi.fn();
    render(
      <PromptInput
        suggestions={["Draft a note"]}
        suggestionBehavior="fill"
        onSubmit={onSubmit}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Draft a note" }));
    expect(onSubmit).not.toHaveBeenCalled();
    const input = screen.getByRole("textbox", { name: "Prompt" });
    expect(input).toHaveValue("Draft a note");
    expect(input).toHaveFocus();
  });
});

describe("AIField", () => {
  it("calls onGenerate with the current value on click and Enter", async () => {
    const onGenerate = vi.fn();
    render(
      <AIField
        aria-label="Headline"
        defaultValue="A calmer empty state"
        onGenerate={onGenerate}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Generate" }));
    expect(onGenerate).toHaveBeenCalledWith("A calmer empty state");
    await userEvent.type(
      screen.getByRole("textbox", { name: "Headline" }),
      "{Enter}",
    );
    expect(onGenerate).toHaveBeenCalledTimes(2);
  });

  it("is aria-busy with a shimmer and inert action while loading", async () => {
    const onGenerate = vi.fn();
    const { container } = render(
      <AIField
        aria-label="Headline"
        defaultValue="Draft"
        loading
        loadingLabel="Writing…"
        onGenerate={onGenerate}
      />,
    );
    const field = container.querySelector('[data-slot="ai-field"]');
    expect(field).toHaveAttribute("aria-busy", "true");
    expect(
      container.querySelector('[data-slot="ai-field-shimmer"]'),
    ).toBeInTheDocument();
    const input = screen.getByRole("textbox", { name: "Headline" });
    expect(input).toHaveAttribute("aria-busy", "true");
    expect(input).toHaveAttribute("readonly");
    await userEvent.click(screen.getByRole("button", { name: /writing/i }));
    expect(onGenerate).not.toHaveBeenCalled();
  });

  it("reports edits through onValueChange", async () => {
    const onValueChange = vi.fn();
    render(<AIField aria-label="Headline" onValueChange={onValueChange} />);
    await userEvent.type(
      screen.getByRole("textbox", { name: "Headline" }),
      "hi",
    );
    expect(onValueChange).toHaveBeenLastCalledWith("hi");
  });
});
