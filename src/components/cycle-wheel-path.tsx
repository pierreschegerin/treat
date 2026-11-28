"use client";

import { Check, Gift, Heart, Sparkles, Star } from "lucide-react";
import { MascotAvatar } from "@/components/mascot-avatar";
import { getPhase, wellbeingChests, type CycleEntry } from "@/lib/cycle";

type CycleWheelPathProps = {
  currentDay: number;
  selectedDay: number;
  entries: Record<number, CycleEntry>;
  celebrating: boolean;
  onSelectDay: (day: number) => void;
  onCheckin: () => void;
};

export function CycleWheelPath({ currentDay, selectedDay, entries, celebrating, onSelectDay, onCheckin }: CycleWheelPathProps) {
  const activePhase = getPhase(currentDay);
  const pain = entries[currentDay]?.pain ?? 0;
  const expression = celebrating ? 2 : pain >= 7 ? 3 : activePhase.number === 3 ? 0 : activePhase.number === 4 ? 5 : 1;

  return <div className="cycle-wheel relative mx-auto aspect-square w-full max-w-md" aria-label="Parcours des 28 jours du cycle">
    <svg className="absolute inset-0 size-full overflow-visible" viewBox="0 0 400 400" aria-hidden="true">
      <circle cx="200" cy="200" r="174" fill="none" stroke="#F0EAE2" strokeWidth="2" strokeDasharray="3 7" />
      <circle cx="200" cy="200" r="140" fill="none" stroke="#F3EEE7" strokeWidth="1" />
    </svg>
    {Array.from({ length: 28 }, (_, index) => {
      const day = index + 1;
      const angle = ((day - 1) / 28) * Math.PI * 2 - Math.PI / 2;
      const x = (50 + Math.cos(angle) * 43.5).toFixed(4);
      const y = (50 + Math.sin(angle) * 43.5).toFixed(4);
      const phase = getPhase(day);
      const checked = Boolean(entries[day]);
      const today = day === currentDay;
      const selected = day === selectedDay;
      const chest = wellbeingChests[day];
      return <button
        key={day}
        type="button"
        onClick={() => onSelectDay(day)}
        aria-label={`Jour ${day}, ${phase.name}${today ? ", aujourd'hui" : ""}${checked ? ", check-in enregistré" : ""}${checked && !chest ? ", étoile bonus de 30 pièces" : ""}${chest ? ", coffre bien-être" : ""}`}
        aria-current={today ? "date" : undefined}
        aria-pressed={selected}
        className={`cycle-node absolute z-10 grid place-items-center rounded-full border-2 border-b-4 font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#765A55] focus-visible:ring-offset-2 ${today ? "cycle-node-today" : ""} ${selected ? "cycle-node-selected" : ""}`}
        style={{ left: `${x}%`, top: `${y}%`, backgroundColor: checked || today ? phase.color : phase.pale, borderColor: checked || today ? phase.dark : `${phase.color}88`, color: checked || today ? "#fff" : phase.dark }}
      >
        {chest ? <Gift size={today ? 19 : 16} strokeWidth={2.4} /> : checked ? <Star size={today ? 18 : 15} fill="currentColor" strokeWidth={1.5} /> : <span>{day}</span>}
      </button>;
    })}
    <div className="cycle-center absolute left-1/2 top-[calc(50%-1.5rem)] flex w-[78%] -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center">
      {celebrating && <div className="cycle-confetti pointer-events-none absolute inset-0" aria-hidden="true"><Heart className="left-1/4 top-0"/><Sparkles className="right-1/4 top-2"/><Heart className="bottom-10 left-0"/><Star className="bottom-9 right-0"/></div>}
      <div className={`cycle-mascot grid h-[clamp(139px,45vw,192px)] place-items-center ${celebrating ? "cycle-mascot-celebrate" : ""}`}>
        <MascotAvatar expression={expression} className="w-[clamp(116px,38vw,160px)] translate-y-2" />
      </div>
      <p className="mt-[-8px] text-[25px] font-extrabold tracking-[-.06em] text-[#49433F]">Jour {currentDay} <span className="text-[17px] font-semibold text-[#68645F]">/ 28</span></p>
      <button type="button" onClick={onCheckin} className="treat-press mt-1 flex min-h-12 w-full max-w-[210px] max-[360px]:max-w-[156px] items-center justify-center gap-1 whitespace-nowrap rounded-2xl border-2 border-b-4 border-[#713c39] bg-[#94524d] px-2 py-1 text-[14px] font-extrabold leading-tight tracking-[-.045em] text-white shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#765A55] focus-visible:ring-offset-2">
        <span className="inline-flex items-center gap-1 text-[14px] font-extrabold">{entries[currentDay] ? <><Check size={15} className="shrink-0" /> Modifier mon check-in</> : "Faire mon check-in"}</span>
      </button>
    </div>
  </div>;
}
