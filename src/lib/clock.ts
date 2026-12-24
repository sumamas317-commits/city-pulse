"use client";

import { useSyncExternalStore } from "react";

/* One shared clock, in whole seconds. Null while prerendering. */
let tick: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  tick ??= setInterval(() => listeners.forEach((l) => l()), 1000);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(tick);
      tick = undefined;
    }
  };
}

export function useNow(): number | null {
  return useSyncExternalStore(subscribe, () => Math.floor(Date.now() / 1000) * 1000, () => null);
}
