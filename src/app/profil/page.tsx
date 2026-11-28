import Link from "next/link";
import { ArrowUpRight, ChevronRight, Heart, Settings2, ShieldCheck } from "lucide-react";
import { Topbar } from "@/components/topbar";
import { PageHeading } from "@/components/page-heading";
import { MedicalReportModal } from "@/components/MedicalReportModal";
import { Card, CardContent } from "@/components/ui/card";

const items = [{ href: "/journal", label: "Mon journal", emoji: "📔" }, { href: "/programme", label: "Mon programme", emoji: "🌱" }, { href: "/conseils", label: "Conseils & ressources", emoji: "🫶" }, { href: "/connexion", label: "Me connecter", emoji: "🔐" }];

export default function ProfilePage() {
  return <div>
    <Topbar title="Mon espace"/>
    <PageHeading eyebrow="Mon profil" title="Camille 🌷" description="Ton espace personnel, à ton rythme."/>
    <div className="mx-5 mb-5 rounded-3xl bg-[#e7eee6] p-4">
      <div className="flex items-center gap-3"><div className="grid size-12 place-items-center rounded-full bg-white text-xl">🌷</div><div><p className="text-sm font-semibold text-[#4E5B4C]">Camille</p><p className="mt-1 text-sm text-[#60675D]">Je prends soin de moi, à ma façon.</p></div></div>
      <Link href="/profil/infos" className="mt-4 flex items-center justify-between border-t border-[#dbe5d9] pt-3 text-xs font-semibold text-[#5C6859]">Modifier mes repères <Settings2 size={15}/></Link>
    </div>

    <section className="mx-5 mb-5 rounded-3xl border border-[#e8ddd4] bg-white p-4" aria-labelledby="medical-report-section-title">
      <div className="mb-3"><h2 id="medical-report-section-title" className="text-base font-extrabold tracking-tight text-[#49413b]">Suivi Médical & Consultation</h2><p className="mt-1 text-xs leading-relaxed text-[#72665e]">Prépare un aperçu de tes symptômes et de tes repères pour en parler avec un·e professionnel·le.</p></div>
      <MedicalReportModal/>
      <p className="mt-2 flex items-start gap-2 text-[11px] leading-relaxed text-[#736860]"><ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#7F5C52]"/>Les jours non renseignés sont complétés par des exemples fictifs, signalés dans le document.</p>
    </section>

    <div className="space-y-2 px-5">{items.map((item) => <Link href={item.href} key={item.href} className="flex items-center gap-3 rounded-2xl bg-white p-4"><span className="text-lg">{item.emoji}</span><span className="flex-1 text-sm font-semibold text-[#57544E]">{item.label}</span><ChevronRight size={16} className="text-[#69645F]"/></Link>)}</div>
    <Card className="mx-5 mt-5 rounded-3xl border-[#f0e3de] bg-[#fbf3ef] shadow-none"><CardContent className="p-4"><div className="flex gap-3"><ShieldCheck size={18} className="shrink-0 text-[#7F5C52]"/><p className="text-sm leading-relaxed text-[#746159]">Cette démo utilise des données fictives. Pour toute question médicale, adresse-toi à un·e professionnel·le de santé.</p></div></CardContent></Card>
    <Link href="/offres" className="mx-5 mt-5 flex items-center justify-between rounded-3xl bg-white p-4"><span className="flex items-center gap-2 text-xs font-semibold text-[#6E635B]"><Heart size={15} className="text-[#825C51]"/>Découvrir les options Treat</span><ArrowUpRight size={15} className="text-[#6A645E]"/></Link>
  </div>;
}
