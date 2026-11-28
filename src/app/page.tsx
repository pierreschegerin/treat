"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, Gift, Sparkles, Star } from "lucide-react";
import { CycleCheckinSheet } from "@/components/cycle-checkin-sheet";
import { CycleWheelPath } from "@/components/cycle-wheel-path";
import { CoinBalance } from "@/components/coin-ui";
import { SosCrisis } from "@/components/sos-crisis";
import { DEMO_POINT_GRANT, grantDemoPoints } from "@/lib/mascot-store";
import { CYCLE_STORAGE_KEY, getPhase, initialCycleState, type CycleEntry, type CycleState } from "@/lib/cycle";
import { getTreatInsight } from "@/lib/insights-engine";

function readCycleState(stored: string | null): CycleState {
  try {
    if (!stored) return initialCycleState;
    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed !== "object" || parsed === null) return initialCycleState;
    const saved = parsed as Partial<CycleState>;
    return {
      currentDay: typeof saved.currentDay === "number" && saved.currentDay >= 1 && saved.currentDay <= 28 ? saved.currentDay : 14,
      entries: saved.entries && typeof saved.entries === "object" ? saved.entries : initialCycleState.entries,
    };
  } catch { return initialCycleState; }
}

function subscribeToCycle(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("treat-cycle-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("treat-cycle-change", callback);
  };
}

function getCycleSnapshot() {
  try { return window.localStorage.getItem(CYCLE_STORAGE_KEY); } catch { return null; }
}

