"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, Check, Heart, ShoppingBasket, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { symptoms } from "@/lib/mock-data";
import { awardAction, completedActionsSnapshot, readCompletedActions, subscribeToCoins } from "@/lib/coins";

function subscribeToToday(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

function todaySnapshot() {
  return `journal:${new Date().toLocaleDateString("en-CA")}`;
}

export function PainCheckin() {
  const [pain, setPain] = useState(4);
  const [picked, setPicked] = useState<string[]>(["Douleurs pelviennes", "Fatigue"]);
  const actionId = useSyncExternalStore(subscribeToToday, todaySnapshot, () => null);
  const completed = readCompletedActions(useSyncExternalStore(subscribeToCoins, completedActionsSnapshot, () => null));
  const saved = actionId !== null && Boolean(completed[actionId]);
  const toggle = (name: string) => setPicked((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name]);
  return (
    <div className="treat-card-list space-y-3">
      <section className="treat-card p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="font-extrabold text-[#45362f]">Ton niveau de douleur</h3>
          <span className="shrink-0 rounded-full bg-[#f5e8e3] px-3 py-1 text-sm font-extrabold text-[#793e3a]">{pain} / 10</span>
        </div>
        <Slider value={[pain]} onValueChange={(value) => setPain(typeof value === "number" ? value : value[0] ?? 0)}
          min={0} max={10} step={1} aria-label="Niveau de douleur"/>
        <div className="mt-2 flex justify-between text-xs text-[#685b53]"><span>Tout doux</span><span>Très intense</span></div>
      </section>

      <section className="treat-card p-3">
        <h3 className="mb-3 px-1 font-extrabold text-[#45362f]">Qu’est-ce qui est présent ?</h3>
        <div className="grid grid-cols-2 gap-2">
          {symptoms.map((symptom) => {
            const active = picked.includes(symptom.name);
            return (
              <button type="button" key={symptom.name} onClick={() => toggle(symptom.name)} aria-pressed={active}
                className="treat-press flex min-h-13 items-center gap-1.5 rounded-xl border-2 border-b-[3px] border-[#e8dacd] bg-[#fffdfa] px-2 py-1.5 text-left text-[#685b53] aria-pressed:border-[#ddb5a7] aria-pressed:bg-[#f5e8e3] aria-pressed:text-[#793e3a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#94524d]">
                <span className="shrink-0 text-base" aria-hidden="true">{symptom.icon}</span>
                <span className="flex-1 text-xs leading-tight font-bold">{symptom.name}</span>
                {active && <Check className="shrink-0" size={13} aria-hidden="true"/>}
              </button>
            );
          })}
        </div>
      </section>

      <div className="treat-card space-y-3 p-4">
        <label className="block">
          <span className="mb-2 block text-sm font-extrabold text-[#45362f]">Une note pour toi (facultatif)</span>
          <Input placeholder="Comment tu te sens aujourd’hui ?" className="h-12 rounded-xl border-[#e8dacd] bg-white"/>
        </label>
        <Button onClick={() => { if (actionId) awardAction(actionId, 5); }} disabled={!actionId || saved}
          className="treat-press h-auto min-h-12 w-full gap-2 rounded-xl border-2 border-b-4 border-[#713c39] bg-[#94524d] px-2 py-2 text-white hover:bg-[#864541]">
          <Heart size={16} aria-hidden="true"/>
          <span className="whitespace-normal text-center text-sm leading-snug font-extrabold">{saved ? "Ressenti noté · 5 pièces gagnées" : "Enregistrer mon ressenti · +5 pièces"}</span>
        </Button>
      </div>
    </div>
  );
}

export function RecipeNote({ recipeId }: { recipeId: string }) {
  const completed = readCompletedActions(useSyncExternalStore(subscribeToCoins, completedActionsSnapshot, () => null));
  const actionId = `recipe:${recipeId}`;
  const saved = Boolean(completed[actionId]);
  return <Card className="rounded-3xl border-[#eee8df] bg-white"><CardContent className="flex items-center gap-3 p-4"><Button variant="outline" disabled={saved} onClick={() => awardAction(actionId, 5)} className="h-10 flex-1 rounded-xl border-[#e9ded7] text-[#865A4F]"><Heart size={16} className="mr-2"/>{saved ? "Recette réalisée · 5 pièces gagnées" : "J'ai réalisé cette recette · +5 pièces"}</Button><Link aria-label="Ouvrir le meal plan" href={`/meal-plan?recipe=${recipeId}`} className="grid size-10 place-items-center rounded-xl bg-[#e9efe7] text-[#5A6859]"><ShoppingBasket size={18}/></Link></CardContent></Card>;
}

export function MealPlanActions() {
  const completed = readCompletedActions(useSyncExternalStore(subscribeToCoins, completedActionsSnapshot, () => null));
  const created = Boolean(completed["meal-plan:first"]);
  return <Card className="rounded-3xl border-[#e5ebe3] bg-[#f5f8f3]"><CardContent className="p-4"><div className="flex items-start gap-3"><div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white text-[#5D685A]"><Sparkles size={18}/></div><div><p className="font-semibold text-[#4C574B]">Ton plan, avec souplesse</p><p className="mt-1 text-xs leading-relaxed text-[#61665E]">Des idées pour t'inspirer, à adapter selon tes envies et ton énergie.</p></div></div><Button disabled={created} onClick={() => awardAction("meal-plan:first", 10)} className="mt-4 h-11 w-full rounded-2xl bg-[#7d8f7a] text-white hover:bg-[#6b7e68]">{created ? <><Check size={16} className="mr-2"/>Plan ajouté · 10 pièces gagnées</> : <>Créer mon meal plan · +10 pièces <ArrowRight size={15} className="ml-2"/></>}</Button></CardContent></Card>;
}

export function GroceryCheckboxes({ items }: { items: string[] }) {
  const [checked, setChecked] = useState<string[]>([]);
  return <div className="space-y-2">{items.map((item) => { const active = checked.includes(item); return <button type="button" key={item} onClick={() => setChecked(active ? checked.filter((x) => x !== item) : [...checked, item])} className="flex w-full items-center gap-3 rounded-xl bg-white px-3 py-3 text-left text-sm"><span className={`grid size-5 place-items-center rounded-md border ${active ? "border-[#82917d] bg-[#82917d] text-white" : "border-[#d9d3ca]"}`}>{active && <Check size={13}/>}</span><span className={active ? "text-[#67645F] line-through" : "text-[#55534E]"}>{item}</span></button>; })}</div>;
}
