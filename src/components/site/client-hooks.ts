"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** true only after hydration — use it to render client-only values (theme, time…) without mismatches. */
export function useMounted() {
  return useSyncExternalStore(noop, () => true, () => false);
}

/* ---------- live "people viewing now" count, fed by the visitor beacon ---------- */
let liveCount = 0;
const liveSubs = new Set<() => void>();
export function setLiveCount(n: number) {
  if (n === liveCount) return;
  liveCount = n;
  liveSubs.forEach((f) => f());
}
export function useLiveCount() {
  return useSyncExternalStore(
    (cb) => {
      liveSubs.add(cb);
      return () => liveSubs.delete(cb);
    },
    () => liveCount,
    () => 0,
  );
}

/* ---------- ticking clock in a given time zone ---------- */
let tick = 0;
const clockSubs = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
function subscribeClock(cb: () => void) {
  clockSubs.add(cb);
  if (!timer) {
    timer = setInterval(() => {
      tick = Date.now();
      clockSubs.forEach((f) => f());
    }, 1000);
  }
  return () => {
    clockSubs.delete(cb);
    if (!clockSubs.size && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}
function getTick() {
  if (!tick) tick = Date.now(); // stable until the next interval tick
  return tick;
}

export function useClock(timeZone: string) {
  const now = useSyncExternalStore(subscribeClock, getTick, () => 0);
  if (!now) return null;
  return new Intl.DateTimeFormat("en-IN", { timeZone, hour: "numeric", minute: "2-digit", hour12: true }).format(now);
}

/* ---------- which full-screen panel is open (terminal / TL;DR), shared across components ---------- */
export type Overlay = "terminal" | "tldr" | null;
let overlay: Overlay = null;
const overlaySubs = new Set<() => void>();
export function openOverlay(o: Overlay) {
  overlay = o;
  overlaySubs.forEach((f) => f());
}
export function useOverlay() {
  return useSyncExternalStore(
    (cb) => {
      overlaySubs.add(cb);
      return () => overlaySubs.delete(cb);
    },
    () => overlay,
    () => null,
  );
}
