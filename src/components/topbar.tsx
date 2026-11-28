import Link from "next/link";
import { ChevronLeft, Flower2 } from "lucide-react";

export function Topbar({ title, back = "/", subtitle }: { title: string; back?: string; subtitle?: string }) {
  return <header className="flex items-center gap-3 px-5 pb-4 pt-[calc(env(safe-area-inset-top)+1rem)]">
    <Link href={back} aria-label="Retour" className="tactile grid size-11 shrink-0 place-items-center rounded-2xl bg-button-surface text-[#68645F] shadow-sm"><ChevronLeft size={22} /></Link>
    <div className="min-w-0 flex-1"><p className="truncate text-base font-bold text-[#494742]">{title}</p>{subtitle && <p className="truncate text-sm font-semibold text-[#69645E]">{subtitle}</p>}</div>
    <Link href="/" aria-label="Accueil Treat" className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f3e7e2] text-[#855A4E]"><Flower2 size={18} /></Link>
  </header>;
}
