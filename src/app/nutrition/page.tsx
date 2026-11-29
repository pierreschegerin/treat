"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { ArrowLeft, CalendarDays, Check, ChevronRight, ShoppingBasket } from "lucide-react";
import { CoinBalance, RewardBadge } from "@/components/coin-ui";
import { MascotAvatar } from "@/components/mascot-avatar";
import { PlatePhotoValidation } from "@/components/plate-photo-validation";
import { withBasePath } from "@/lib/assets";
import { awardAction, completedActionsSnapshot, readCompletedActions, subscribeToCoins } from "@/lib/coins";
import { getPhase } from "@/lib/cycle";
import { recipes } from "@/lib/mock-data";
import { togglePlannedRecipe, usePlannedRecipes } from "@/lib/planned-recipes";
import { useMascotCelebration } from "@/lib/use-mascot-celebration";
import { useCycleState } from "@/lib/use-cycle-state";

const filters = [
  { id: "phase", label: "Pour ma phase" },
  { id: "digestion", label: "Digestion douce" },
  { id: "lactose", label: "Sans lactose" },
  { id: "rapide", label: "≤ 15 min" },
  { id: "vege", label: "Végé" },
] as const;
type Filter = (typeof filters)[number]["id"];

const recipeTags: Record<string, Filter[]> = {
  sesame: ["lactose"],
  bowl: ["vege", "lactose"],
  soupe: ["vege", "digestion"],
  porridge: ["vege", "rapide", "digestion"],
};

const phaseIdeas = {
  1: { title: "Pendant les règles", tip: "Si le cru te gêne, essaie des légumes bien cuits. Côté protéines, pioche dans les œufs, les légumineuses ou le poisson, selon tes goûts.", recipes: ["sesame", "soupe"] },
  2: { title: "En phase folliculaire", tip: "Si tu as envie de varier, ajoute une couleur à ton assiette, par exemple un légume de saison ou des fruits rouges.", recipes: ["bowl", "sesame"] },
  3: { title: "Autour de l’ovulation", tip: "Pour un repas coloré, associe un féculent, une source de protéines et les légumes que tu aimes, crus ou cuits.", recipes: ["sesame", "bowl"] },
  4: { title: "En phase lutéale", tip: "Si tu apprécies les plats chauds, prépare une soupe ou un porridge. Ajuste les quantités à ta faim du moment.", recipes: ["porridge", "soupe"] },
} as const;

const foodGroups = [
  { id: "legumes", title: "Légumes et fruits", examples: "Carottes, courgettes, fruits rouges", emoji: "🥕", className: "bg-secondary" },
  { id: "feculents", title: "Féculents", examples: "Riz, avoine, patate douce", emoji: "🌾", className: "bg-muted" },
  { id: "proteines", title: "Protéines", examples: "Lentilles, œufs, sardines", emoji: "🫘", className: "bg-accent" },
  { id: "gras", title: "Matières grasses", examples: "Huile d’olive, avocat, noix", emoji: "🫒", className: "bg-[#eee8fb]" },
];

const plateAction = "nutrition:plate-validated";
const foodAction = "nutrition-tasted:carotte-cuite";

