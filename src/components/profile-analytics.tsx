"use client";

import { useEffect, useMemo, useState, useSyncExternalStore, type PointerEvent } from "react";
import { Activity, HeartPulse, Sparkles } from "lucide-react";
import { CYCLE_STORAGE_KEY, type CycleEntry } from "@/lib/cycle";

type Period = 7 | 30 | 90;
type SymptomKind = "pelvic" | "fatigue" | "digestive" | "back";
type AnalyticsDay = {
  date: Date;
  cycleDay: number;
  pain: number;
  energy: number;
  action: string | null;
  symptoms: string[];
  primarySymptom: SymptomKind;
  isLocal: boolean;
  dateIsEstimated: boolean;
};

const periodOptions: { days: Period; label: string }[] = [
  { days: 7, label: "7 jours" },
  { days: 30, label: "30 jours" },
  { days: 90, label: "3 mois" },
];

const symptomMeta: { id: SymptomKind; label: string; color: string; percentage: number; demoIntensity: number }[] = [
  { id: "pelvic", label: "Crampes pelviennes", color: "#c97867", percentage: 38, demoIntensity: 6.8 },
  { id: "fatigue", label: "Fatigue chronique", color: "#82977b", percentage: 27, demoIntensity: 5.9 },
  { id: "digestive", label: "Troubles digestifs / Endo-belly", color: "#c69a55", percentage: 20, demoIntensity: 5.4 },
  { id: "back", label: "Lombalgies / Dos", color: "#9983a4", percentage: 15, demoIntensity: 5.1 },
];

const reliefRoutines = [
  { label: "Bouillotte", amount: 2.8, color: "#c97867", emoji: "🧸" },
  { label: "Alimentation anti-inflammatoire", amount: 2.1, color: "#82977b", emoji: "🥣" },
  { label: "Respiration SOS", amount: 1.9, color: "#c69a55", emoji: "🌬️" },
  { label: "Étirements doux", amount: 1.5, color: "#9983a4", emoji: "🌿" },
];

function subscribeToCycle(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("treat-cycle-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("treat-cycle-change", callback);
  };
}

function getCycleSnapshot() {
  try {
    return window.localStorage.getItem(CYCLE_STORAGE_KEY);
  } catch {
    return null;
  }
}

function safeCycle(raw: string | null) {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== "object") return { currentDay: 14, entries: {} as Record<string, CycleEntry> };
    const saved = parsed as { currentDay?: unknown; entries?: unknown };
    const currentDay = typeof saved.currentDay === "number" && saved.currentDay >= 1 && saved.currentDay <= 28
      ? Math.floor(saved.currentDay)
      : 14;
    const entries = saved.entries && typeof saved.entries === "object" && !Array.isArray(saved.entries)
      ? saved.entries as Record<string, CycleEntry>
      : {};
    return { currentDay, entries };
  } catch {
    return { currentDay: 14, entries: {} as Record<string, CycleEntry> };
  }
}

function clampScore(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(10, value)) : fallback;
}

function categoryForIndex(index: number): SymptomKind {
  const position = index % 30;
  if (position < 12) return "pelvic";
  if (position < 20) return "fatigue";
  if (position < 26) return "digestive";
  return "back";
}

