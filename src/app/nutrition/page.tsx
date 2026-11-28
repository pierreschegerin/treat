"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Clock3, Leaf, Salad, Sparkles } from "lucide-react";
import { RecipeTestButton } from "@/components/recipe-test-button";
import { recipes } from "@/lib/mock-data";

const filters = [
  { id: "tout", label: "Tout" },
  { id: "crampes", label: "Anti-crampes" },
  { id: "fatigue", label: "Anti-fatigue" },
  { id: "digestion", label: "Digestion légère" },
] as const;

type FilterId = (typeof filters)[number]["id"];

const recipeGuidance: Record<string, { needs: FilterId[]; benefit: string; cue: string }> = {
  bowl: {
    needs: ["crampes", "fatigue"],
    benefit: "Une assiette nourrissante à composer selon ton appétit, sans peser ni calculer.",
    cue: "Énergie douce",
  },
  soupe: {
    needs: ["crampes", "digestion"],
    benefit: "Une texture veloutée et chaude, à adapter aux aliments que tu digères le mieux.",
    cue: "Confort & douceur",
  },
  porridge: {
    needs: ["fatigue", "digestion"],
    benefit: "Une idée rapide et chaude pour les matins où tu veux faire simple.",
    cue: "Prêt en quelques minutes",
  },
};

const allies = [
  { emoji: "🫚", name: "Gingembre", note: "À ajouter en petite touche dans une soupe ou une infusion, si tu l’aimes." },
  { emoji: "🫐", name: "Fruits rouges", note: "Une poignée suffit pour compléter un porridge ou un yaourt." },
  { emoji: "🫘", name: "Lentilles", note: "Une source végétale rassasiante, à doser selon ta tolérance." },
];

export default function NutritionPage() {
  const [filter, setFilter] = useState<FilterId>("tout");
  const visibleRecipes = useMemo(() => recipes.filter((recipe) => filter === "tout" || recipeGuidance[recipe.id]?.needs.includes(filter)), [filter]);

  return (
    <div className="mx-auto max-w-md px-4 pb-7 pt-[calc(env(safe-area-inset-top)+1.25rem)] min-[380px]:px-5">
      <header className="mb-5">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e7d7aa] bg-[#fff5dc] px-3 py-1.5 text-xs font-bold text-[#755d34]">
          <Sparkles size={14} aria-hidden="true" /> À ton rythme, à ton goût
        </div>
        <h1 className="treat-heading">Manger avec douceur</h1>
        <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-[#685b53]">Des recettes simples et des repères souples pour les jours avec ou sans symptômes.</p>
      </header>

      <section className="treat-hero relative overflow-hidden p-4" aria-labelledby="nutrition-intro-title">
        <div className="absolute -right-3 -top-4 grid size-20 place-items-center rounded-full bg-white/45 text-4xl" aria-hidden="true">🥣</div>
        <div className="relative max-w-[77%]">
          <p className="text-xs font-bold text-[#80584c]">Cuisine du quotidien</p>
          <h2 id="nutrition-intro-title" className="mt-1 text-lg font-extrabold leading-tight text-[#45362f]">Pas de menu parfait à suivre.</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#68554d]">Pioche une idée qui te fait envie. Le plaisir et ta tolérance comptent aussi.</p>
        </div>
      </section>

      <section className="mt-6" aria-labelledby="recipe-list-title">
        <div className="mb-3 flex items-end justify-between gap-2">
          <div>
            <h2 id="recipe-list-title" className="text-xl font-extrabold tracking-tight text-[#45362f]">Une idée pour aujourd’hui ?</h2>
            <p className="mt-1 text-sm text-[#685b53]">Choisis selon ton besoin du moment.</p>
          </div>
          <Salad size={24} className="mb-1 shrink-0 text-[#71886d]" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Filtrer les idées alimentaires">
          {filters.map(({ id, label }) => {
            const active = filter === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(id)}
                className={`treat-press flex min-h-12 flex-col items-center justify-center rounded-2xl border-2 border-b-4 px-2 text-xs font-extrabold leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#89574c] ${active ? "border-[#986456] bg-[#a66b5d] text-white" : "border-[#e6d9cd] bg-white text-[#65554c] hover:bg-[#fff9f4]"}`}
              >
                <span>{label}</span>
                {id === "digestion" && <span className="mt-0.5 text-[10px] font-bold opacity-85">Endo-belly</span>}
              </button>
            );
          })}
        </div>

        <div key={filter} className="treat-panel-enter">
          <ul className="treat-card-list mt-3 space-y-3" aria-live="polite">
            {visibleRecipes.map((recipe) => {
              const guidance = recipeGuidance[recipe.id];
              return (
                <li key={recipe.id} className="treat-card overflow-hidden rounded-3xl p-3.5">
                  <div className="flex items-start gap-3">
                    <span className="grid size-[68px] shrink-0 place-items-center rounded-[20px] bg-[#f4e9df] text-4xl" aria-hidden="true">{recipe.image}</span>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <p className="inline-flex items-center gap-1 rounded-full bg-[#edf2e8] px-2 py-1 text-xs font-bold text-[#556d51]"><Leaf size={12} aria-hidden="true" />{guidance.cue}</p>
                      <Link href={`/recettes/${recipe.id}`} className="mt-1.5 flex items-start justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#89574c]">
                        <span className="text-base font-extrabold leading-tight text-[#45362f]">{recipe.title}</span>
                        <ArrowUpRight size={16} className="mt-0.5 shrink-0 text-[#89574c]" aria-hidden="true" />
                      </Link>
                      <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-[#71665e]"><Clock3 size={13} aria-hidden="true" />{recipe.time}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#62564f]">{guidance.benefit}</p>
                  <RecipeTestButton recipeId={recipe.id} />
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="mt-6" aria-labelledby="food-allies-title">
        <div className="mb-3 flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-xl bg-[#e8efe4] text-lg" aria-hidden="true">🌿</span>
          <div>
            <h2 id="food-allies-title" className="text-lg font-extrabold text-[#45362f]">Quelques alliés faciles</h2>
            <p className="text-xs text-[#685b53]">Des idées, sans obligation.</p>
          </div>
        </div>
        <ul className="space-y-2">
          {allies.map((ally) => (
            <li key={ally.name} className="flex items-start gap-3 rounded-2xl border-2 border-b-4 border-[#e4e8dc] bg-[#f5f7f1] p-3">
              <span className="text-2xl" aria-hidden="true">{ally.emoji}</span>
              <div><h3 className="text-sm font-extrabold text-[#465943]">{ally.name}</h3><p className="mt-0.5 text-sm leading-snug text-[#5f6959]">{ally.note}</p></div>
            </li>
          ))}
        </ul>
      </section>

      <aside className="mt-5 rounded-2xl border border-[#e6d9cd] bg-white/75 p-3.5 text-xs leading-relaxed text-[#6b5e55]">
        Ces idées ne remplacent pas un avis médical. Il n’existe pas de régime unique contre l’endométriose : garde ce qui te convient et adapte selon tes goûts, allergies et tolérances.
      </aside>
    </div>
  );
}
