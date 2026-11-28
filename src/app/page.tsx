"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Star } from "lucide-react";
import { CycleCheckinSheet } from "@/components/cycle-checkin-sheet";
import { CycleWheelPath } from "@/components/cycle-wheel-path";
import { MascotAvatar } from "@/components/mascot-avatar";
import { useMascotCelebration } from "@/lib/use-mascot-celebration";
import { CoinBalance, DouceurCoin } from "@/components/coin-ui";
import { SosCrisis } from "@/components/sos-crisis";
import { DEMO_POINT_GRANT, grantDemoPoints } from "@/lib/mascot-store";
import { CYCLE_STORAGE_KEY, getPhase, type CycleEntry, type CycleState } from "@/lib/cycle";
import { TreatWaves } from "@/components/treat-waves";
import { withBasePath } from "@/lib/assets";
import { useCycleState } from "@/lib/use-cycle-state";
import { getTreatInsight } from "@/lib/insights-engine";

export default function HomePage() {
  const cycle = useCycleState();
  const [selectedDayOverride, setSelectedDayOverride] = useState<number | null>(null);
  const selectedDay = selectedDayOverride ?? cycle.currentDay;
  const [sheetDay, setSheetDay] = useState<number | null>(null);
  const { celebration, celebrate, reset } = useMascotCelebration();
  const [checkinStatus, setCheckinStatus] = useState("");
  const [adminStatus, setAdminStatus] = useState("");

  function updateCycle(next: CycleState) {
    try {
      window.localStorage.setItem(CYCLE_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("treat-cycle-change"));
    } catch { /* The demo remains usable without storage. */ }
  }

  function changeCurrentDay(day: number) {
    updateCycle({ ...cycle, currentDay: day });
    setSelectedDayOverride(null);
    setCheckinStatus("");
    reset();
  }

  function selectDay(day: number) {
    setSelectedDayOverride(day);
    if (day === cycle.currentDay) setSheetDay(day);
  }

  function saveCheckin(day: number, entry: CycleEntry) {
    updateCycle({ ...cycle, entries: { ...cycle.entries, [day]: { ...entry, recordedAt: new Date().toISOString() } } });
    setSheetDay(null);
    setSelectedDayOverride(day);
    setCheckinStatus(cycle.entries[day] ? "Check-in mis à jour." : "Check-in enregistré. 15 pièces gagnées.");
    celebrate();
  }

  const closeSheet = useCallback(() => setSheetDay(null), []);
  const currentPhase = getPhase(cycle.currentDay);
  const insight = getTreatInsight(selectedDay, cycle.entries);

  return <div className="cycle-dashboard relative isolate bg-background px-5 pb-6 pt-[calc(env(safe-area-inset-top)+1.1rem)]">
    <TreatWaves corner="top" className="opacity-30" />
    <TreatWaves className="opacity-35" />
    <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
      <CoinBalance />
      <span className="text-center text-base font-extrabold text-[#45362f]">Treat</span>
      <SosCrisis />
    </header>

    <section className="relative mt-5" aria-labelledby="wheel-heading">
      <h1 id="wheel-heading" className="text-xl leading-tight font-extrabold text-[#45362f] min-[390px]:text-2xl">Le tour de ton cycle</h1>
      <p className="mt-1 text-xs text-muted-foreground">28 jours à explorer librement</p>
      <CycleWheelPath currentDay={cycle.currentDay} selectedDay={selectedDay} entries={cycle.entries} celebration={celebration} onSelectDay={selectDay} onCheckin={() => setSheetDay(cycle.currentDay)} />
      <div className="mt-1 flex justify-center">
        <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold" style={{ backgroundColor: currentPhase.pale }}>
          <span className="size-2 rounded-full" style={{ backgroundColor: currentPhase.color }} />
          {currentPhase.name} · Jour {cycle.currentDay}
        </span>
      </div>
      <div className="mx-2 mt-2 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-[11px] font-semibold text-[#68554d]"><span className="inline-flex items-center gap-1"><Star size={12} className="text-[#A57831]" fill="currentColor" aria-hidden="true"/>Étoile · <DouceurCoin size={15} /> +30 pièces</span><span className="ml-2 size-2 rounded-full bg-[#E8DDD3]"/>À découvrir <Image src={withBasePath("/images/icon-gift.png")} width={13} height={13} alt="" className="ml-2"/>Coffre</div>
    </section>

    <section className="mt-4" aria-live="polite">
      <div key={selectedDay} className="treat-card treat-enter flex min-h-[124px] items-center gap-3 rounded-3xl p-3 min-[375px]:p-4">
        <MascotAvatar mood="idea" size={54} plain decorative />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-muted-foreground">Analyse Treat · Jour {selectedDay} / 28</p>
          <h3 className="mt-0.5 text-[15px] leading-tight font-extrabold text-[#514942]">{insight.title}</h3>
          <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{insight.text}</p>
        </div>
      </div>
    </section>

    <nav aria-label="Raccourcis de l’accueil" className="mt-4 grid grid-cols-2 gap-2">
      <Link href="/mouvement" className="treat-card treat-press flex min-h-19 items-center gap-2 p-2 text-[13px] leading-tight font-extrabold text-[#45362f] min-[380px]:p-2.5 min-[380px]:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#94524d]">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#e7f0e2] text-xl" aria-hidden="true">🌿</span>
        <span className="flex-1">Bouger doucement</span><ChevronRight size={15} className="hidden shrink-0 min-[380px]:block" aria-hidden="true"/>
      </Link>
      <Link href="/nutrition" className="treat-card treat-press flex min-h-19 items-center gap-2 p-2 text-[13px] leading-tight font-extrabold text-[#45362f] min-[380px]:p-2.5 min-[380px]:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#94524d]">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#faedcf] text-xl" aria-hidden="true">🥣</span>
        <span className="flex-1">Mon assiette</span><ChevronRight size={15} className="hidden shrink-0 min-[380px]:block" aria-hidden="true"/>
      </Link>
    </nav>

    <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-[#6A645F]"><label htmlFor="demo-day">Démo · simuler le jour</label><select id="demo-day" value={cycle.currentDay} onChange={(event) => changeCurrentDay(Number(event.target.value))} className="rounded-lg border border-[#E7DFD6] bg-card px-2 py-1 text-[11px] font-semibold text-[#6C635C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#765A55]">{Array.from({ length: 28 }, (_, index) => <option key={index + 1} value={index + 1}>Jour {index + 1}</option>)}</select></div>
    <div className="mt-4 flex flex-col items-center gap-2">
      <button
        type="button"
        className="treat-card treat-press min-h-11 px-4 text-[#65534B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#765A55]"
        onClick={() => {
          const points = grantDemoPoints();
          if (points !== null) celebrate();
          setAdminStatus(points === null ? "Impossible d’ajouter les pièces." : `+${DEMO_POINT_GRANT} pièces · Solde : ${points}`);
        }}
      >
        <span className="inline-flex items-center gap-1 text-sm font-bold"><DouceurCoin size={20} />Admin · +{DEMO_POINT_GRANT} pièces</span>
      </button>
      <p role="status" className="text-xs font-semibold text-[#65534B]">{adminStatus}</p>
    </div>
    {sheetDay !== null && <CycleCheckinSheet key={sheetDay} day={sheetDay} entry={cycle.entries[sheetDay]} onClose={closeSheet} onSave={saveCheckin} />}
    <span className="sr-only" aria-live="polite">{checkinStatus}</span>
  </div>;
}
