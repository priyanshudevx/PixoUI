"use client";

import { Button, type ButtonProps } from "./button";
import { cn } from "./lib/cn";

export interface SignInProvider {
  /** Stable id passed to onProvider, e.g. "google", "apple", "github", "email". */
  id: string;
  /** Button text. Defaults to "Continue with <Id>" ("Continue with email" for email). */
  label?: string;
}

const DEFAULT_PROVIDERS: SignInProvider[] = [
  { id: "google" },
  { id: "apple" },
  { id: "github" },
  { id: "email" },
];

function defaultLabel(provider: SignInProvider): string {
  if (provider.label) return provider.label;
  if (provider.id === "email") return "Continue with email";
  const name = provider.id.charAt(0).toUpperCase() + provider.id.slice(1);
  return `Continue with ${name}`;
}

/**
 * Original generic glyphs only — no brand logos or copied paths.
 * Providers get their initial letter in a ring; email gets an envelope.
 */
function ProviderGlyph({ provider }: { provider: SignInProvider }) {
  if (provider.id === "email") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <rect
          x="3"
          y="5.5"
          width="18"
          height="13"
          rx="2.5"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="m4 7 8 6 8-6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  const initial = provider.id.charAt(0).toUpperCase();
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <text
        x="12"
        y="12"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="10"
        fontWeight="600"
        fill="currentColor"
        fontFamily="var(--pixoui-font-sans)"
      >
        {initial}
      </text>
    </svg>
  );
}

export interface SignInButtonProps
  extends Omit<
    ButtonProps,
    "onClick" | "icon" | "children" | "loading" | "done" | "asChild"
  > {
  provider: SignInProvider;
  onProvider?: (providerId: string) => void;
  loading?: boolean;
}

export function SignInButton({
  provider,
  onProvider,
  loading = false,
  variant = "secondary",
  size = "lg",
  block = true,
  className,
  ...props
}: SignInButtonProps) {
  return (
    <Button
      {...props}
      data-slot="sign-in-button"
      data-provider={provider.id}
      variant={variant}
      size={size}
      block={block}
      loading={loading}
      icon={<ProviderGlyph provider={provider} />}
      onClick={() => onProvider?.(provider.id)}
      className={cn(
        provider.id === "email" &&
          "bg-[var(--pixoui-surface-muted)] hover:bg-[var(--pixoui-control-hover)]",
        className,
      )}
    >
      {defaultLabel(provider)}
    </Button>
  );
}

export interface SignInButtonsProps {
  /** Providers to render, in order. Defaults to google, apple, github, email. */
  providers?: SignInProvider[];
  onProvider?: (providerId: string) => void;
  /** Id of the provider currently signing in; that button shows a spinner. */
  loadingProvider?: string | null;
  size?: ButtonProps["size"];
  disabled?: boolean;
  className?: string;
  buttonClassName?: string;
}

export function SignInButtons({
  providers = DEFAULT_PROVIDERS,
  onProvider,
  loadingProvider = null,
  size = "lg",
  disabled,
  className,
  buttonClassName,
}: SignInButtonsProps) {
  return (
    <div
      data-slot="sign-in-buttons"
      className={cn("flex w-full flex-col gap-2", className)}
    >
      {providers.map((provider) => (
        <SignInButton
          key={provider.id}
          provider={provider}
          onProvider={onProvider}
          loading={loadingProvider === provider.id}
          size={size}
          disabled={disabled}
          className={buttonClassName}
        />
      ))}
    </div>
  );
}
