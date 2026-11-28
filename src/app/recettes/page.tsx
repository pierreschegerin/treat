import Link from "next/link";
import { ArrowUpRight, Clock3, SlidersHorizontal } from "lucide-react";
import { Topbar } from "@/components/topbar";
import { PageHeading } from "@/components/page-heading";
import { MealPlanActions } from "@/components/interaction-panels";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { recipes } from "@/lib/mock-data";

export default function RecipesPage() {
  return <div><Topbar title="Mes recettes" subtitle="Des idées à adapter à tes envies"/><PageHeading eyebrow="Cuisine du quotidien" title="À table, à ta façon" description="Pas de règles parfaites : juste des idées simples et réconfortantes."/>
    <div className="mb-5 flex gap-2 overflow-x-auto px-5 hide-scrollbar">{["Tout", "Rapide", "Tout doux", "Petit-déjeuner"].map((tag, i) => <Badge key={tag} variant="outline" className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${i === 0 ? "border-[#9b6558] bg-[#9b6558] text-white" : "border-[#e6dfd6] bg-white text-[#68645F]"}`}>{tag}</Badge>)}<span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-[#69645F]"><SlidersHorizontal size={13}/></span></div>
    <div className="space-y-3 px-5">{recipes.map((recipe, i) => <Link href={`/recettes/${recipe.id}`} key={recipe.id}><Card className="overflow-hidden rounded-3xl border-[#eee8df] bg-white shadow-sm"><CardContent className="flex gap-3 p-3"><div className={`grid size-[76px] shrink-0 place-items-center rounded-2xl text-4xl ${i % 2 ? "bg-[#e8ece3]" : "bg-[#f3e6dc]"}`}>{recipe.image}</div><div className="min-w-0 flex-1 py-1"><p className="text-sm font-semibold text-[#494742]">{recipe.title}</p><p className="mt-1 text-sm text-[#68645E]">{recipe.tag}</p><p className="mt-2 flex items-center gap-1 text-xs text-[#69645E]"><Clock3 size={12}/>{recipe.time}</p></div><ArrowUpRight size={16} className="mt-1 text-[#69645E]"/></CardContent></Card></Link>)}</div>
    <div className="mt-6 px-5"><MealPlanActions/></div>
    <Link href="/meal-plan" className="mx-5 mt-4 flex items-center justify-between rounded-3xl bg-[#f1ede7] p-4"><span><span className="block text-sm font-semibold text-[#514D47]">Mon meal plan</span><span className="mt-1 block text-sm text-[#69645F]">Tes idées de repas pour la semaine</span></span><ArrowUpRight size={17} className="text-[#7A5E55]"/></Link>
  </div>;
}
