"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { BottomNav } from "@/components/bottom-nav";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const showNav = !["/welcome", "/onboarding", "/connexion", "/inscription", "/profil/infos", "/offres", "/programme/choix", "/paiement"].some((path) => pathname === path || pathname.startsWith(`${path}/`));
  const overflowClass = pathname.startsWith("/onboarding") ? "overflow-visible" : "overflow-hidden";
  return <main className={`relative mx-auto min-h-[100dvh] max-w-md ${overflowClass} bg-[#fbf8f3] shadow-[0_8px_48px_rgba(71,59,52,0.12)]`}>
    <div className={`min-h-[100dvh] ${showNav ? "pb-28" : ""}`}>{children}</div>
    {showNav && <BottomNav />}
  </main>;
}
