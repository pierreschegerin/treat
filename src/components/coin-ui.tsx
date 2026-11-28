"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import { awardAction, completedActionsSnapshot, readCompletedActions, subscribeToCoins } from "@/lib/coins";
import { withBasePath } from "@/lib/assets";
import { useMascot } from "@/lib/mascot-store";

export function CoinBalance() {
  const { points } = useMascot();
  return <div className="treat-card flex min-h-11 shrink-0 items-center gap-1 px-1.5 py-1 text-[#80531D] max-[360px]:gap-0.5 max-[360px]:px-1" aria-label={`${points} Points de Douceur disponibles`}>
    <span className="block size-9 shrink-0 max-[360px]:size-8"><Image src={withBasePath("/images/piece.png")} alt="" width={42} height={42} className="size-full object-contain" /></span>
    <span className="pr-1 text-sm font-extrabold tabular-nums max-[360px]:pr-0.5 max-[360px]:text-xs">{points}</span>
  </div>;
}

export function ActionReward({ id, amount, label }: { id: string; amount: number; label: string }) {
  const completed = readCompletedActions(useSyncExternalStore(subscribeToCoins, completedActionsSnapshot, () => null));
  const earned = Boolean(completed[id]);
  return <button type="button" onClick={() => awardAction(id, amount)} disabled={earned} className="flex min-h-12 w-full items-center justify-center rounded-2xl bg-[#7d8f7a] px-4 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#586e5c] focus-visible:ring-offset-2 disabled:bg-[#E8ECE5] disabled:text-[#5B6957]">
    {earned ? `${label} · ${amount} pièces gagnées` : `${label} · +${amount} pièces`}
  </button>;
}

