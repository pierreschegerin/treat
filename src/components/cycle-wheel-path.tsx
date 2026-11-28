"use client";

import Image from "next/image";
import { Check, Star } from "lucide-react";
import { MascotAvatar } from "@/components/mascot-avatar";
import { withBasePath } from "@/lib/assets";
import { getCheckinMood, getPhase, wellbeingChests, type CycleEntry } from "@/lib/cycle";

type CycleWheelPathProps = {
  currentDay: number;
  selectedDay: number;
  entries: Record<number, CycleEntry>;
  celebration: number;
  onSelectDay: (day: number) => void;
  onCheckin: () => void;
};

export function CycleWheelPath({ currentDay, selectedDay, entries, celebration, onSelectDay, onCheckin }: CycleWheelPathProps) {
  const mood = getCheckinMood(entries[currentDay]);

  return <div className="cycle-wheel relative mx-auto aspect-square w-full max-w-md" aria-label="Parcours des 28 jours du cycle">
    <style href="treat-cycle-mascot" precedence="default">{`
      @keyframes mascot-breathe {
        from { transform: scale(1); }
        to { transform: scale(1.07); }
      }

      @media (prefers-reduced-motion: no-preference) {
        .cycle-wheel .mascot-breathe {
          animation: mascot-breathe 2s ease-in-out infinite alternate;
        }
      }
    `}</style>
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
        style={{ left: `${x}%`, top: `${y}%`, backgroundColor: checked || today ? phase.color : phase.pale, borderColor: checked || today ? phase.dark : `${phase.color}88`, color: checked || today ? "#251a1a" : "#45362f" }}
      >
        {chest ? <Image src={withBasePath("/images/icon-gift.png")} width={today ? 19 : 16} height={today ? 19 : 16} alt="" /> : checked ? <Star size={today ? 18 : 15} fill="currentColor" strokeWidth={1.5} /> : <span>{day}</span>}
      </button>;
    })}
    <div className="cycle-center absolute inset-0 bottom-12 mx-auto flex w-[78%] flex-col items-center justify-center text-center">
      <div className="grid h-[clamp(139px,45vw,192px)] place-items-center">
        <MascotAvatar mood={mood} size="clamp(116px,38vw,160px)" className="mascot-breathe" celebration={celebration} eager />
      </div>
      <p className="mt-[-8px] text-[25px] font-extrabold tracking-[-.06em] text-[#49433F]">Jour {currentDay} <span className="text-[17px] font-semibold text-[#68645F]">/ 28</span></p>
      <button type="button" onClick={onCheckin} className="treat-primary mt-1 min-h-12 w-full max-w-[210px] px-2 leading-tight">
        <span className="inline-flex items-center gap-1 text-[14px] font-extrabold">{entries[currentDay] ? <><Check size={15} className="shrink-0" /> Modifier mon check-in</> : "Faire mon check-in"}</span>
      </button>
    </div>
  </div>;
}
