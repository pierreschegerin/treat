import Link from "next/link";
import { ArrowUpRight, ChevronRight, Heart, Settings2, ShieldCheck } from "lucide-react";
import { MedicalReportModal } from "@/components/MedicalReportModal";

const items = [
  { href: "/journal", label: "Mon journal", emoji: "📔" },
  { href: "/programme", label: "Mon programme", emoji: "🌱" },
  { href: "/conseils", label: "Conseils & ressources", emoji: "🫶" },
  { href: "/connexion", label: "Me connecter", emoji: "🔐" },
];

export default function ProfilePage() {
  return (
    <div className="px-4 pb-6 pt-[calc(env(safe-area-inset-top)+1.25rem)] min-[380px]:px-5">
      <header className="mb-4">
        <p className="text-xs font-bold uppercase tracking-[.14em] text-[#825C51]">Ton espace</p>
        <h1 className="treat-heading mt-1">Mon profil</h1>
      </header>

      <section
        aria-labelledby="profile-name"
        className="treat-hero border-[#d6dfcb] bg-[radial-gradient(ellipse_at_62%_15%,#fff7e5_0%,#eaf1e3_70%,#dce8d6_100%)] p-4"
      >
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/75 text-3xl">🌷</span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#4e624b]">Bienvenue dans ton espace</p>
            <h2 id="profile-name" className="mt-0.5 text-xl font-extrabold leading-tight text-[#3f563e]">Camille</h2>
            <p className="mt-1 text-sm leading-snug text-[#4e624b]">Je prends soin de moi, à ma façon.</p>
          </div>
        </div>
        <Link
          href="/profil/infos"
          className="treat-press mt-4 flex min-h-11 items-center justify-between gap-3 rounded-xl border border-white/80 bg-white/65 px-3 text-sm font-bold text-[#3f563e] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#765A55]"
        >
          Modifier mes repères <Settings2 size={16} aria-hidden="true" />
        </Link>
      </section>

      <section className="treat-card mt-5 p-4" aria-labelledby="medical-report-section-title">
        <div className="mb-3">
          <p className="text-xs font-bold uppercase tracking-[.12em] text-[#825C51]">Pour ta consultation</p>
          <h2 id="medical-report-section-title" className="mt-1 text-lg font-extrabold tracking-tight text-[#45362f]">Suivi médical</h2>
          <p className="mt-1 text-sm leading-relaxed text-[#685b53]">
            Prépare un aperçu de tes symptômes et de tes repères pour en parler avec un·e professionnel·le.
          </p>
        </div>
        <MedicalReportModal />
        <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-[#736860]">
          <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#7F5C52]" aria-hidden="true" />
          Les jours non renseignés sont complétés par des exemples fictifs, signalés dans le document.
        </p>
      </section>

      <nav aria-label="Raccourcis du profil" className="mt-5">
        <ul className="space-y-2.5">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="treat-card treat-press flex min-h-16 items-center gap-3 p-3 hover:border-[#cda998] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#94524d]"
              >
                <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f4ebe4] text-xl">{item.emoji}</span>
                <span className="min-w-0 flex-1 text-sm font-extrabold text-[#45362f]">{item.label}</span>
                <ChevronRight size={17} className="shrink-0 text-[#68645F]" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <aside className="treat-card mt-5 border-[#ead4c7] bg-[#f6e8e1] p-4">
        <div className="flex items-start gap-3">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#94524d]" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-[#68554d]">
            Cette démo utilise des données fictives. Pour toute question médicale, adresse-toi à un·e professionnel·le de santé.
          </p>
        </div>
      </aside>

      <Link
        href="/offres"
        className="treat-card treat-press mt-5 flex min-h-14 items-center justify-between gap-3 border-[#e9d6aa] bg-[#fff5db] px-4 py-3 hover:border-[#d8be85] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#94524d]"
      >
        <span className="flex min-w-0 items-center gap-2 text-sm font-extrabold text-[#6E635B]">
          <Heart size={16} className="shrink-0 text-[#825C51]" aria-hidden="true" />
          <span>Découvrir les options Treat</span>
        </span>
        <ArrowUpRight size={17} className="shrink-0 text-[#6A645E]" aria-hidden="true" />
      </Link>
    </div>
  );
}
