"use client";

import { useSyncExternalStore } from "react";
import type { ModuleId, ProgramModule, ProgramReward } from "@/data/programData";
import { completedActionsSnapshot, MODULE_REWARD, readCompletedActions, subscribeToCoins } from "@/lib/coins";
import { BODY_MAP_MODULE, readBodyMapZones } from "@/lib/body-map";
import { awardDouceurAction } from "@/lib/mascot-store";

export type LessonAnswers = Record<string, string>;
type LessonEntry = { day: string; answers: LessonAnswers };
type ProgramJournal = { entries: Partial<Record<ModuleId, LessonEntry[]>>; days: string[] };

const journalKey = "treat-programme-journal-v1";
const programChange = "treat-programme-change";
const demoCompleted = new Set<ModuleId>(["1.1", "1.2"]);
export const recurringModules = new Set<ModuleId>(["1.3", "2.3", "4.3"]);
const emptyJournal: ProgramJournal = { entries: {}, days: [] };
const serverSnapshot = () => null;

function journalSnapshot() {
  try { return window.localStorage.getItem(journalKey); } catch { return null; }
}

function readJournal(raw: string | null): ProgramJournal {
  try {
    if (!raw) return emptyJournal;
    const journal = JSON.parse(raw) as ProgramJournal;
    if (journal.entries && Array.isArray(journal.days)) return journal;
  } catch { /* Start with an empty journal if stored data is unreadable. */ }
  return emptyJournal;
}

function subscribeToJournal(callback: () => void) {
  window.addEventListener(programChange, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(programChange, callback);
    window.removeEventListener("storage", callback);
  };
}

function localDay(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function subscribeToDay(callback: () => void) {
  const interval = window.setInterval(callback, 60_000);
  window.addEventListener("focus", callback);
  return () => {
    window.clearInterval(interval);
    window.removeEventListener("focus", callback);
  };
}

function currentDaySnapshot() { return localDay(new Date()); }

export function useCurrentProgramDay() {
  return useSyncExternalStore(subscribeToDay, currentDaySnapshot, serverSnapshot);
}

export function useStreak() {
  const today = useCurrentProgramDay();
  const { days } = useProgramJournal();
  if (!today) return 0;

  const studied = new Set(days);
  const date = new Date(`${today}T12:00:00`);
  let count = 0;
  if (!studied.has(today)) date.setDate(date.getDate() - 1);
  while (studied.has(localDay(date))) {
    count++;
    date.setDate(date.getDate() - 1);
  }
  return count;
}

export function useProgramJournal() {
  return readJournal(useSyncExternalStore(subscribeToJournal, journalSnapshot, serverSnapshot));
}

export function useProgramActions() {
  return readCompletedActions(useSyncExternalStore(subscribeToCoins, completedActionsSnapshot, serverSnapshot));
}

export function moduleCompleted(id: ModuleId, actions: Record<string, number>) {
  return demoCompleted.has(id) || Boolean(actions[`module:${id}`]);
}

export function moduleRewardAmount(id: ModuleId) {
  return id === BODY_MAP_MODULE ? 15 : MODULE_REWARD;
}

export function earnedModuleReward(id: ModuleId, actions: Record<string, number>) {
  return actions[`module:${id}`] ?? (id !== BODY_MAP_MODULE && demoCompleted.has(id) ? moduleRewardAmount(id) : 0);
}

export function rewardAvailable(reward: ProgramReward, sequence: ModuleId[], actions: Record<string, number>) {
  const index = sequence.indexOf(reward.after);
  return index !== -1 && sequence.slice(0, index + 1).every((id) => moduleCompleted(id, actions));
}

function withProgramLock<T>(work: () => T): Promise<T> {
  // Serialize the journal and reward updates across programme tabs on supported browsers.
  return navigator.locks ? navigator.locks.request(journalKey, work) : Promise.resolve().then(work);
}

export async function finishModule(id: ProgramModule["id"], answers: LessonAnswers): Promise<number | null> {
  if (id === BODY_MAP_MODULE && readBodyMapZones(answers).length === 0) return null;
  try {
    return await withProgramLock(() => {
      const day = currentDaySnapshot();
      const journal = readJournal(journalSnapshot());
      const previous = journal.entries[id] ?? [];
      const recurring = recurringModules.has(id);
      const hasAnswers = Object.values(answers).some((value) => value.trim());
      const entries = recurring
        ? [...previous.filter((entry) => entry.day !== day), ...(hasAnswers ? [{ day, answers }] : [])]
        : hasAnswers ? [{ day, answers }] : [];
      const next = {
        entries: { ...journal.entries, [id]: entries },
        days: [...new Set([...journal.days, day])],
      };
      window.localStorage.setItem(journalKey, JSON.stringify(next));
      window.dispatchEvent(new Event(programChange));
      const actions = readCompletedActions(completedActionsSnapshot());
      if (earnedModuleReward(id, actions)) return 0;
      const key = `module:${id}`;
      const amount = moduleRewardAmount(id);
      if (awardDouceurAction(key, amount)) return amount;
      return readCompletedActions(completedActionsSnapshot())[key] ? 0 : null;
    });
  } catch { return null; }
}

export async function claimProgramReward(reward: ProgramReward, sequence: ModuleId[]) {
  try {
    return await withProgramLock(() => {
      const actions = readCompletedActions(completedActionsSnapshot());
      const key = `programme:${reward.id}`;
      if (actions[key] || !rewardAvailable(reward, sequence, actions)) return false;
      return awardDouceurAction(key, reward.amount);
    });
  } catch { return false; }
}
