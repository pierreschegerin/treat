"use client";

import { useEffect, useSyncExternalStore } from "react";
import { awardAction, CHECKIN_REWARD, COMPLETED_ACTIONS_KEY, readCompletedActions, readWatchedVideos, VIDEO_REWARD, WATCHED_VIDEOS_KEY } from "@/lib/coins";
import { CYCLE_STORAGE_KEY, initialCycleState } from "@/lib/cycle";

import { shopItems, type CatalogId, type ShopCategory } from "@/lib/shop-catalog";

const legacyAccessories = ["bouillotte", "plaid", "tasse", "couronne_fleurs", "lunettes_repos"] as const;

export type LegacyAccessoryId = (typeof legacyAccessories)[number];
export type AccessoryId = "none" | LegacyAccessoryId | CatalogId<"accessory">;
export type ColorId = CatalogId<"color">;
export type PetId = CatalogId<"pet">;
type DanceId = CatalogId<"dance">;
type ShopItemId = Exclude<CatalogId, "default"> | LegacyAccessoryId;
type MascotState = {
  points: number;
  earnedTotal: number;
  unlockedItems: ShopItemId[];
  equippedAccessories: Exclude<AccessoryId, "none">[];
  equippedColor: ColorId;
  equippedPets: PetId[];
  equippedDance: DanceId | null;
};

export const MASCOT_STORAGE_KEY = "treat-mascot-v1";
export const DEMO_POINT_GRANT = 100;
const CHANGE_EVENT = "treat-mascot-change";
const INITIAL_POINTS = 250;
export const ACCESSORY_LIMIT = 2;
const itemCategories = new Map<string, ShopCategory>(
  shopItems.filter(({ id }) => id !== "default").map(({ id, category }) => [id, category]),
);
for (const id of legacyAccessories) itemCategories.set(id, "accessory");

function earnedTotal() {
  try {
    const storedCycle = window.localStorage.getItem(CYCLE_STORAGE_KEY);
    const parsed = storedCycle ? JSON.parse(storedCycle) : initialCycleState;
    const entries = parsed?.entries && typeof parsed.entries === "object" ? parsed.entries : initialCycleState.entries;
    const checked = Object.keys(entries).length;
    const videos = readWatchedVideos(window.localStorage.getItem(WATCHED_VIDEOS_KEY)).length;
    const actions = Object.values(readCompletedActions(window.localStorage.getItem(COMPLETED_ACTIONS_KEY))).reduce((sum, value) => sum + value, 0);
    return checked * CHECKIN_REWARD + videos * VIDEO_REWARD + actions;
  } catch { return Object.keys(initialCycleState.entries).length * CHECKIN_REWARD; }
}

function currentItemId(id: unknown) {
  if (id === "raton") return "chat";
  if (id === "bouclier") return "matcha";
  if (id === "sauge") return "menthe";
  if (id === "lavande") return "lilas";
  return id === "or_doux" ? "or_metallique" : id;
}

function parseState(raw: string | null, currentEarned: number): MascotState {
  const initial: MascotState = {
    points: INITIAL_POINTS,
    earnedTotal: currentEarned,
    unlockedItems: [],
    equippedAccessories: [],
    equippedColor: "default",
    equippedPets: [],
    equippedDance: null,
  };
  if (!raw) return initial;
  try {
    const saved = JSON.parse(raw) as Partial<MascotState> & { equippedAccessory?: unknown; equippedPet?: unknown };
    const unlockedItems = Array.isArray(saved.unlockedItems)
      ? [...new Set(saved.unlockedItems.map(currentItemId).filter((id): id is ShopItemId => typeof id === "string" && itemCategories.has(id)))]
      : [];
    function isEquipped(id: unknown, category: ShopCategory): id is ShopItemId {
      return typeof id === "string" && itemCategories.get(id) === category && unlockedItems.includes(id as ShopItemId);
    }

    const accessories = Array.isArray(saved.equippedAccessories) ? saved.equippedAccessories : [saved.equippedAccessory];
    const color = currentItemId(saved.equippedColor);
    const pets = Array.isArray(saved.equippedPets) ? saved.equippedPets : [saved.equippedPet];
    return {
      points: typeof saved.points === "number" && Number.isFinite(saved.points) ? Math.max(0, saved.points) : INITIAL_POINTS,
      earnedTotal: typeof saved.earnedTotal === "number" && Number.isFinite(saved.earnedTotal) ? saved.earnedTotal : currentEarned,
      unlockedItems,
      equippedAccessories: [...new Set(accessories.map(currentItemId).filter((id) => isEquipped(id, "accessory")))].slice(0, ACCESSORY_LIMIT) as MascotState["equippedAccessories"],
      equippedColor: isEquipped(color, "color") ? color as ColorId : "default",
      equippedPets: [...new Set(pets.map(currentItemId).filter((id) => isEquipped(id, "pet")))] as PetId[],
      equippedDance: isEquipped(saved.equippedDance, "dance") ? saved.equippedDance! : null,
    };
  } catch { return initial; }
}

