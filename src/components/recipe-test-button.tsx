"use client";

import { useSyncExternalStore } from "react";
import { awardAction, completedActionsSnapshot, readCompletedActions, subscribeToCoins } from "@/lib/coins";

export function RecipeTestButton({ recipeId }: { recipeId: string }) {
  const completed = readCompletedActions(useSyncExternalStore(subscribeToCoins, completedActionsSnapshot, () => null));
  const actionId = `nutrition-tested:${recipeId}`;
  const earned = Boolean(completed[actionId]);

  return (
    <button
      type="button"
      onClick={() => awardAction(actionId, 10)}
      disabled={earned}
      aria-label={earned ? "Recette testée, 10 points Douceur gagnés" : "J’ai testé cette recette, gagner 10 points Douceur"}
      className="treat-press flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-b-4 border-[#82967b] bg-[#e9f1e6] px-3 text-sm font-extrabold text-[#466044] transition-colors hover:bg-[#e0ebdc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#526d50] disabled:cursor-default disabled:border-[#d4dfd0] disabled:bg-[#f2f5f0] disabled:text-[#60725d]"
    >
      {earned ? "Testée · +10 Douceur" : "J’ai testé · +10 Douceur"}
    </button>
  );
}
