export const WATCHED_VIDEOS_KEY = "treat-watched-videos-v1";
export const VIDEO_REWARD = 10;
export const MODULE_REWARD = 10;
export const CHECKIN_REWARD = 15;
export const COMPLETED_ACTIONS_KEY = "treat-completed-actions-v1";

export function readCompletedActions(stored: string | null): Record<string, number> {
  try {
    const value: unknown = stored ? JSON.parse(stored) : {};
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter((entry) => typeof entry[1] === "number" && Number.isFinite(entry[1]) && entry[1] > 0));
  } catch { return {}; }
}

export function completedActionsSnapshot() {
  try { return window.localStorage.getItem(COMPLETED_ACTIONS_KEY); } catch { return null; }
}

export function awardAction(id: string, amount: number) {
  const completed = readCompletedActions(completedActionsSnapshot());
  if (Object.hasOwn(completed, id)) return false;
  try {
    window.localStorage.setItem(COMPLETED_ACTIONS_KEY, JSON.stringify({ ...completed, [id]: amount }));
    window.dispatchEvent(new Event("treat-coins-change"));
    return true;
  } catch { return false; }
}

export function readWatchedVideos(stored: string | null): string[] {
  try {
    const value: unknown = stored ? JSON.parse(stored) : [];
    return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === "string"))] : [];
  } catch {
    return [];
  }
}

export function watchedVideosSnapshot() {
  try { return window.localStorage.getItem(WATCHED_VIDEOS_KEY); } catch { return null; }
}

export function subscribeToCoins(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("treat-coins-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("treat-coins-change", callback);
  };
}

export function awardVideo(videoId: string) {
  const watched = readWatchedVideos(watchedVideosSnapshot());
  if (watched.includes(videoId)) return;
  try {
    window.localStorage.setItem(WATCHED_VIDEOS_KEY, JSON.stringify([...watched, videoId]));
    window.dispatchEvent(new Event("treat-coins-change"));
  } catch { /* The page remains usable without storage. */ }
}
