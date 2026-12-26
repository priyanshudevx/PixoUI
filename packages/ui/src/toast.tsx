"use client";

import { cva } from "class-variance-authority";
import type { ReactNode } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "./lib/cn";

export type ToastVariant =
  "neutral" | "success" | "danger" | "warning" | "info";
export type ToastPosition =
  | "bottom-right"
  | "bottom-left"
  | "top-right"
  | "top-left"
  | "bottom-center"
  | "top-center";

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  variant?: ToastVariant;
  /** Auto-dismiss after this many ms. `0` or `Infinity` keeps it until closed. */
  duration?: number;
  action?: { label: ReactNode; onClick: () => void };
  onDismiss?: () => void;
}

interface ToastRecord extends Required<Pick<ToastOptions, "title">> {
  id: number;
  description?: ReactNode;
  variant: ToastVariant;
  duration: number;
  action?: ToastOptions["action"];
  onDismiss?: () => void;
}

export interface ToastApi {
  toast: (options: ToastOptions) => number;
  dismiss: (id: number) => void;
  success: (
    title: ReactNode,
    options?: Omit<ToastOptions, "title" | "variant">,
  ) => number;
  danger: (
    title: ReactNode,
    options?: Omit<ToastOptions, "title" | "variant">,
  ) => number;
}

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error("useToast must be used inside <ToastProvider>");
  return api;
}

const toastVariants = cva(
  [
    "pointer-events-auto flex w-full max-w-sm items-start gap-2.5 p-3.5",
    "rounded-[var(--pixoui-radius-floating)] bg-[var(--pixoui-surface-raised)]",
    "font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-foreground)]",
    "shadow-[var(--pixoui-shadow-floating)]",
    "motion-safe:animate-[pixoui-toast-in_var(--pixoui-duration-arrive)_var(--pixoui-ease-arrive)]",
  ],
  {
    variants: {
      variant: {
        neutral:
          "shadow-[inset_0_0_0_1px_var(--pixoui-border),var(--pixoui-shadow-floating)]",
        success:
          "shadow-[inset_0_0_0_1px_var(--pixoui-success),var(--pixoui-shadow-floating)]",
        danger:
          "shadow-[inset_0_0_0_1px_var(--pixoui-danger),var(--pixoui-shadow-floating)]",
        warning:
          "shadow-[inset_0_0_0_1px_var(--pixoui-warning),var(--pixoui-shadow-floating)]",
        info: "shadow-[inset_0_0_0_1px_var(--pixoui-info),var(--pixoui-shadow-floating)]",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

const iconTone: Record<ToastVariant, string> = {
  neutral: "text-[var(--pixoui-text-secondary)]",
  success: "text-[var(--pixoui-success)]",
  danger: "text-[var(--pixoui-danger)]",
  warning: "text-[var(--pixoui-warning)]",
  info: "text-[var(--pixoui-info)]",
};

/** Original status glyphs (own drawings, currentColor). */
function ToastGlyph({ variant }: { variant: ToastVariant }) {
  const common = {
    viewBox: "0 0 16 16",
    fill: "none",
    className: cn("mt-0.5 size-4 shrink-0", iconTone[variant]),
  };
  if (variant === "success") {
    return (
      <svg aria-hidden="true" {...common}>
        <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="m5.5 8.2 1.8 1.8 3.4-3.8"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (variant === "danger" || variant === "warning") {
    return (
      <svg aria-hidden="true" {...common}>
        <path
          d="M8 2.2 14.3 13H1.7L8 2.2Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M8 6v3.4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="8" cy="11.2" r="0.9" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" {...common}>
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M8 7.2v3.6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="8" cy="4.8" r="0.9" fill="currentColor" />
    </svg>
  );
}

function CloseGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className="size-3.5"
    >
      <path
        d="m4.5 4.5 7 7m0-7-7 7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

const positionClass: Record<ToastPosition, string> = {
  "bottom-right": "end-4 bottom-4 items-end",
  "bottom-left": "start-4 bottom-4 items-start",
  "top-right": "end-4 top-4 items-end",
  "top-left": "start-4 top-4 items-start",
  "bottom-center": "inset-x-0 bottom-4 items-center",
  "top-center": "inset-x-0 top-4 items-center",
};

export interface ToastProviderProps {
  children: ReactNode;
  position?: ToastPosition;
  /** Default auto-dismiss in ms. Defaults to 5000. */
  duration?: number;
  /** Max toasts kept at once; oldest are dropped. Defaults to 4. */
  limit?: number;
}

export function ToastProvider({
  children,
  position = "bottom-right",
  duration = 5000,
  limit = 4,
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
    setToasts((current) => {
      const record = current.find((toast) => toast.id === id);
      record?.onDismiss?.();
      return current.filter((toast) => toast.id !== id);
    });
  }, []);

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = nextId.current++;
      const record: ToastRecord = {
        id,
        title: options.title,
        description: options.description,
        variant: options.variant ?? "neutral",
        duration: options.duration ?? duration,
        action: options.action,
        onDismiss: options.onDismiss,
      };
      setToasts((current) => [...current, record].slice(-limit));
      if (record.duration > 0 && Number.isFinite(record.duration)) {
        timers.current.set(
          id,
          setTimeout(() => dismiss(id), record.duration),
        );
      }
      return id;
    },
    [dismiss, duration, limit],
  );

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const timer of pending.values()) clearTimeout(timer);
    };
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      toast,
      dismiss,
      success: (title, options) =>
        toast({ ...options, title, variant: "success" }),
      danger: (title, options) =>
        toast({ ...options, title, variant: "danger" }),
    }),
    [toast, dismiss],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {/* Keyframes live with the provider so no global CSS edit is needed. */}
      <style>
        {
          "@keyframes pixoui-toast-in{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){[data-slot=toast]{animation:none}}"
        }
      </style>
      <div
        data-slot="toast-viewport"
        data-position={position}
        aria-live="polite"
        aria-atomic="false"
        className={cn(
          "pointer-events-none fixed z-50 flex flex-col gap-2",
          positionClass[position],
        )}
      >
        {toasts.map((record) => (
          <div
            key={record.id}
            data-slot="toast"
            data-variant={record.variant}
            role={record.variant === "danger" ? "alert" : "status"}
            className={toastVariants({ variant: record.variant })}
          >
            <ToastGlyph variant={record.variant} />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]">
                {record.title}
              </p>
              {record.description ? (
                <p className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]">
                  {record.description}
                </p>
              ) : null}
              {record.action ? (
                <button
                  type="button"
                  data-slot="toast-action"
                  onClick={() => {
                    record.action?.onClick();
                    dismiss(record.id);
                  }}
                  className="mt-1 w-fit cursor-pointer rounded-[var(--pixoui-radius-row)] text-[length:var(--pixoui-text-caption)] font-[var(--pixoui-weight-medium)] text-[var(--pixoui-accent-strong)] hover:underline focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]"
                >
                  {record.action.label}
                </button>
              ) : null}
            </div>
            <button
              type="button"
              data-slot="toast-close"
              aria-label="Dismiss notification"
              onClick={() => dismiss(record.id)}
              className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--pixoui-text-muted)] hover:bg-[var(--pixoui-fill-soft)] hover:text-[var(--pixoui-foreground)] focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]"
            >
              <CloseGlyph />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export { toastVariants };
