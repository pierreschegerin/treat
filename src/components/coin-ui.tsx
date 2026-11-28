"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import { awardAction, completedActionsSnapshot, readCompletedActions, subscribeToCoins } from "@/lib/coins";
import { useMascot } from "@/lib/mascot-store";

export function CoinBalance() {
  const { points } = useMascot();
  return <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#E9D6AA] bg-[#FFF5DB] py-1 pl-1 pr-3 text-[#80531D] max-[360px]:gap-0.5 max-[360px]:pr-2" aria-label={`${points} Points de Douceur disponibles`}>
    <span className="relative block size-8 overflow-hidden rounded-full max-[360px]:size-6"><Image src="/images/piece.png" alt="" width={42} height={42} className="absolute left-1/2 top-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 scale-[1.3]" /></span>
    <span className="text-sm font-extrabold tabular-nums max-[360px]:text-xs">{points}</span>
  </div>;
}

export function ActionReward({ id, amount, label }: { id: string; amount: number; label: string }) {
  const completed = readCompletedActions(useSyncExternalStore(subscribeToCoins, completedActionsSnapshot, () => null));
  const earned = Boolean(completed[id]);
  return <button type="button" onClick={() => awardAction(id, amount)} disabled={earned} className="flex min-h-12 w-full items-center justify-center rounded-2xl bg-[#7d8f7a] px-4 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#586e5c] focus-visible:ring-offset-2 disabled:bg-[#E8ECE5] disabled:text-[#5B6957]">
    {earned ? `${label} · ${amount} pièces gagnées` : `${label} · +${amount} pièces`}
  </button>;
}