export default function NutritionPage() {
  const { currentDay } = useCycleState();
  const { celebration } = useMascotCelebration(true);
  const phase = getPhase(currentDay);
  const idea = phaseIdeas[phase.number];
  const [filter, setFilter] = useState<Filter>("phase");
  const [status, setStatus] = useState("");
  const planned = usePlannedRecipes();
  const completed = readCompletedActions(useSyncExternalStore(subscribeToCoins, completedActionsSnapshot, () => null));
  const phaseRecipes: readonly string[] = idea.recipes;
  const visibleRecipes = filter === "phase"
    ? phaseRecipes.flatMap((id) => recipes.filter((recipe) => recipe.id === id))
    : recipes.filter(({ id }) => recipeTags[id]?.includes(filter));

  return (
    <div className="flex flex-col gap-6 px-4 pt-[calc(env(safe-area-inset-top)+1.25rem)] pb-7 min-[380px]:px-5">
      <header className="flex flex-col gap-3">
        <Link href="/" className="treat-choice inline-flex min-h-11 w-fit items-center gap-2 px-3 text-sm font-bold text-primary">
          <ArrowLeft size={18} aria-hidden="true" /> Accueil
        </Link>
        <div className="flex items-center justify-between gap-2">
          <CoinBalance />
          <h1 className="text-[28px] leading-[34px] font-bold">Mon assiette</h1>
        </div>
      </header>

      <section className="treat-card flex items-center gap-2 rounded-3xl pr-4" aria-labelledby="assiette-cycle">
        <MascotAvatar mood="cozy" size={92} celebration={celebration} decorative />
        <div className="flex-1 py-3">
          <span className="mb-1 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-bold" style={{ backgroundColor: phase.pale }}>
            <span className="size-2 rounded-full" style={{ backgroundColor: phase.color }} />{phase.name} · J{currentDay}
          </span>
          <h2 id="assiette-cycle" className="font-bold">{idea.title}</h2>
          <p className="mt-0.5 text-sm leading-snug text-muted-foreground">{idea.tip}</p>
        </div>
      </section>

      <section aria-labelledby="assiette-recettes" className="flex flex-col gap-3">
        <h2 id="assiette-recettes" className="text-xl font-bold">Une idée de recette</h2>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrer les recettes">
          {filters.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} className="treat-choice min-h-11 px-2.5 text-xs font-bold">{label}</button>
          ))}
        </div>
        <ul className="flex flex-col gap-3">
          {visibleRecipes.map((recipe) => {
            const isPlanned = planned.includes(recipe.id);
            return (
              <li key={recipe.id} className="treat-card overflow-hidden rounded-3xl">
                {recipe.photo && (
                  <Image src={withBasePath(recipe.photo)} alt="" width={364} height={130} className="aspect-[2.8] w-full object-cover" />
                )}
                <div className="flex flex-col gap-3 p-3">
                  <div className="flex items-center gap-3">
                    {!recipe.photo && <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-muted text-2xl" aria-hidden="true">{recipe.image}</span>}
                    <Link href={`/recettes/${recipe.id}`} className="flex min-h-11 min-w-0 flex-1 items-center justify-between gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                      <div><h3 className="font-bold leading-tight">{recipe.title}</h3><p className="mt-0.5 text-xs font-medium text-muted-foreground">{recipe.time} · {recipe.tag}</p></div>
                      <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-primary"/>
                    </Link>
                  </div>
                  <button type="button" aria-pressed={isPlanned} aria-label={`Planning · ${recipe.title}`} onClick={() => {
                    const saved = togglePlannedRecipe(recipe.id);
                    setStatus(saved ? isPlanned ? "Recette retirée du planning." : "Recette ajoutée au planning." : "Le planning n’a pas pu être enregistré.");
                  }} className="treat-choice flex min-h-11 items-center justify-center gap-2 px-2 text-sm font-bold">
                    {isPlanned ? <Check size={16} aria-hidden="true"/> : <CalendarDays size={16} aria-hidden="true"/>}
                    {isPlanned ? "Au planning · retirer" : "Ajouter au planning"}
                  </button>
                  <PlatePhotoValidation actionId={`nutrition-tested:${recipe.id}`} />
                </div>
              </li>
            );
          })}
        </ul>
        <p role="status" className={status ? "text-sm font-bold text-primary" : "sr-only"}>{status}</p>
      </section>

      <section aria-labelledby="assiette-semaine" className="flex flex-col gap-2">
        <h2 id="assiette-semaine" className="text-xl font-bold">Ma semaine</h2>
        <Link href="/meal-plan" className="treat-card treat-press flex min-h-14 items-center gap-3 px-3 text-sm font-bold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <CalendarDays size={18} aria-hidden="true" /> <span className="flex-1">Mon planning{planned.length > 0 && ` · ${planned.length} ${planned.length === 1 ? "recette" : "recettes"}`}</span> <ChevronRight size={17} aria-hidden="true" />
        </Link>
        <Link href="/meal-plan?tab=courses" className="treat-card treat-press flex min-h-14 items-center gap-3 px-3 text-sm font-bold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <ShoppingBasket size={18} aria-hidden="true" /> <span className="flex-1">Ma liste de courses</span> <ChevronRight size={17} aria-hidden="true" />
        </Link>
      </section>

      <section aria-labelledby="assiette-composition" className="treat-card flex flex-col gap-3 rounded-3xl p-4">
        <div>
          <h2 id="assiette-composition" className="text-xl font-bold">Compose ton assiette</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Des idées pour une assiette d’inspiration anti-inflammatoire, à adapter à ta faim et à ta tolérance.</p>
        </div>
        <ul className="grid grid-cols-2 gap-2">
          {foodGroups.map((group) => (
            <li key={group.id} className={`rounded-2xl p-2.5 ${group.className}`}>
              <span aria-hidden="true" className="text-xl">{group.emoji}</span>
              <h3 className="mt-0.5 text-sm font-bold">{group.title}</h3>
              <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{group.examples}</p>
            </li>
          ))}
        </ul>
        <PlatePhotoValidation actionId={plateAction} />
      </section>

      <section aria-labelledby="assiette-digestion" className="treat-card rounded-3xl p-4">
        <h2 id="assiette-digestion" className="text-lg font-bold">Quand la digestion est sensible</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Si tu veux découvrir un aliment, essaie-le en petite quantité dans un repas familier. Note ce que tu as ressenti si ça t’aide à repérer ce qui te convient.</p>
        <div className="mt-3 flex items-center gap-2">
          <button type="button" disabled={Boolean(completed[foodAction])} onClick={() => awardAction(foodAction, 10)}
            className="treat-choice min-h-12 flex-1 px-3 text-sm font-bold disabled:bg-secondary disabled:text-secondary-foreground">
            {completed[foodAction] ? "Carotte cuite goûtée" : "J’ai goûté la carotte cuite"}
          </button>
          <RewardBadge amount={10} earned={Boolean(completed[foodAction])} />
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Les repères par phase servent d’inspiration. Les preuves disponibles ne permettent pas de recommander un régime précis pour soulager les douleurs de l’endométriose.</p>
      </section>
    </div>
  );
}
