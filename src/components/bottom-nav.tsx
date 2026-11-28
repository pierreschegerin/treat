"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookHeart, House, PersonStanding, Store, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Accueil", icon: House },
  { href: "/journal", label: "Journal", icon: BookHeart },
  { href: "/mouvement", label: "Mouvement", icon: PersonStanding },
  { href: "/shop", label: "Boutique", icon: Store },
  { href: "/profil", label: "Profil", icon: UserRound },
];

export function BottomNav() {
  const pathname = usePathname();
  return <nav aria-label="Navigation principale" className="fixed bottom-0 left-1/2 z-40 grid w-full max-w-md -translate-x-1/2 grid-cols-5 justify-items-center border-t border-[#ebe5dc] bg-[#fffdf9]/95 px-1.5 pt-2 backdrop-blur-xl safe-bottom">
    {items.map(({ href, label, icon: Icon }) => {
      const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
      return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn("flex w-full min-w-0 flex-col items-center gap-1 rounded-2xl px-0.5 py-1 text-[10px] font-semibold transition-colors", active ? "text-[#865448]" : "text-[#6d6862]")}>
        <span className={cn("grid size-8 place-items-center rounded-2xl", active && "bg-[#f5e8e3]")}><Icon size={18} strokeWidth={active ? 2.8 : 2.5} /></span>{label}
      </Link>;
    })}
  </nav>;
}
