"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "./lib/cn";

/** Tracks prefers-reduced-motion, including live changes. SSR-safe. */
function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/** Chat status vocabulary shared across the AI components. */
export type StreamingStatus = "submitted" | "streaming" | "ready" | "error";

export interface UseStreamingTextOptions {
  /**
   * Reveal pace in characters per second. Defaults to 120. When the
   * reveal falls far behind the received text it speeds up (up to 4x)
   * so it never lags a fast stream for long. Zero, negative or
   * Infinity reveals instantly.
   */
  charsPerSecond?: number;
  /**
   * Chat status. "streaming" reveals as text grows; "ready" lands the
   * full text immediately; "error" stops the reveal where it is;
   * "submitted" holds. Omit it and the text simply rests and resumes
   * as it grows.
   */
  status?: StreamingStatus;
  /**
   * Animate text that is already complete on mount. Defaults to false:
   * pre-filled text (e.g. a replayed message) lands instantly and only
   * later appends reveal. Set true for a typewriter write-in.
   */
  writeIn?: boolean;
  /**
   * Start revealing on mount (only meaningful with writeIn). Defaults
   * to true; call resume() to start when false.
   */
  autoStart?: boolean;
  /**
   * When true (default), prefers-reduced-motion reveals whole chunks at
   * once instead of character by character, with no caret/edge motion.
   */
  respectReducedMotion?: boolean;
  /**
   * Called each time the reveal catches up with the full text. If more
   * text is appended afterwards, it fires again when that catches up.
   */
  onDone?: () => void;
  /** Called when status becomes "error" before the reveal finished. */
  onStop?: () => void;
}

export interface UseStreamingTextResult {
  /** The portion of the text revealed so far. */
  displayed: string;
  /** True once the reveal has caught up with the full text. */
  done: boolean;
  /** True while actively revealing (started, not paused, not done). */
  streaming: boolean;
  paused: boolean;
  /** True when reduced-motion chunking is in effect. */
  reducedMotion: boolean;
  pause: () => void;
  /** Starts (if autoStart was false) or resumes the reveal. */
  resume: () => void;
  /** Restarts the reveal from the beginning and plays it. */
  reset: () => void;
}

const CHUNK_CHARS = 320;
const CHUNK_INTERVAL_MS = 450;

/**
 * Steady-pace text reveal for model answers. The host passes the full
 * text received so far on each chunk; the reveal chases its length at
 * `charsPerSecond`, speeding up when far behind. If `text` is replaced
 * with something that is not an extension of the previous value, the
 * reveal restarts from zero. All timers are cleaned up on pause,
 * completion and unmount.
 */
export function useStreamingText(
  text: string,
  options: UseStreamingTextOptions = {},
): UseStreamingTextResult {
  const {
    charsPerSecond = 120,
    status,
    writeIn = false,
    autoStart = true,
    respectReducedMotion = true,
    onDone,
    onStop,
  } = options;

  const prefersReduced = usePrefersReducedMotion();
  const reducedMotion = respectReducedMotion && prefersReduced;
  const landed = status === "ready";
  const held = status === "submitted" || status === "error";
  const instant =
    landed || charsPerSecond <= 0 || !Number.isFinite(charsPerSecond);

  const initialCount = writeIn ? 0 : text.length;
  const [count, setCountState] = useState(initialCount);
  const [paused, setPaused] = useState(false);
  const [started, setStarted] = useState(autoStart || !writeIn);
  const countRef = useRef(initialCount);
  const textRef = useRef(text);
  textRef.current = text;
  const doneFiredRef = useRef(false);

  const setCount = useCallback((next: number) => {
    countRef.current = next;
    setCountState(next);
  }, []);

  // Replaced (not appended) text restarts the reveal. Under reduced
  // motion, an append that arrives after we had caught up lands whole.
  const prevTextRef = useRef(text);
  useEffect(() => {
    const prev = prevTextRef.current;
    prevTextRef.current = text;
    if (text === prev) return;
    if (!text.startsWith(prev)) {
      doneFiredRef.current = false;
      setCount(0);
    } else if (reducedMotion && countRef.current >= prev.length) {
      setCount(text.length);
    }
  }, [text, reducedMotion, setCount]);

  const caughtUp = count >= text.length;
  const canReveal = started && !paused && !held && !caughtUp;

  // Character-by-character reveal with catch-up speed.
  useEffect(() => {
    if (instant || reducedMotion || !canReveal) return;
    let last = Date.now();
    let carry = 0;
    const timer = setInterval(() => {
      const now = Date.now();
      const backlog = textRef.current.length - countRef.current;
      const factor = backlog <= 60 ? 1 : Math.min(4, backlog / 60);
      carry += (charsPerSecond * factor * (now - last)) / 1000;
      last = now;
      const step = Math.floor(carry);
      if (step <= 0) return;
      carry -= step;
      setCount(Math.min(textRef.current.length, countRef.current + step));
    }, 40);
    return () => clearInterval(timer);
  }, [instant, reducedMotion, canReveal, charsPerSecond, setCount]);

  // Reduced motion: whole chunks at once, first chunk immediately.
  useEffect(() => {
    if (instant || !reducedMotion || !canReveal) return;
    const advance = () =>
      setCount(
        Math.min(textRef.current.length, countRef.current + CHUNK_CHARS),
      );
    advance();
    const timer = setInterval(advance, CHUNK_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [instant, reducedMotion, canReveal, setCount]);

  const done = instant ? true : started && caughtUp;

  const onDoneRef = useRef(onDone);
  const onStopRef = useRef(onStop);
  useEffect(() => {
    onDoneRef.current = onDone;
    onStopRef.current = onStop;
  }, [onDone, onStop]);
  useEffect(() => {
    if (done && !doneFiredRef.current) {
      doneFiredRef.current = true;
      onDoneRef.current?.();
    }
    if (!done) doneFiredRef.current = false;
  }, [done]);

  const prevStatusRef = useRef(status);
  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = status;
    if (status === "error" && prev !== "error" && !done) {
      onStopRef.current?.();
    }
  }, [status, done]);

  const pause = useCallback(() => setPaused(true), []);
  const resume = useCallback(() => {
    setStarted(true);
    setPaused(false);
  }, []);
  const reset = useCallback(() => {
    doneFiredRef.current = false;
    setCount(0);
    setStarted(true);
    setPaused(false);
  }, [setCount]);

  return {
    displayed: instant ? text : text.slice(0, count),
    done,
    streaming: canReveal && !instant,
    paused,
    reducedMotion,
    pause,
    resume,
    reset,
  };
}

