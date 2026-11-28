import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock3, Sparkles } from "lucide-react";
import { Topbar } from "@/components/topbar";
import { PageHeading } from "@/components/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { programModules } from "@/lib/mock-data";
import { ActionReward } from "@/components/coin-ui";

export function generateStaticParams() { return programModules.map(({ id }) => ({ id: id.replace(".", "-") })); }

export default async function ProgramModulePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const programModule = programModules.find((item) => item.id.replace(".", "-") === id);
  if (!programModule) notFound();
  return <div><Topbar title={`Semaine ${programModule.week} · Module ${programModule.id}`} back="/programme"/><div className="mx-5 mb-5 grid h-32 place-items-center rounded-[30px] bg-[#e7eee6] text-5xl">{programModule.week < 3 ? "🌱" : programModule.week < 6 ? "🌿" : "🌸"}</div><PageHeading eyebrow={`Semaine ${programModule.week} · ${programModule.format}`} title={programModule.title} description={programModule.description}/><div className="mx-5 space-y-4"><div className="flex items-center gap-2 text-xs text-[#69645E]"><Clock3 size={14}/>{programModule.duration}<span className="mx-1">·</span>À ton rythme</div><Card className="rounded-3xl border-[#e7eee6] bg-[#f3f7f1] shadow-none"><CardContent className="p-4"><div className="flex gap-3"><Sparkles size={17} className="mt-0.5 shrink-0 text-[#5D685B]"/><div><p className="text-xs font-bold uppercase tracking-wider text-[#5E685A]">Le petit repère de la semaine</p><p className="mt-1 text-xs leading-relaxed text-[#5D6858]">{programModule.signal}</p></div></div></CardContent></Card><section className="rounded-3xl bg-white p-4"><h2 className="mb-2 text-sm font-semibold text-[#494742]">Un moment pour toi</h2><p className="text-xs leading-relaxed text-[#68645F]">Avant de continuer, prends une respiration. Tu peux explorer ce contenu maintenant, le reprendre plus tard, ou simplement garder une idée qui te parle. Rien n'est à réussir.</p><textarea aria-label="Mes notes" placeholder="Une pensée, une observation, une question…" className="mt-4 min-h-24 w-full resize-none rounded-2xl border border-[#ebe5dc] bg-[#fdfbf8] p-3 text-sm outline-none placeholder:text-[#68635E] focus:ring-2 focus:ring-[#d3b2a7]"/></section><ActionReward id={`module:${programModule.id}`} amount={10} label="Marquer ce module comme exploré"/><p className="text-center text-xs leading-relaxed text-[#68645E]">Ce contenu est éducatif et ne remplace pas un avis médical ou nutritionnel adapté à ta situation.</p><Link href="/programme" className="flex items-center gap-2 pb-3 text-xs text-[#7A5E55]"><ArrowLeft size={14}/>Retour à mes semaines</Link></div></div>;
}
