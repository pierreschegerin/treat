"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Flower2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SignupPage() {
  const [name, setName] = useState("");
  const router = useRouter();
  return <div className="flex min-h-[100dvh] flex-col justify-center px-7"><Link href="/" className="mb-8 grid size-16 place-items-center rounded-[24px] bg-[#f3e7e2] text-[#845B4E]"><Flower2 size={28}/></Link><p className="text-xs font-bold uppercase tracking-[.17em] text-[#825C51]">Créer mon espace</p><h1 className="mt-2 text-[29px] font-semibold tracking-[-.04em] text-[#393A37]">Bienvenue, on commence doucement.</h1><p className="mt-2 text-sm leading-relaxed text-[#676460]">Quelques informations pour personnaliser ton expérience.</p><form onSubmit={(event) => { event.preventDefault(); router.push("/profil/infos"); }} className="mt-7 space-y-3"><Input value={name} onChange={(event) => setName(event.target.value)} required placeholder="Comment souhaites-tu qu'on t'appelle ?" className="h-12 rounded-2xl bg-white px-4"/><Input type="email" required placeholder="Ton adresse e-mail" className="h-12 rounded-2xl bg-white px-4"/><Input type="password" minLength={4} required placeholder="Choisis un mot de passe" className="h-12 rounded-2xl bg-white px-4"/><Button className="h-12 w-full rounded-2xl bg-[#9b6558] text-white">Continuer <ArrowRight size={15} className="ml-2"/></Button></form><p className="mt-5 text-center text-xs text-[#69645E]">Déjà un espace ? <Link href="/connexion" className="font-semibold text-[#865A4E]">Me connecter</Link></p><p className="mt-7 text-center text-xs leading-relaxed text-[#68635E]">Démo locale : aucune donnée n'est transmise ni sauvegardée.</p></div>;
}
