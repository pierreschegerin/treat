"use client";

import Link from "next/link";
import { HeartHandshake, House, Salad, Store, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Accueil", icon: House },
  { href: "/nutrition", label: "Assiette", icon: Salad, relatedPaths: ["/recettes", "/meal-plan"] },
  { href: "/mouvement", label: "Endo", accessibleLabel: "Endo — Endométriose", icon: HeartHandshake },
  { href: "/shop", label: "Boutique", icon: Store },
  { href: "/profil", label: "Profil", icon: UserRound },
];

export function getBottomNavIndex(pathname: string) {
  return items.findIndex(({ href, relatedPaths }) =>
    [href, ...(relatedPaths ?? [])].some((path) =>
      pathname === path || (path !== "/" && pathname.startsWith(`${path}/`)),
    ),
  );
}

export function BottomNav({ activeIndex }: { activeIndex: number }) {
  return <nav aria-label="Navigation principale" className="fixed bottom-0 left-1/2 z-40 grid w-full max-w-md -translate-x-1/2 grid-cols-5 justify-items-center border-t border-border bg-[#fff2d4] px-0 pt-2 safe-bottom">
    {items.map(({ href, label, accessibleLabel, icon: Icon }, index) => {
      const active = index === activeIndex;
      return <Link key={href} href={href} aria-label={accessibleLabel ?? label} aria-current={active ? "page" : undefined} className={cn("flex w-full min-w-0 flex-col items-center gap-1 rounded-2xl border-2 border-b-4 px-0 py-1 text-center text-[14px] leading-none font-semibold tracking-[-0.02em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#89574c] max-[380px]:text-[11px] max-[350px]:text-[10px]", active ? "border-border bg-button-surface text-primary" : "border-transparent text-[#6d6862]")}>
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-2xl", active && "bg-cream-shade")}><Icon size={22} strokeWidth={active ? 2.8 : 2.5} /></span>
        <span className="w-full whitespace-nowrap text-center">{label}</span>
      </Link>;
    })}
  </nav>;
}