function buildAnalytics(raw: string | null, now: Date): AnalyticsDay[] {
  const cycle = safeCycle(raw);
  const days = Array.from({ length: 90 }, (_, index): AnalyticsDay => {
    const cycleDay = ((cycle.currentDay - 1 - ((89 - index) % 28) + 28) % 28) + 1;
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (89 - index), 12);
    const symptom = categoryForIndex(index);
    const painBase = cycleDay <= 3 ? 7 : cycleDay <= 5 ? 5 : cycleDay >= 22 ? 5 : cycleDay >= 14 && cycleDay <= 16 ? 3 : 2;
    const energyBase = cycleDay <= 3 ? 3 : cycleDay <= 5 ? 4 : cycleDay <= 13 ? 6 : cycleDay <= 16 ? 8 : cycleDay >= 22 ? 4 : 6;
    const variation = (index * 13) % 5 - 2;
    const pain = clampScore(painBase + variation, painBase);
    const energy = clampScore(energyBase + ((index * 7) % 5 - 2), energyBase);
    const action = pain >= 6 && index % 3 !== 0
      ? index % 2 === 0 ? "Bouillotte posée" : "Étirement 5 min"
      : index % 5 === 0 ? "Respiration lente" : null;
    return { date, cycleDay, pain, energy, action, symptoms: [], primarySymptom: symptom, isLocal: false, dateIsEstimated: false };
  });

  for (const [rawDay, entry] of Object.entries(cycle.entries)) {
    const cycleDay = Number(rawDay);
    if (!Number.isInteger(cycleDay) || cycleDay < 1 || cycleDay > 28 || !entry || typeof entry !== "object") continue;
    const symptoms = Array.isArray(entry.symptoms) ? entry.symptoms.filter((value): value is string => typeof value === "string") : [];
    const action = typeof entry.action === "string" ? entry.action : null;
    const energy = clampScore(entry.energy, Number.NaN);
    const pain = clampScore(entry.pain, 0);
    const hasRecordedContent = pain > 0 || symptoms.length > 0 || Boolean(action) || Number.isFinite(energy);
    if (!hasRecordedContent) continue;
    const timestamp = typeof entry.recordedAt === "string" ? Date.parse(entry.recordedAt) : Number.NaN;
    let index = -1;
    if (Number.isFinite(timestamp)) {
      const recordedDate = new Date(timestamp);
      const year = recordedDate.getFullYear();
      const month = recordedDate.getMonth();
      const date = recordedDate.getDate();
      index = days.findIndex((day) => day.date.getFullYear() === year && day.date.getMonth() === month && day.date.getDate() === date);
      if (index < 0) continue;
    } else {
      index = days.findLastIndex((day) => day.cycleDay === cycleDay);
    }
    if (index < 0) continue;
    const fromSymptoms = symptomKindFromStrings(symptoms)[0];
    days[index] = {
      ...days[index],
      pain,
      energy: Number.isFinite(energy) ? energy : days[index].energy,
      action,
      symptoms,
      primarySymptom: fromSymptoms ?? days[index].primarySymptom,
      isLocal: true,
      dateIsEstimated: !Number.isFinite(timestamp),
    };
  }
  return days;
}

function symptomKindFromStrings(symptoms: string[]): SymptomKind[] {
  const joined = symptoms.join(" ").toLowerCase();
  const found: SymptomKind[] = [];
  if (/cramp|pelvien/.test(joined)) found.push("pelvic");
  if (/fatigue|brouillard/.test(joined)) found.push("fatigue");
  if (/ballonn|digest/.test(joined)) found.push("digestive");
  if (/dos|lombalg/.test(joined)) found.push("back");
  return found;
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short" }).format(date);
}

function formatNumber(value: number) {
  return value.toFixed(1).replace(".", ",");
}

function plotPoints(values: number[], width: number, height: number, top: number, left: number) {
  const safeCount = Math.max(1, values.length - 1);
  return values.map((value, index) => ({
    x: left + (index / safeCount) * width,
    y: top + height - (value / 10) * height,
  }));
}

function smoothPath(points: { x: number; y: number }[]) {
  if (!points.length) return "";
  return points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;
    const previous = points[index - 1];
    const before = points[index - 2] ?? previous;
    const after = points[index + 1] ?? point;
    const firstControl = { x: previous.x + (point.x - before.x) / 6, y: previous.y + (point.y - before.y) / 6 };
    const secondControl = { x: point.x - (after.x - previous.x) / 6, y: point.y - (after.y - previous.y) / 6 };
    return `${path} C ${firstControl.x} ${firstControl.y}, ${secondControl.x} ${secondControl.y}, ${point.x} ${point.y}`;
  }, "");
}

function areaPath(points: { x: number; y: number }[], bottom: number) {
  if (!points.length) return "";
  return `${smoothPath(points)} L ${points[points.length - 1].x} ${bottom} L ${points[0].x} ${bottom} Z`;
}

