"use client";

import { useSyncExternalStore } from "react";

const key = "treat-planned-recipes-v1";

function snapshot() {
  try { return localStorage.getItem(key); } catch { return null; }
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(key, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(key, callback);
  };
}

function readRecipes(raw: string | null): string[] {
  try {
    const ids: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
  } catch { return []; }
}

export function usePlannedRecipes() {
  return readRecipes(useSyncExternalStore(subscribe, snapshot, () => null));
}

export function togglePlannedRecipe(id: string) {
  const ids = readRecipes(snapshot());
  const next = ids.includes(id) ? ids.filter((entry) => entry !== id) : [...ids, id];
  try {
    localStorage.setItem(key, JSON.stringify(next));
    window.dispatchEvent(new Event(key));
    return true;
  } catch { return false; }
}
