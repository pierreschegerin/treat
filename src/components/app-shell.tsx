"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { BottomNav, getBottomNavIndex } from "@/components/bottom-nav";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const showNav = !["/welcome", "/onboarding", "/connexion", "/inscription", "/profil/infos", "/offres", "/programme/choix", "/programme/modules", "/paiement"].some((path) => pathname === path || pathname.startsWith(`${path}/`));
  const activeIndex = showNav ? getBottomNavIndex(pathname) : -1;
  const programmeLesson = pathname.startsWith("/programme/modules/");
  const clipOverflow = pathname === "/" || pathname === "/programme" || pathname === "/programme/" || programmeLesson;
  const overflowClass = pathname.startsWith("/onboarding") ? "overflow-visible" : clipOverflow ? "overflow-clip" : "overflow-hidden";
  const contentRef = useRef<HTMLDivElement>(null);
  const previousIndex = useRef(activeIndex);

  useLayoutEffect(() => {
    const from = previousIndex.current;
    previousIndex.current = activeIndex;
    const content = contentRef.current;
    if (!content || from < 0 || activeIndex < 0 || from === activeIndex) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const offset = Math.sign(activeIndex - from) * 24;
    const animation = content.animate(
      [
        { opacity: 0.45, transform: `translateX(${offset}px)` },
        { opacity: 1, transform: "none" },
      ],
      { duration: 280, easing: "cubic-bezier(.2,.75,.3,1)" },
    );

    return () => animation.cancel();
  }, [activeIndex, pathname]);

  return <main className={`relative mx-auto min-h-[100dvh] max-w-md ${overflowClass} ${programmeLesson ? "bg-treat-paper" : "bg-background"} shadow-[0_8px_48px_rgba(71,59,52,0.12)]`}>
    <div ref={contentRef} className={`min-h-[100dvh] ${showNav ? "pb-28" : ""}`}>{children}</div>
    {showNav && <BottomNav activeIndex={activeIndex} />}
  </main>;
}
