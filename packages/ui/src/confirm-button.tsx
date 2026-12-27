"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  type ButtonProps,
  buttonVariants,
  resolveButtonVariant,
} from "./button";
import { cn } from "./lib/cn";

export type ConfirmButtonMode = "two-step" | "hold";

export interface ConfirmButtonProps
  extends Omit<
    ButtonProps,
    | "onClick"
    | "loading"
    | "loadingLabel"
    | "done"
    | "iconEnd"
    | "reserveWidth"
    | "asChild"
    | "children"
  > {
  children: ReactNode;
  /** Called only after the confirm gesture completes. */
  onConfirm?: () => void;
  /** "two-step": click to arm, click again to confirm. "hold": press and hold. */
  mode?: ConfirmButtonMode;
  /**
   * Label in the armed state (two-step) or while holding (hold).
   * Defaults: "Click again to confirm" / "Keep holding…".
   */
  confirmLabel?: ReactNode;
  /** Hold duration in ms (hold mode). Defaults to 1200. */
  holdDuration?: number;
  /** Armed state auto-resets after this many ms (two-step). Defaults to 3000. */
  resetTimeout?: number;
}

export function ConfirmButton({
  children,
  onConfirm,
  mode = "two-step",
  confirmLabel,
  holdDuration = 1200,
  resetTimeout = 3000,
  variant = "danger",
  size,
  block,
  icon,
  disabled,
  className,
  type = "button",
  onBlur,
  ...props
}: ConfirmButtonProps) {
  const [armed, setArmed] = useState(false);
  const [holding, setHolding] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rafRef = useRef<number | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdingRef = useRef(false);

  const setProgress = (value: number) => {
    buttonRef.current?.style.setProperty(
      "--pixoui-hold-progress",
      String(value),
    );
  };

  const cancelHold = () => {
    holdingRef.current = false;
    setHolding(false);
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setProgress(0);
  };

  const disarm = () => {
    setArmed(false);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = null;
  };

  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    [],
  );

  const startHold = () => {
    if (disabled || holdingRef.current) return;
    holdingRef.current = true;
    setHolding(true);
    const startedAt = performance.now();
    const tick = (now: number) => {
      if (!holdingRef.current) return;
      const progress = Math.min((now - startedAt) / holdDuration, 1);
      setProgress(progress);
      if (progress >= 1) {
        cancelHold();
        onConfirm?.();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const handleClick = () => {
    if (mode === "hold") return; // hold completes via pointer/key hold, not click
    if (!armed) {
      setArmed(true);
      if (resetTimer.current) clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(disarm, resetTimeout);
      return;
    }
    disarm();
    onConfirm?.();
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (mode !== "hold" || event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    startHold();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Escape") {
      disarm();
      cancelHold();
      return;
    }
    if (mode !== "hold") return; // two-step: Enter/Space fire click natively
    if ((event.key === "Enter" || event.key === " ") && !event.repeat) {
      event.preventDefault(); // stop native click activation; hold instead
      startHold();
    }
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (mode !== "hold") return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      cancelHold();
    }
  };

  const active = mode === "hold" ? holding : armed;
  const label = active
    ? (confirmLabel ??
      (mode === "hold" ? "Keep holding…" : "Click again to confirm"))
    : children;

  return (
    <button
      {...props}
      ref={buttonRef}
      type={type}
      disabled={disabled}
      data-slot="confirm-button"
      data-variant={resolveButtonVariant(variant)}
      data-size={size ?? "md"}
      data-block={block || undefined}
      data-lead={icon ? true : undefined}
      data-mode={mode}
      data-state={active ? (mode === "hold" ? "holding" : "armed") : "idle"}
      aria-live="polite"
      className={cn(
        buttonVariants({ variant, size, block }),
        "relative overflow-hidden",
        mode === "hold" && "touch-none [-webkit-touch-callout:none]",
        armed && "[filter:brightness(0.94)]",
        className,
      )}
      style={{ "--pixoui-hold-progress": 0 } as CSSProperties}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerUp={mode === "hold" ? cancelHold : undefined}
      onPointerCancel={mode === "hold" ? cancelHold : undefined}
      onPointerLeave={mode === "hold" ? cancelHold : undefined}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={(event) => {
        if (mode === "two-step") disarm();
        else cancelHold();
        onBlur?.(event);
      }}
    >
      {mode === "hold" && (
        <span
          aria-hidden="true"
          data-slot="confirm-button-progress"
          className="absolute inset-0 origin-left bg-black/20 [transform:scaleX(var(--pixoui-hold-progress,0))]"
        />
      )}
      {icon}
      <span className="pixoui-btn-label relative">{label}</span>
    </button>
  );
}
