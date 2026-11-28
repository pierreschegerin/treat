import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TreatMascot } from "@/components/treat-mascot";
import { withBasePath } from "@/lib/assets";

export default function WelcomePage() {
  return <main className="flex min-h-[100dvh] flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[calc(env(safe-area-inset-top)+1.5rem)]">
    <div className="flex items-center gap-2"><Image src={withBasePath("/images/treat-icon-192.png")} alt="Logo Treat" width={42} height={42} className="rounded-xl"/><span className="text-xl font-bold tracking-tight text-[#76564E]">Treat</span></div>
    <div className="flex flex-1 flex-col items-center justify-center pb-5"><div className="mascot-float mb-6 rounded-[36px] bg-[#f1e2db] p-3"><TreatMascot expression={5} size={220}/></div><div className="relative max-w-sm rounded-[26px] bg-white p-5 text-center shadow-sm"><span className="absolute -top-2 left-1/2 size-4 -translate-x-1/2 rotate-45 bg-white"/><p className="relative text-base font-semibold leading-relaxed text-[#514842]">Coucou ! Moi, c’est ton compagnon Treat. Ensemble, on va comprendre ton corps et chercher des façons douces de mieux vivre ton quotidien.</p><p className="mt-2 flex items-center justify-center gap-1 text-xs text-[#6B635C]"><Heart size={12}/>Ici, on avance sans jugement.</p></div></div>
    <div className="space-y-3"><Link href="/onboarding" className="block"><Button className="h-14 w-full rounded-2xl border-2 border-[#875549] border-b-4 bg-[#a36f61] text-base font-bold text-white shadow-none hover:bg-[#965f52] active:translate-y-[2px] active:border-b-2">C’est parti ! <ArrowRight className="ml-2" size={18}/></Button></Link><Link href="/" className="block py-2 text-center text-sm font-semibold text-[#6B635C]">J’ai déjà un compte / Passer</Link></div>
  </main>;
}
