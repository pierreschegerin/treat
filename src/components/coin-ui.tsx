"use client";

import Image from "next/image";
import { withBasePath } from "@/lib/assets";
import { useState, useSyncExternalStore, type Ref } from "react";
import { MascotAvatar } from "@/components/mascot-avatar";
import { completedActionsSnapshot, readCompletedActions, subscribeToCoins } from "@/lib/coins";
import { useMascotCelebration } from "@/lib/use-mascot-celebration";
import { awardDouceurAction, useMascot } from "@/lib/mascot-store";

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

export function CoinBalance({ ref }: { ref?: Ref<HTMLDivElement> }) {
  const { points } = useMascot();
  return <div ref={ref} data-slot="coin-balance" className="treat-card flex min-h-11 shrink-0 items-center gap-1 px-1.5 py-1 text-[#80531D] max-[360px]:gap-0.5 max-[360px]:px-1" aria-label={`${points} Points de Douceur disponibles`}>
    <DouceurCoin size={32} />
    <span className="pr-1 text-sm font-extrabold tabular-nums max-[360px]:pr-0.5 max-[360px]:text-xs">{points}</span>
  </div>;
}

export function ActionReward({ id, amount, label }: { id: string; amount: number; label: string }) {
  const completed = readCompletedActions(useSyncExternalStore(subscribeToCoins, completedActionsSnapshot, () => null));
  const earned = Boolean(completed[id]);
  const { celebration } = useMascotCelebration(true);
  const [saveFailed, setSaveFailed] = useState(false);
  return (
    <div className="treat-card flex flex-col gap-2 rounded-3xl bg-treat-cream p-3">
      <div className="flex items-center gap-2">
        <MascotAvatar mood={earned ? "love" : "idea"} size={54} celebration={celebration} plain decorative />
        <button type="button" onClick={() => setSaveFailed(!awardDouceurAction(id, amount))} disabled={earned}
          className="treat-choice flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-3xl bg-treat-cream px-2 py-2 text-sm font-bold text-primary enabled:hover:bg-muted disabled:bg-secondary disabled:text-secondary-foreground">
          <DouceurCoin size={24} />
          {earned ? `Module exploré · ${amount} pièces gagnées` : `${label} · +${amount} pièces`}
        </button>
      </div>
      <p role="status" className={saveFailed && !earned ? "text-sm font-semibold text-coral-ink" : "sr-only"}>
        {earned ? `Module exploré. ${amount} pièces gagnées.` : saveFailed ? "La validation n’a pas pu être enregistrée. Réessaie." : ""}
      </p>
    </div>
  );
}
