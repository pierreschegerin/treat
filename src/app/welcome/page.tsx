import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MascotAvatar } from "@/components/mascot-avatar";
import { TreatWaves } from "@/components/treat-waves";

export default function WelcomePage() {
  return (
    <div className="relative isolate mx-auto flex bg-background min-h-dvh flex-col overflow-hidden px-6 pt-[calc(env(safe-area-inset-top)+2rem)] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center">
      <TreatWaves corner="top" />
      <TreatWaves />
      <div className="flex flex-1 flex-col items-center justify-center gap-5 py-8">
        <MascotAvatar mood="love" size="min(100%, 250px)" plain decorative eager />
        <h1 className="max-w-[23ch] text-[28px] leading-[34px] font-bold">Prendre soin de toi, à ton rythme</h1>
        <p className="max-w-[34ch] text-base leading-relaxed">
          Coucou ! Moi, c’est Treaty, ton compagnon Treat. Ensemble, on va comprendre ton corps et chercher des façons douces de mieux vivre ton quotidien.
        </p>
        <p className="text-base font-medium text-coral-ink">Ici, on avance sans jugement.</p>
      </div>
      <div className="mx-auto flex w-full max-w-xs flex-col gap-2 pb-3">
        <Link href="/onboarding" className="treat-primary min-h-14">
          C’est parti ! <ArrowRight size={18} aria-hidden="true"/>
        </Link>
        <Link href="/connexion" className="grid min-h-11 place-items-center text-sm font-bold text-primary underline underline-offset-4">J’ai déjà un compte</Link>
        <Link href="/" className="grid min-h-11 place-items-center text-sm font-semibold text-muted-foreground">Passer</Link>
      </div>
    </div>
  );
}
