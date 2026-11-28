"use client";

import { useState } from "react";
import { CalendarDays, ShoppingBasket } from "lucide-react";
import { Topbar } from "@/components/topbar";
import { PageHeading } from "@/components/page-heading";
import { GroceryCheckboxes } from "@/components/interaction-panels";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { mealPlan, groceryList } from "@/lib/mock-data";

export default function MealPlanPage() {
  const [tab, setTab] = useState("plan");
  return <div><Topbar title="Mon meal plan" subtitle="Un repère, jamais une obligation"/><PageHeading eyebrow="Mon organisation" title="Des idées pour la semaine" description="À piocher selon ton énergie et tes envies. Tu peux changer d'avis."/><div className="px-5"><Tabs value={tab} onValueChange={setTab}><TabsList className="mb-5 grid h-11 w-full grid-cols-2 rounded-2xl bg-[#f0ece5] p-1"><TabsTrigger value="plan" className="rounded-xl text-xs">Mon plan</TabsTrigger><TabsTrigger value="courses" className="rounded-xl text-xs">Liste de courses</TabsTrigger></TabsList><TabsContent value="plan"><div className="mb-4 flex items-center gap-2 text-xs text-[#68645E]"><CalendarDays size={15}/>Cette semaine, à adapter librement</div><div className="space-y-3">{mealPlan.map(({ day, meals }) => <Card key={day} className="rounded-3xl border-[#eee8df] bg-white"><CardContent className="p-4"><h2 className="mb-3 text-sm font-semibold text-[#4B4944]">{day}</h2><div className="space-y-2">{meals.map((meal, i) => <div key={meal} className="flex items-center gap-3 rounded-xl bg-[#faf8f4] p-3"><span className="text-base">{["🌤️", "🥗", "🥣"][i]}</span><div><p className="text-xs uppercase tracking-wider text-[#69645F]">{["Matin", "Midi", "Soir"][i]}</p><p className="mt-0.5 text-xs text-[#66625C]">{meal}</p></div></div>)}</div></CardContent></Card>)}</div></TabsContent><TabsContent value="courses"><div className="mb-4 flex items-center gap-2 text-xs text-[#68645E]"><ShoppingBasket size={15}/>Coche au fil de tes courses</div><GroceryCheckboxes items={groceryList}/></TabsContent></Tabs><p className="mt-5 rounded-2xl bg-[#f3f6f0] p-3 text-sm leading-relaxed text-[#60665C]">Aucun aliment n'est interdit ici. Le plaisir, ton contexte et tes préférences ont leur place dans ton équilibre.</p></div></div>;
}
