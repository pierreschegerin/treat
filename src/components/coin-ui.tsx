"use client";

import Image from "next/image";
import { withBasePath } from "@/lib/assets";
import { useSyncExternalStore } from "react";
import { MascotAvatar } from "@/components/mascot-avatar";
import { awardAction, completedActionsSnapshot, readCompletedActions, subscribeToCoins } from "@/lib/coins";
import { useMascotCelebration } from "@/lib/use-mascot-celebration";
import { useMascot } from "@/lib/mascot-store";

export function DouceurCoin({ size }: { size: number }) {
  return <Image src={withBasePath("/images/piece.png")} width={size} height={size} alt="" className="shrink-0 object-contain" />;
}

export function RewardBadge({ amount, earned = false }: { amount: number; earned?: boolean }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border py-1 pl-1 pr-2.5 text-xs font-extrabold ${earned
      ? "border-[#dce7d8] bg-[#eef5eb] text-[#586e5c]"
      : "border-border bg-cream-shade text-[#80531d]"}`}>
      <DouceurCoin size={24} />
      <span aria-hidden="true">+{amount}</span>
      <span className="sr-only">{earned ? `${amount} pièces déjà gagnées` : `+${amount} pièces`}</span>
    </span>
  );
}

export function CoinBalance() {
  const { points } = useMascot();
  return <div className="treat-card flex min-h-11 shrink-0 items-center gap-1 px-1.5 py-1 text-[#80531D] max-[360px]:gap-0.5 max-[360px]:px-1" aria-label={`${points} Points de Douceur disponibles`}>
    <DouceurCoin size={32} />
    <span className="pr-1 text-sm font-extrabold tabular-nums max-[360px]:pr-0.5 max-[360px]:text-xs">{points}</span>
  </div>;
}

export function ActionReward({ id, amount, label }: { id: string; amount: number; label: string }) {
  const completed = readCompletedActions(useSyncExternalStore(subscribeToCoins, completedActionsSnapshot, () => null));
  const earned = Boolean(completed[id]);
  const { celebration } = useMascotCelebration(true);
  return (
    <div className="treat-card flex items-center gap-2 p-2">
      <MascotAvatar mood={earned ? "love" : "idea"} size={50} celebration={celebration} plain decorative />
      <button type="button" onClick={() => awardAction(id, amount)} disabled={earned}
        className="treat-primary min-h-12 flex-1 text-sm">
        <DouceurCoin size={21} />
        {earned ? `${label} · ${amount} pièces gagnées` : `${label} · +${amount} pièces`}
      </button>
    </div>
  );
}
