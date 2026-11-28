"use client";

import { useMemo, useSyncExternalStore } from "react";
import { CYCLE_STORAGE_KEY, initialCycleState, type CycleState } from "@/lib/cycle";

function readCycleState(stored: string | null): CycleState {
  try {
    if (!stored) return initialCycleState;
    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed !== "object" || parsed === null) return initialCycleState;
    const saved = parsed as Partial<CycleState>;
    return {
      currentDay: typeof saved.currentDay === "number" && saved.currentDay >= 1 && saved.currentDay <= 28 ? saved.currentDay : 14,
      entries: saved.entries && typeof saved.entries === "object" ? saved.entries : initialCycleState.entries,
    };
  } catch { return initialCycleState; }
}

function subscribeToCycle(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("treat-cycle-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("treat-cycle-change", callback);
  };
}

function getCycleSnapshot() {
  try { return window.localStorage.getItem(CYCLE_STORAGE_KEY); } catch { return null; }
}

export function useCycleState() {
  const stored = useSyncExternalStore(subscribeToCycle, getCycleSnapshot, () => null);
  return useMemo(() => readCycleState(stored), [stored]);
}
