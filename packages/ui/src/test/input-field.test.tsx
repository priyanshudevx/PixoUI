import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Field } from "../field";
import { Input } from "../input";

describe("Field and Input", () => {
  it("connects label and description to the input", () => {
    render(
      <Field label="Project name" description="Shown in the switcher.">
        <Input placeholder="Northloop" />
      </Field>,
    );
    const input = screen.getByLabelText("Project name");
    const describedBy = input.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy ?? "")?.textContent).toContain(
      "Shown in the switcher.",
    );
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("marks the input invalid and announces the error", () => {
    render(
      <Field label="Email" error="That address looks incomplete.">
        <Input type="email" defaultValue="priyanshu@" />
      </Field>,
    );
    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert").textContent).toContain(
      "That address looks incomplete.",
    );
    const describedBy = input.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(describedBy)?.textContent).toContain(
      "That address looks incomplete.",
    );
  });

  it("renders prefix and suffix units inside the control", () => {
    render(
      <Field label="Budget">
        <Input prefix="₹" suffix="INR" defaultValue="5000" />
      </Field>,
    );
    expect(screen.getByLabelText("Budget")).toHaveValue("5000");
    expect(screen.getByText("₹")).toBeTruthy();
    expect(screen.getByText("INR")).toBeTruthy();
  });

  it("shows a character count near the limit", () => {
    render(
      <Field label="Slug" count={{ value: 23, max: 24 }}>
        <Input defaultValue="northloop-workspace-01" />
      </Field>,
    );
    expect(screen.getByText(/23 \/ 24/)).toBeTruthy();
  });
});