export interface StreamingTextProps extends UseStreamingTextOptions {
  /** Full text received so far. Plain text only; a blank line starts a new paragraph. */
  text: string;
  /**
   * Leading-edge treatment while streaming: "soft" fades the newest
   * characters in (default), "caret" shows a blinking caret, "none"
   * is plain. Finished text always settles into plain selectable text.
   */
  edge?: "soft" | "caret" | "none";
  /** "answer" uses chat-answer text sizing; "none" inherits. Defaults to "answer". */
  type?: "answer" | "none";
  /**
   * Announce the complete text to screen readers once the reveal
   * finishes. Defaults to true. Set false for open-ended streams and
   * provide your own status announcement instead.
   */
  announce?: boolean;
  className?: string;
}

const EDGE_CHARS = 14;

/** Renders one paragraph, fading the newest characters at the edge. */
function Paragraph({
  text,
  softEdge,
  caret,
  caretBlinking,
}: {
  text: string;
  softEdge: boolean;
  caret?: boolean;
  caretBlinking?: boolean;
}) {
  const caretNode = caret ? (
    <span
      data-slot="streaming-text-caret"
      className={cn(
        "ml-0.5 inline-block h-[1em] w-0.5 translate-y-[0.15em] rounded-full bg-[var(--pixoui-accent)]",
        caretBlinking && "animate-pulse",
        "motion-reduce:hidden",
      )}
    />
  ) : null;
  if (!softEdge || text.length === 0) {
    return (
      <p className="whitespace-pre-wrap break-words">
        {text}
        {caretNode}
      </p>
    );
  }
  const tailLength = Math.min(EDGE_CHARS, text.length);
  const head = text.slice(0, text.length - tailLength);
  const tail = text.slice(text.length - tailLength);
  return (
    <p className="whitespace-pre-wrap break-words">
      {head}
      <span data-slot="streaming-text-edge">
        {[...tail].map((char, index) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: edge characters are positional and re-created each tick
            key={index}
            style={{
              opacity:
                tailLength === 1
                  ? 0.35
                  : 0.85 - (0.6 * index) / (tailLength - 1),
            }}
          >
            {char}
          </span>
        ))}
      </span>
      {caretNode}
    </p>
  );
}

/**
 * Streaming model-answer text with a soft leading edge.
 *
 * Screen-reader strategy: the visually revealed text is aria-hidden, so
 * assistive tech is never spammed character by character. A visually
 * hidden aria-live="polite" aria-atomic region stays empty while
 * streaming and receives the complete text exactly once when the reveal
 * finishes (see `announce` for open-ended streams).
 */
export function StreamingText({
  text,
  edge = "soft",
  type = "answer",
  announce = true,
  className,
  ...options
}: StreamingTextProps) {
  const { displayed, done, streaming, reducedMotion } = useStreamingText(
    text,
    options,
  );
  const paragraphs = displayed.split(/\n{2,}/);
  if (paragraphs.length > 1 && paragraphs[paragraphs.length - 1] === "") {
    paragraphs.pop();
  }
  const softEdge = edge === "soft" && streaming && !reducedMotion;
  return (
    <div
      data-slot="streaming-text"
      data-done={done || undefined}
      data-streaming={streaming || undefined}
      className={cn(
        type === "answer" &&
          "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-foreground)]",
        className,
      )}
    >
      <div
        data-slot="streaming-text-displayed"
        aria-hidden="true"
        className="flex flex-col gap-3"
      >
        {displayed === "" && edge !== "caret"
          ? null
          : paragraphs.map((paragraph, index) => (
              <Paragraph
                // biome-ignore lint/suspicious/noArrayIndexKey: paragraphs are positional slices of one growing string
                key={index}
                text={paragraph}
                softEdge={softEdge && index === paragraphs.length - 1}
                caret={
                  edge === "caret" && !done && index === paragraphs.length - 1
                }
                caretBlinking={streaming}
              />
            ))}
      </div>
      <span
        data-slot="streaming-text-live"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {announce && done ? text : ""}
      </span>
    </div>
  );
}
