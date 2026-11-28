import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Clock3, CookingPot } from "lucide-react";
import { Topbar } from "@/components/topbar";
import { PageHeading } from "@/components/page-heading";
import { RecipeNote } from "@/components/interaction-panels";
import { withBasePath } from "@/lib/assets";
import { recipes } from "@/lib/mock-data";

export function generateStaticParams() { return recipes.map(({ id }) => ({ id })); }

export default async function RecipeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const recipe = recipes.find((item) => item.id === id);
  if (!recipe) notFound();
  return <div><Topbar title="La recette" back="/nutrition"/><div className="mx-5 mb-5 grid h-48 place-items-center overflow-hidden rounded-[32px] bg-muted text-8xl">{recipe.photo ? <Image src={withBasePath(recipe.photo)} width={364} height={130} alt="" className="size-full object-cover"/> : recipe.image}</div><PageHeading eyebrow={recipe.tag} title={recipe.title} description={recipe.description}/><div className="mx-5 mb-5 flex items-center gap-2 text-xs text-[#68645E]"><Clock3 size={14}/>{recipe.time}<span className="mx-1">·</span><span>À ton rythme</span></div><div className="space-y-5 px-5"><section className="rounded-3xl bg-card p-4"><h2 className="mb-3 text-sm font-semibold text-[#494742]">Les ingrédients</h2><ul className="space-y-2">{recipe.ingredients.map((item) => <li key={item} className="flex items-center gap-2 text-xs text-[#68645F]"><span className="grid size-5 place-items-center rounded-full bg-[#e7eee6] text-[#5D685A]"><Check size={12}/></span>{item}</li>)}</ul></section><section className="rounded-3xl bg-card p-4"><h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#494742]"><CookingPot size={16}/> Les étapes</h2><ol className="space-y-3">{recipe.steps.map((step, i) => <li key={step} className="flex gap-3 text-xs leading-relaxed text-[#68645F]"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#f5e8e3] font-semibold text-[#89584C]">{i + 1}</span>{step}</li>)}</ol></section><p className="rounded-2xl bg-[#f3f6f0] p-3 text-sm leading-relaxed text-[#60665C]">Les ingrédients sont des suggestions. Remplace-les librement selon tes préférences, allergies et disponibilités.</p><RecipeNote recipeId={recipe.id}/><Link href="/nutrition" className="flex items-center gap-2 pb-3 text-xs text-[#7A5E55]"><ArrowLeft size={14}/>Retour à mon assiette</Link></div></div>;
}