function symptomBreakdown(days: AnalyticsDay[]) {
  const recordedDays = days.filter((day) => day.isLocal);
  if (recordedDays.length < 4) {
    return symptomMeta.map((item) => ({ ...item, intensity: item.demoIntensity }));
  }

  const counts = new Map<SymptomKind, number>(symptomMeta.map(({ id }) => [id, 0]));
  const painTotals = new Map<SymptomKind, number>(symptomMeta.map(({ id }) => [id, 0]));
  const painCounts = new Map<SymptomKind, number>(symptomMeta.map(({ id }) => [id, 0]));
  for (const day of recordedDays) {
    for (const kind of symptomKindFromStrings(day.symptoms)) {
      counts.set(kind, (counts.get(kind) ?? 0) + 1);
      painTotals.set(kind, (painTotals.get(kind) ?? 0) + day.pain);
      painCounts.set(kind, (painCounts.get(kind) ?? 0) + 1);
    }
  }
  const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
  if (!total) return symptomMeta.map((item) => ({ ...item, intensity: item.demoIntensity }));
  return symptomMeta.map((item) => {
    const count = counts.get(item.id) ?? 0;
    const painCount = painCounts.get(item.id) ?? 0;
    return {
      ...item,
      percentage: Math.round((count / total) * 100),
      intensity: painCount ? (painTotals.get(item.id) ?? 0) / painCount : item.demoIntensity,
    };
  });
}

