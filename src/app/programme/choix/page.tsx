"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Circle, Sparkles } from "lucide-react";
import { Topbar } from "@/components/topbar";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";

const choices = ["Comprendre mes symptômes", "Trouver des repères alimentaires", "Mieux vivre les jours difficiles", "Avancer sans pression"];

export default function ProgramChoicePage() {
  const [selected, setSelected] = useState<string[]>([choices[0], choices[2]]);
  function toggle(choice: string) { setSelected((current) => current.includes(choice) ? current.filter((item) => item !== choice) : [...current, choice]); }
  return <div><Topbar title="Ton parcours guidé" back="/offres"/><PageHeading eyebrow="Un programme à ta mesure" title="Qu'aimerais-tu explorer ?" description="Choisis quelques intentions. Tu pourras les changer à tout moment."/><div className="mx-5 space-y-2">{choices.map((choice) => { const active = selected.includes(choice); return <button type="button" key={choice} onClick={() => toggle(choice)} className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left text-sm ${active ? "border-[#9b6558] bg-[#f7eeea] text-[#76574F]" : "border-[#ebe5dc] bg-button-surface text-[#68645F]"}`}><span className={`grid size-5 place-items-center rounded-full border ${active ? "border-[#9b6558] bg-[#9b6558] text-white" : "border-[#d8d2ca]"}`}>{active ? <Check size={12}/> : <Circle size={8}/>}</span>{choice}</button>; })}</div><div className="mx-5 mt-5 rounded-3xl bg-[#e7eee6] p-4"><div className="flex gap-3"><Sparkles className="mt-0.5 shrink-0 text-[#5D685A]" size={18}/><p className="text-xs leading-relaxed text-[#5D6859]">Le parcours suit les 8 semaines du programme, mais les modules restent accessibles à ton rythme.</p></div></div><Link href="/paiement" className="mx-5 mt-6 block"><Button disabled={!selected.length} className="h-12 w-full rounded-2xl bg-[#9b6558] text-white hover:bg-[#89594e]">Continuer <ArrowRight size={16} className="ml-2"/></Button></Link><p className="mt-3 px-8 text-center text-xs text-[#68645E]">La prochaine étape présente les options d'accès.</p></div>;
}