function withGains(state: MascotState, total: number): MascotState {
  return {
    ...state,
    points: state.points + Math.max(0, total - state.earnedTotal),
    earnedTotal: Math.max(total, state.earnedTotal),
  };
}

const serverSnapshot = JSON.stringify(parseState(null, 0));
function snapshot() {
  try {
    const total = earnedTotal();
    return JSON.stringify(withGains(parseState(window.localStorage.getItem(MASCOT_STORAGE_KEY), total), total));
  } catch { return serverSnapshot; }
}

function subscribe(callback: () => void) {
  for (const event of ["storage", "treat-coins-change", "treat-cycle-change", CHANGE_EVENT]) window.addEventListener(event, callback);
  return () => { for (const event of ["storage", "treat-coins-change", "treat-cycle-change", CHANGE_EVENT]) window.removeEventListener(event, callback); };
}
function persist(state: MascotState) {
  try {
    window.localStorage.setItem(MASCOT_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return true;
  } catch { return false; }
}
function syncState() {
  const raw = window.localStorage.getItem(MASCOT_STORAGE_KEY);
  const total = earnedTotal();
  const current = withGains(parseState(raw, total), total);
  if (raw !== JSON.stringify(current)) persist(current);
  return current;
}

export function grantDemoPoints() {
  try {
    const current = syncState();
    const points = current.points + DEMO_POINT_GRANT;
    return persist({ ...current, points }) ? points : null;
  } catch {
    return null;
  }
}

export function addDouceurPoints(amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) return null;
  try {
    const current = syncState();
    const points = current.points + Math.floor(amount);
    return persist({ ...current, points }) ? points : null;
  } catch {
    return null;
  }
}

export function awardDouceurAction(id: string, amount: number) {
  try {
    // Initialize the wallet before recording a reward from a page without a balance.
    syncState();
    if (!awardAction(id, amount)) return false;
    syncState();
    return true;
  } catch {
    return false;
  }
}

type ItemResult = "equipped" | "removed" | "purchased" | "full" | "error";

function applyItem(id: CatalogId | LegacyAccessoryId, purchase: boolean): ItemResult {
  const item = shopItems.find((entry) => entry.id === id);
  const category = item?.category ?? itemCategories.get(id);
  if (!category) return "error";

  try {
    const latest = syncState();
    const owned = id === "default" || latest.unlockedItems.includes(id);
    if (purchase && (!item || owned || latest.points < item.price)) return "error";
    if (!purchase && !owned) return "error";

    const next = { ...latest };
    if (purchase && item && id !== "default") {
      next.points -= item.price;
      next.unlockedItems = [...latest.unlockedItems, id];
    }

    let result: ItemResult = "equipped";
    switch (category) {
      case "accessory": {
        const accessory = id as MascotState["equippedAccessories"][number];
        if (latest.equippedAccessories.includes(accessory)) {
          next.equippedAccessories = latest.equippedAccessories.filter((entry) => entry !== accessory);
          result = "removed";
        } else if (latest.equippedAccessories.length >= ACCESSORY_LIMIT) {
          if (!purchase) return "full";
          result = "purchased";
        } else {
          next.equippedAccessories = [...latest.equippedAccessories, accessory];
        }
        break;
      }
      case "pet": {
        const pet = id as PetId;
        if (latest.equippedPets.includes(pet)) {
          next.equippedPets = latest.equippedPets.filter((entry) => entry !== pet);
          result = "removed";
        } else {
          next.equippedPets = [...latest.equippedPets, pet];
        }
        break;
      }
      case "color":
        next.equippedColor = id as ColorId;
        break;
      case "dance":
        if (purchase) result = "purchased";
        else next.equippedDance = id as DanceId;
        break;
    }
    return persist(next) ? result : "error";
  } catch { return "error"; }
}

export function useMascot() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => serverSnapshot);
  useEffect(() => { try { syncState(); } catch { /* Storage may be unavailable. */ } }, [raw]);
  const state = JSON.parse(raw) as MascotState;
  return { ...state, applyItem };
}

export function isItemEquipped(state: MascotState, id: CatalogId, category: ShopCategory) {
  switch (category) {
    case "accessory": return state.equippedAccessories.includes(id as MascotState["equippedAccessories"][number]);
    case "pet": return state.equippedPets.includes(id as PetId);
    case "color": return state.equippedColor === id;
    case "dance": return state.equippedDance === id;
  }
}