function PeriodSelector({ period, onChange }: { period: Period; onChange: (period: Period) => void }) {
  return (
    <div className="grid grid-cols-3 gap-1 rounded-2xl border-2 border-b-4 border-[#e7dbce] bg-button-surface p-1.5" role="group" aria-label="Période des analyses">
      {periodOptions.map(({ days, label }) => (
        <button
          key={days}
          type="button"
          aria-pressed={period === days}
          onClick={() => onChange(days)}
          className={`treat-press min-h-10 rounded-xl border-2 border-b-4 px-1 text-xs font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#89574c] ${period === days ? "border-[#d7ad9d] bg-button-surface text-[#7e4e43]" : "border-transparent text-[#6c625b] hover:bg-card/60"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function SeriesKey({ color, label }: { color: string; label: string }) {
  return <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#655950]"><span className="size-2.5 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />{label}</span>;
}

function TrendChart({ days, period }: { days: AnalyticsDay[]; period: Period }) {
  const plotLeft = 30;
  const plotTop = 15;
  const plotWidth = 276;
  const plotHeight = 118;
  const plotBottom = plotTop + plotHeight;
  const painPoints = plotPoints(days.map(({ pain }) => pain), plotWidth, plotHeight, plotTop, plotLeft);
  const energyPoints = plotPoints(days.map(({ energy }) => energy), plotWidth, plotHeight, plotTop, plotLeft);
  const [selectedIndex, setSelectedIndex] = useState(days.length - 1);
  const selectedDay = days[Math.min(selectedIndex, days.length - 1)];
  const step = days.length > 1 ? plotWidth / (days.length - 1) : plotWidth;

  function selectFromPointer(event: PointerEvent<SVGSVGElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const viewBoxX = ((event.clientX - bounds.left) / bounds.width) * 320;
    const ratio = Math.max(0, Math.min(1, (viewBoxX - plotLeft) / plotWidth));
    setSelectedIndex(Math.round(ratio * (days.length - 1)));
  }

  function selectIndex(index: number) {
    setSelectedIndex(Math.max(0, Math.min(days.length - 1, index)));
  }

  const selectedPain = painPoints[selectedIndex] ?? painPoints[painPoints.length - 1];
  const selectedEnergy = energyPoints[selectedIndex] ?? energyPoints[energyPoints.length - 1];
  const xLabels = days.length > 1 ? [days[0], days[Math.floor((days.length - 1) / 2)], days[days.length - 1]] : [days[0]];

  return (
    <article className="treat-card min-w-0 p-3.5" aria-labelledby="trend-title">
      <div className="flex items-start gap-2">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#f5e7e1] text-[#925b4e]"><Activity size={18} aria-hidden="true" /></span>
        <div className="min-w-0">
          <h3 id="trend-title" className="text-base font-extrabold leading-tight text-[#45362f]">Douleur & énergie</h3>
          <p className="mt-0.5 text-xs text-[#71665e]">Une vue sur {period === 90 ? "3 mois" : `${period} jours`}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5" aria-label="Légende du graphique">
        <SeriesKey color="#c97867" label="Douleur /10" />
        <SeriesKey color="#82977b" label="Énergie /10" />
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#655950]"><span className="size-2.5 rounded-sm bg-[#f4d8cc]" aria-hidden="true" />Règles</span>
      </div>

      <svg
        viewBox="0 0 320 165"
        className="mt-1 block w-full touch-pan-y overflow-visible"
        role="img"
        aria-label={`Graphique de l’évolution de la douleur et de l’énergie sur ${period === 90 ? "3 mois" : `${period} jours`}. Touchez le graphique pour explorer les jours.`}
        onPointerDown={selectFromPointer}
      >
        <defs>
          <linearGradient id="pain-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#c97867" stopOpacity=".28" /><stop offset="100%" stopColor="#c97867" stopOpacity=".015" /></linearGradient>
          <linearGradient id="energy-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#82977b" stopOpacity=".22" /><stop offset="100%" stopColor="#82977b" stopOpacity=".015" /></linearGradient>
        </defs>
        {days.map((day, index) => day.cycleDay <= 5 ? (
          <rect key={`period-${day.date.toISOString()}`} x={Math.max(plotLeft, painPoints[index].x - step / 2)} y={plotTop} width={Math.min(step, plotLeft + plotWidth - Math.max(plotLeft, painPoints[index].x - step / 2))} height={plotHeight} rx="3" fill="#f4d8cc" opacity=".44" />
        ) : null)}
        {[0, 5, 10].map((score) => {
          const y = plotTop + plotHeight - (score / 10) * plotHeight;
          return <g key={score}><line x1={plotLeft} x2={plotLeft + plotWidth} y1={y} y2={y} stroke="#e9e0d7" strokeDasharray={score === 0 ? undefined : "3 4"} /><text x="21" y={y + 3.5} textAnchor="end" fontSize="9" fill="#7c7067">{score}</text></g>;
        })}
        <path d={areaPath(energyPoints, plotBottom)} fill="url(#energy-fill)" />
        <path d={areaPath(painPoints, plotBottom)} fill="url(#pain-fill)" />
        <path d={smoothPath(energyPoints)} fill="none" stroke="#82977b" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d={smoothPath(painPoints)} fill="none" stroke="#c97867" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <line x1={selectedPain.x} x2={selectedPain.x} y1={plotTop} y2={plotBottom} stroke="#69584e" strokeDasharray="3 4" opacity=".58" />
        <circle cx={selectedPain.x} cy={selectedPain.y} r="5" fill="#c97867" stroke="white" strokeWidth="2.5" />
        <circle cx={selectedEnergy.x} cy={selectedEnergy.y} r="5" fill="#82977b" stroke="white" strokeWidth="2.5" />
        {xLabels.map((day, index) => {
          const position = index === 0 ? plotLeft : index === 1 && xLabels.length === 3 ? plotLeft + plotWidth / 2 : plotLeft + plotWidth;
          return <text key={day.date.toISOString()} x={position} y="157" textAnchor={index === 0 ? "start" : index === xLabels.length - 1 ? "end" : "middle"} fontSize="9" fill="#776b63">{new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(day.date)}</text>;
        })}
      </svg>

      <label htmlFor="trend-day" className="mt-1 block text-xs font-bold text-[#675a52]">Explorer les jours</label>
      <input
        id="trend-day"
        type="range"
        min="0"
        max={days.length - 1}
        value={Math.min(selectedIndex, days.length - 1)}
        onChange={(event) => selectIndex(Number(event.target.value))}
        aria-valuetext={formatDate(selectedDay.date)}
        className="mt-1 h-7 w-full accent-[#89574c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#89574c]"
      />

      <div aria-live="polite" className="rounded-2xl border border-[#eadfd5] bg-card p-3">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <p className="text-sm font-extrabold capitalize text-[#4f423a]">{formatDate(selectedDay.date)}</p>
          <span className={`rounded-full px-2 py-1 text-[11px] font-bold ${selectedDay.isLocal ? "bg-[#e8f0e5] text-[#4e684c]" : "bg-[#f4ece4] text-[#75675e]"}`}>
            {selectedDay.isLocal ? selectedDay.dateIsEstimated ? "Jour de cycle · date estimée" : "Ton check-in" : "Exemple de démo"}
          </span>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <p className="rounded-xl bg-[#f6e8e2] px-2.5 py-2 text-xs font-bold text-[#8a5147]">Douleur <span className="float-right tabular-nums">{selectedDay.pain}/10</span></p>
          <p className="rounded-xl bg-[#eaf1e7] px-2.5 py-2 text-xs font-bold text-[#536b50]">Énergie <span className="float-right tabular-nums">{selectedDay.energy}/10</span></p>
        </div>
        <p className="mt-2 text-xs leading-snug text-[#6c6058]">Petit geste : <span className="font-bold">{selectedDay.action ?? "aucun geste renseigné"}</span></p>
      </div>
    </article>
  );
}

function SymptomDonut({ days }: { days: AnalyticsDay[] }) {
  const symptoms = symptomBreakdown(days);
  const radius = 48;
  const circumference = Math.PI * radius * 2;
  let offset = 0;

  return (
    <article className="treat-card min-w-0 p-3.5" aria-labelledby="symptom-title">
      <div className="flex items-start gap-2">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#f0eaf2] text-[#786381]"><HeartPulse size={18} aria-hidden="true" /></span>
        <div className="min-w-0">
          <h3 id="symptom-title" className="text-base font-extrabold leading-tight text-[#45362f]">Mes symptômes</h3>
          <p className="mt-0.5 text-xs text-[#71665e]">Répartition sur la période</p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-[110px_minmax(0,1fr)] items-center gap-2 min-[380px]:grid-cols-[126px_minmax(0,1fr)]">
        <svg viewBox="0 0 120 120" className="w-full" role="img" aria-label={`Répartition des symptômes : ${symptoms.map(({ label, percentage }) => `${label}, ${percentage} pour cent`).join(" ; ")}`}>
          <circle cx="60" cy="60" r={radius} fill="none" stroke="#f0e9e2" strokeWidth="15" />
          {symptoms.map((symptom) => {
            const length = (symptom.percentage / 100) * circumference;
            const circle = <circle key={symptom.id} cx="60" cy="60" r={radius} fill="none" stroke={symptom.color} strokeWidth="15" strokeLinecap="round" strokeDasharray={`${Math.max(0, length - 1.5)} ${circumference - Math.max(0, length - 1.5)}`} strokeDashoffset={-offset} transform="rotate(-90 60 60)" className="transition-all duration-500" />;
            offset += length;
            return circle;
          })}
          <text x="60" y="58" textAnchor="middle" fontSize="20" fontWeight="800" fill="#4a3b34">{days.length}</text>
          <text x="60" y="74" textAnchor="middle" fontSize="9" fontWeight="700" fill="#75685f">jours suivis</text>
        </svg>
        <ul className="min-w-0 space-y-2">
          {symptoms.map((symptom) => (
            <li key={symptom.id} className="min-w-0">
              <div className="flex items-start gap-1.5">
                <span className="mt-1 size-2 shrink-0 rounded-full" style={{ backgroundColor: symptom.color }} aria-hidden="true" />
                <span className="min-w-0 flex-1 text-[11px] font-bold leading-tight text-[#554940]">{symptom.label}</span>
                <span className="shrink-0 text-xs font-extrabold tabular-nums text-[#554940]">{symptom.percentage}%</span>
              </div>
              <span className="ml-3.5 mt-1 inline-flex rounded-full bg-[#f4eee8] px-2 py-0.5 text-[10px] font-bold tabular-nums text-[#6e5e54]">Moy. {formatNumber(symptom.intensity)} / 10</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-[#766b63]">Les intensités et répartitions reflètent des exemples de démo tant que tu n’as pas assez de check-ins.</p>
    </article>
  );
}

function ReliefBars({ period }: { period: Period }) {
  const adjustment = period === 7 ? -0.3 : period === 90 ? 0.15 : 0;
  return (
    <article className="treat-card min-w-0 p-3.5" aria-labelledby="relief-title">
      <div className="flex items-start gap-2">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#eaf1e6] text-[#5d7657]"><Sparkles size={18} aria-hidden="true" /></span>
        <div className="min-w-0">
          <h3 id="relief-title" className="text-base font-extrabold leading-tight text-[#45362f]">Mes routines réconfort</h3>
          <p className="mt-0.5 text-xs text-[#71665e]">Variation illustrée · douleur /10</p>
        </div>
      </div>
      <ul className="mt-4 space-y-3.5">
        {reliefRoutines.map((routine) => {
          const amount = Math.max(0.1, routine.amount + adjustment);
          return (
            <li key={routine.label}>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex min-w-0 items-center gap-2 font-bold text-[#554940]"><span aria-hidden="true">{routine.emoji}</span><span className="truncate">{routine.label}</span></span>
                <span className="shrink-0 font-extrabold tabular-nums text-[#4f443d]">−{formatNumber(amount)} pts</span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#eee8e1]" role="img" aria-label={`${routine.label} : moins ${formatNumber(amount)} points de douleur en moyenne, valeur illustrative`}>
                <div className="h-full rounded-full transition-[width] duration-500 ease-out" style={{ width: `${(amount / 3.2) * 100}%`, backgroundColor: routine.color }} />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 rounded-xl bg-[#fbf5ef] px-3 py-2 text-[11px] leading-relaxed text-[#75685f]">Chiffres fictifs pour la démo. Ils ne prédisent pas le soulagement ressenti par chacune.</p>
    </article>
  );
}

export function ProfileAnalytics() {
  const storedCycle = useSyncExternalStore(subscribeToCycle, getCycleSnapshot, () => null);
  const [mounted, setMounted] = useState(false);
  const [period, setPeriod] = useState<Period>(30);
  useEffect(() => setMounted(true), []);

  const allDays = useMemo(() => mounted ? buildAnalytics(storedCycle, new Date()) : [], [mounted, storedCycle]);
  const days = allDays.slice(-period);

  function changePeriod(next: Period) {
    setPeriod(next);
  }

  return (
    <section className="mt-5" aria-labelledby="profile-analytics-title">
      <header className="mb-3 flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-button-surface text-[#89574c]"><Activity size={21} aria-hidden="true" /></span>
        <div className="min-w-0 flex-1 pt-0.5">
          <h2 id="profile-analytics-title" className="text-xl font-extrabold leading-tight tracking-tight text-[#45362f]">Mon Historique & Analyses</h2>
          <p className="mt-1 text-sm leading-snug text-[#6b5d55]">Des repères pour mieux raconter ton vécu.</p>
        </div>
      </header>

      <PeriodSelector period={period} onChange={changePeriod} />
      {!mounted ? (
        <div className="mt-3 rounded-3xl border-2 border-[#e8dacd] bg-card p-5 text-sm text-[#71665e]" aria-busy="true">Préparation de tes repères…</div>
      ) : (
        <div key={period} className="treat-enter mt-3 space-y-3">
          <TrendChart days={days} period={period} />
          <SymptomDonut days={days} />
          <ReliefBars period={period} />
          <p className="px-1 text-xs leading-relaxed text-[#756a62]">Les données de démonstration sont mêlées à tes check-ins disponibles. Les symptômes et leur évolution ne suivent pas une règle identique pour tout le monde.</p>
        </div>
      )}
    </section>
  );
}
