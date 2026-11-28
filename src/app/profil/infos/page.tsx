"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Topbar } from "@/components/topbar";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const conditions = ["Endométriose", "SOPK", "Adénomyose", "Je préfère ne pas préciser"];
const symptoms = ["Douleurs menstruelles", "Ballonnements", "Fatigue", "Troubles digestifs", "Irritabilité", "Douleurs pelviennes"];

export default function ProfileInfoPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>(["Endométriose", "Fatigue"]);
  const toggle = (item: string) => setSelected((current) => current.includes(item) ? current.filter((x) => x !== item) : [...current, item]);
  return <div><Topbar title="Quelques repères" back="/inscription"/><PageHeading eyebrow="Ton espace, à ta façon" title="Ce que tu souhaites partager" description="Ces informations sont facultatives. Elles aident à personnaliser la démo et tu peux tout ignorer."/><div className="space-y-5 px-5"><section className="rounded-3xl bg-card p-4"><h2 className="mb-3 text-sm font-semibold text-[#494742]">Quelques infos (facultatif)</h2><div className="grid grid-cols-2 gap-3"><label className="text-xs text-[#68645E]">Âge<Input aria-label="Âge" type="number" min={18} max={100} placeholder="Ex. 32" className="mt-1 h-10 rounded-xl bg-[#fdfbf8]"/></label><label className="text-xs text-[#68645E]">Taille (cm)<Input aria-label="Taille" type="number" placeholder="Ex. 165" className="mt-1 h-10 rounded-xl bg-[#fdfbf8]"/></label></div></section><section><h2 className="mb-1 text-sm font-semibold text-[#494742]">Diagnostic ou condition</h2><p className="mb-3 text-xs text-[#68645E]">Tu peux sélectionner plusieurs réponses.</p><div className="flex flex-wrap gap-2">{conditions.map((item) => <button type="button" onClick={() => toggle(item)} key={item} className={`rounded-full border px-3 py-2 text-sm ${selected.includes(item) ? "border-[#9b6558] bg-[#f5e8e3] text-[#88594F]" : "border-[#ebe5dc] bg-button-surface text-[#68645F]"}`}>{item}</button>)}</div></section><section><h2 className="mb-1 text-sm font-semibold text-[#494742]">Repères du moment</h2><p className="mb-3 text-xs text-[#68645E]">Coche uniquement ce qui te parle.</p><div className="grid grid-cols-2 gap-2">{symptoms.map((item) => <button type="button" onClick={() => toggle(item)} key={item} className={`rounded-2xl border px-3 py-3 text-left text-sm ${selected.includes(item) ? "border-[#c28b7b] bg-[#f5e8e3] text-[#88594F]" : "border-[#eee8df] bg-button-surface text-[#68645F]"}`}>{item}</button>)}</div></section><Button onClick={() => router.push("/offres")} className="h-12 w-full rounded-2xl bg-[#9b6558] text-white">Continuer <ArrowRight size={15} className="ml-2"/></Button><p className="pb-4 text-center text-xs leading-relaxed text-[#68645F]">Ces informations restent dans cette démo locale. Tu n'as pas à partager ce qui ne te convient pas.</p></div></div>;
}
