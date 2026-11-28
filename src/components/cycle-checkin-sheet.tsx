"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { Check, Heart, X } from "lucide-react";
import { DouceurCoin } from "@/components/coin-ui";
import { MascotAvatar } from "@/components/mascot-avatar";
import type { MascotMood } from "@/lib/mascot-moods";
import { getCheckinMood, type CycleEntry } from "@/lib/cycle";

const moodChoices = [
  { value: "pain", label: "Difficile" },
  { value: "tired", label: "Fatiguée" },
  { value: "calm", label: "Calme" },
  { value: "happy", label: "Bien" },
  { value: "proud", label: "Au top" },
] as const;

const symptoms = ["Crampes", "Fatigue", "Ballonnements", "Maux de tête", "Brouillard mental", "Tout va bien"];
const actions = ["Bouillotte posée", "Étirement 5 min", "Tisane", "Sieste"];

type Props = { day: number; entry?: CycleEntry; onClose: () => void; onSave: (day: number, entry: CycleEntry) => void };

export function CycleCheckinSheet({ day, entry, onClose, onSave }: Props) {
  const [mood, setMood] = useState<MascotMood>();
  const [pain, setPain] = useState(entry?.pain ?? 0);
  const [energy, setEnergy] = useState(entry?.energy ?? 5);
  const [picked, setPicked] = useState<string[]>(entry?.symptoms ?? []);
  const [action, setAction] = useState<string | null>(entry?.action ?? null);
  const activeMood = mood ?? entry?.mood ?? getCheckinMood({ pain, energy, symptoms: picked, action });
  const titleRef = useRef<HTMLHeadingElement>(null);
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    titleRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled])");
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === titleRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKeyDown); document.body.style.overflow = previousOverflow; previousFocus?.focus(); };
  }, [onClose]);

  function toggleSymptom(symptom: string) {
    setPicked((current) => symptom === "Tout va bien"
      ? current.includes(symptom) ? [] : [symptom]
      : current.includes(symptom) ? current.filter((item) => item !== symptom) : [...current.filter((item) => item !== "Tout va bien"), symptom]);
  }

  return createPortal(<div className="fixed inset-0 z-50 flex items-end justify-center">
    <button type="button" tabIndex={-1} className="absolute inset-0 bg-[#312D2B]/45" aria-label="Fermer le check-in" onClick={onClose} />
    <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="checkin-title" className="cycle-sheet relative w-full max-w-md overflow-y-auto rounded-t-[30px] bg-background px-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] pt-3 shadow-[0_-14px_45px_rgba(60,45,40,.16)]" style={{ maxHeight: "min(91dvh, 760px)" }}>
      <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[#E4DCD3]" />
      <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold text-[#805C52]">Jour {day} sur 28</p><h2 id="checkin-title" ref={titleRef} tabIndex={-1} className="mt-1 text-[24px] font-extrabold tracking-[-.04em] text-[#49433F] outline-none">Ton moment, en 10 secondes</h2><p className="mt-1 text-sm text-[#6A645D]">Tout ce que tu ressens a sa place ici.</p></div><button type="button" onClick={onClose} aria-label="Fermer" className="grid size-10 shrink-0 place-items-center rounded-full bg-button-surface text-[#6D625B] focus-visible:ring-2 focus-visible:ring-[#A55D51]"><X size={18}/></button></div>
      <fieldset className="mt-5">
        <legend className="mb-2 font-bold">Comment te sens-tu ?</legend>
        <div className="grid grid-cols-5 gap-1.5">
          {moodChoices.map(({ value, label }) => (
            <button key={value} type="button" aria-pressed={activeMood === value} onClick={() => setMood(value)}
              className="treat-choice flex min-w-0 flex-col items-center px-0.5 pb-2 text-[10px] font-bold min-[375px]:text-xs">
              <MascotAvatar mood={value} plain decorative className="w-full max-w-12" />
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="mt-6"><div className="flex items-center justify-between"><label htmlFor="pain-level" className="font-bold text-[#514A45]">Niveau de douleur</label><span className="rounded-xl bg-[#F6E8E2] px-3 py-1 text-sm font-bold text-[#91554A]">{pain} / 10</span></div><input id="pain-level" type="range" min="0" max="10" value={pain} onChange={(event) => setPain(Number(event.target.value))} className="cycle-pain-range mt-4 w-full" /><div className="mt-1 flex justify-between text-xs text-[#6A645E]"><span>Tout doux 🌿</span><span>Très intense 🧸</span></div></div>
      <div className="mt-5"><div className="flex items-center justify-between"><label htmlFor="energy-level" className="font-bold text-[#514A45]">Niveau d’énergie</label><span className="rounded-xl bg-[#E9F1E6] px-3 py-1 text-sm font-bold text-[#536B50]">{energy} / 10</span></div><input id="energy-level" type="range" min="0" max="10" value={energy} onChange={(event) => setEnergy(Number(event.target.value))} className="cycle-pain-range mt-4 w-full" /><div className="mt-1 flex justify-between text-xs text-[#6A645E]"><span>À plat 🫧</span><span>En forme 🌱</span></div></div>
      <fieldset className="mt-6"><legend className="font-bold text-[#514A45]">Ce qui est présent</legend><div className="mt-3 flex flex-wrap gap-2">{symptoms.map((symptom) => { const active = picked.includes(symptom); return <button key={symptom} type="button" aria-pressed={active} onClick={() => toggleSymptom(symptom)} className={`min-h-10 rounded-full border-2 px-3.5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A55D51] ${active ? "border-[#C98979] bg-[#F6E7E1] text-[#8E5549]" : "border-[#EAE3DA] bg-button-surface text-[#6B635C]"}`}>{active && <Check size={13} className="mr-1 inline"/>}{symptom}</button>; })}</div></fieldset>
      <fieldset className="mt-6"><legend className="font-bold text-[#514A45]">Un petit geste réalisé <span className="font-medium text-[#6A645E]">(facultatif)</span></legend><div className="mt-3 grid grid-cols-2 gap-2">{actions.map((item) => <button key={item} type="button" aria-pressed={action === item} onClick={() => setAction((current) => current === item ? null : item)} className={`min-h-11 rounded-2xl border-2 px-2 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A55D51] ${action === item ? "border-[#91A98C] bg-[#E9F1E6] text-[#536B50]" : "border-[#EAE3DA] bg-button-surface text-[#6B635C]"}`}>{item}</button>)}</div></fieldset>
      <button type="button" onClick={() => onSave(day, { pain, energy, symptoms: picked, action, mood: mood ?? entry?.mood })} className="treat-primary mt-7 min-h-14 w-full">{entry ? <><Heart size={18} fill="currentColor" aria-hidden="true" /> Mettre à jour mon check-in</> : <><DouceurCoin size={25} /> Valider mon check-in · +15 pièces</>}</button>
    </section>
  </div>, document.body);
}