export default function HomePage() {
  const storedCycle = useSyncExternalStore(subscribeToCycle, getCycleSnapshot, () => null);
  const cycle = useMemo(() => readCycleState(storedCycle), [storedCycle]);
  const [selectedDayOverride, setSelectedDayOverride] = useState<number | null>(null);
  const selectedDay = selectedDayOverride ?? cycle.currentDay;
  const [sheetDay, setSheetDay] = useState<number | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const [earnedCheckinCoins, setEarnedCheckinCoins] = useState(false);
  const [adminStatus, setAdminStatus] = useState("");
  const celebrationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => { if (celebrationTimer.current) clearTimeout(celebrationTimer.current); };
  }, []);

  function updateCycle(next: CycleState) {
    try {
      window.localStorage.setItem(CYCLE_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("treat-cycle-change"));
    } catch { /* The demo remains usable without storage. */ }
  }

  function changeCurrentDay(day: number) {
    updateCycle({ ...cycle, currentDay: day });
    setSelectedDayOverride(null);
    setCelebrating(false);
  }

  function selectDay(day: number) {
    setSelectedDayOverride(day);
    if (day === cycle.currentDay) setSheetDay(day);
  }

  function saveCheckin(day: number, entry: CycleEntry) {
    setEarnedCheckinCoins(!cycle.entries[day]);
    updateCycle({ ...cycle, entries: { ...cycle.entries, [day]: { ...entry, recordedAt: new Date().toISOString() } } });
    setSheetDay(null);
    setSelectedDayOverride(day);
    setCelebrating(true);
    if (celebrationTimer.current) clearTimeout(celebrationTimer.current);
    celebrationTimer.current = setTimeout(() => setCelebrating(false), 2200);
  }

  const closeSheet = useCallback(() => setSheetDay(null), []);
  const currentPhase = getPhase(cycle.currentDay);
  const insight = getTreatInsight(selectedDay, cycle.entries);

  return <div className="cycle-dashboard px-5 pb-6 pt-[calc(env(safe-area-inset-top)+1.1rem)]">
    <header>
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1"><div className="justify-self-start"><CoinBalance/></div><h1 className="min-w-0 truncate text-center text-[clamp(12px,3.5vw,16px)] font-extrabold tracking-[-.055em] text-[#45362f]">Treat</h1><div className="flex items-center gap-1"><SosCrisis/></div></div>
    </header>

    <section className="relative mt-5" aria-labelledby="wheel-heading">
      <h2 id="wheel-heading" className="text-lg leading-tight min-[380px]:text-xl font-extrabold tracking-[-.035em] text-[#45362f]">Le tour de ton cycle</h2>
      <p className="mt-0.5 text-[12px] text-[#6A645F]">28 jours à explorer librement</p>
      <CycleWheelPath currentDay={cycle.currentDay} selectedDay={selectedDay} entries={cycle.entries} celebrating={celebrating} onSelectDay={selectDay} onCheckin={() => setSheetDay(cycle.currentDay)} />
      <div className="mx-2 mt-1 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-[11px] font-semibold text-[#68554d]"><span className="inline-flex items-center gap-1"><Star size={12} className="text-[#A57831]" fill="currentColor" aria-hidden="true"/>Étoile · +30 pièces</span><span className="ml-2 size-2 rounded-full bg-[#E8DDD3]"/>À découvrir <Gift size={12} className="ml-2 text-[#7E6030]"/>Coffre</div>
    </section>

    <section className="mt-4" aria-live="polite">
      <div key={selectedDay} className="treat-card treat-enter h-[145px] min-[360px]:h-[124px] overflow-hidden rounded-3xl p-4">
      <div className="min-w-0"><div className="flex items-center gap-1.5 text-[10px] font-bold text-[#765d52]"><Sparkles size={13} className="shrink-0 text-[#a87a47]"/><span className="truncate">Analyse Treat · Jour {selectedDay} / 28</span></div><h3 className="mt-0.5 truncate text-[15px] font-extrabold leading-tight text-[#514942]">{insight.title}</h3></div>
      <p className="mt-2 line-clamp-2 text-[13px] leading-[1.35] text-[#6B635D]">{insight.text}</p>
      </div>
    </section>

    <nav aria-label="Raccourcis de l’accueil" className="mt-4 grid grid-cols-2 gap-2">
      <Link href="/mouvement" className="treat-card treat-press flex min-h-19 items-center gap-2 p-2 text-[13px] leading-tight font-extrabold text-[#45362f] min-[380px]:p-2.5 min-[380px]:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#94524d]">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#e7f0e2] text-xl" aria-hidden="true">🌿</span>
        <span className="flex-1">Bouger doucement</span><ChevronRight size={15} className="hidden shrink-0 min-[380px]:block" aria-hidden="true"/>
      </Link>
      <Link href="/nutrition" className="treat-card treat-press flex min-h-19 items-center gap-2 p-2 text-[13px] leading-tight font-extrabold text-[#45362f] min-[380px]:p-2.5 min-[380px]:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#94524d]">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#faedcf] text-xl" aria-hidden="true">🥣</span>
        <span className="flex-1">Une idée à savourer</span><ChevronRight size={15} className="hidden shrink-0 min-[380px]:block" aria-hidden="true"/>
      </Link>
    </nav>

    <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-[#6A645F]"><label htmlFor="demo-day">Démo · simuler le jour</label><select id="demo-day" value={cycle.currentDay} onChange={(event) => changeCurrentDay(Number(event.target.value))} className="rounded-lg border border-[#E7DFD6] bg-white px-2 py-1 text-[11px] font-semibold text-[#6C635C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#765A55]">{Array.from({ length: 28 }, (_, index) => <option key={index + 1} value={index + 1}>Jour {index + 1}</option>)}</select></div>
    <div className="mt-4 flex flex-col items-center gap-2">
      <button
        type="button"
        className="treat-card treat-press min-h-11 px-4 text-[#65534B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#765A55]"
        onClick={() => {
          const points = grantDemoPoints();
          setAdminStatus(points === null ? "Impossible d’ajouter les pièces." : `+${DEMO_POINT_GRANT} pièces · Solde : ${points}`);
        }}
      >
        <span className="text-sm font-bold">Admin · +{DEMO_POINT_GRANT} pièces</span>
      </button>
      <p role="status" className="text-xs font-semibold text-[#65534B]">{adminStatus}</p>
    </div>
    {sheetDay !== null && <CycleCheckinSheet key={sheetDay} day={sheetDay} entry={cycle.entries[sheetDay]} onClose={closeSheet} onSave={saveCheckin} />}
    <span className="sr-only" aria-live="polite">{celebrating ? earnedCheckinCoins ? "Check-in enregistré. 15 pièces gagnées." : "Check-in mis à jour." : "Phase actuelle : " + currentPhase.name + "."}</span>
  </div>;
}
