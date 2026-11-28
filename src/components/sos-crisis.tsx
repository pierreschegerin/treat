"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HeartPulse, X } from "lucide-react";
import { TreatMascot } from "@/components/treat-mascot";
import { addDouceurPoints } from "@/lib/mascot-store";

const SOS_CARE_KEY = "treat-sos-care-v1";

export function SosCrisis() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [careLogged, setCareLogged] = useState(false);
  const [careStatus, setCareStatus] = useState("");
  const titleRef = useRef<HTMLHeadingElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const startedAt = useRef(0);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    startedAt.current = Date.now();
    setSecondsLeft(60);
    setCareLogged(false);
    setCareStatus("");
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    titleRef.current?.focus();

    const timer = window.setInterval(() => {
      const remaining = Math.max(0, 60 - Math.floor((Date.now() - startedAt.current) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) window.clearInterval(timer);
    }, 250);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>("button:not([disabled])");
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === titleRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [open]);

  const elapsed = 60 - secondsLeft;
  const breathingIn = elapsed % 10 < 4;
  const timerText = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;

  function logCare() {
    if (careLogged) return;
    const newBalance = addDouceurPoints(15);
    try {
      const raw = window.localStorage.getItem(SOS_CARE_KEY);
      const saved = raw ? JSON.parse(raw) as { points?: number; sessions?: number } : {};
      window.localStorage.setItem(SOS_CARE_KEY, JSON.stringify({
        points: (typeof saved.points === "number" ? saved.points : 0) + 15,
        sessions: (typeof saved.sessions === "number" ? saved.sessions : 0) + 1,
        lastCareAt: new Date().toISOString(),
      }));
      window.dispatchEvent(new Event("treat-sos-care-change"));
    } catch { /* The care action can still be acknowledged if storage is unavailable. */ }
    setCareLogged(true);
    setCareStatus(newBalance === null
      ? "Geste noté pour cette session. Le solde local est indisponible."
      : `Geste enregistré · +15 Douceur · solde : ${newBalance} points.`);
  }

  return <>
    <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className="flex min-h-10 shrink-0 items-center gap-1 rounded-full border border-[#d48f7f] bg-[#f3dcd5] px-1.5 text-[11px] font-extrabold text-[#824b42] transition-colors hover:bg-[#efd0c6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e5e50] focus-visible:ring-offset-2">
      <HeartPulse size={14} aria-hidden="true"/>SOS Crise
    </button>
    {mounted && open && createPortal(
      <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#fbf8f3] text-[#453d38]" role="presentation">
        <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="sos-title" className="mx-auto flex min-h-[100dvh] w-full max-w-lg flex-col px-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] pt-[calc(env(safe-area-inset-top)+1rem)]">
          <header className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#89574c]"><HeartPulse size={18}/><span>Mode SOS Crise</span></div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fermer le mode SOS" className="grid size-10 place-items-center rounded-full bg-white text-[#665a54] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e5e50]"><X size={19}/></button>
          </header>

          <div className="flex flex-1 flex-col justify-center py-3">
            <div className="text-center">
              <h1 id="sos-title" ref={titleRef} tabIndex={-1} className="text-[24px] font-extrabold tracking-[-.04em] text-[#463b36] outline-none">On traverse la prochaine minute</h1>
              <p className="mt-1.5 text-[13px] leading-snug text-[#71645d]">Installe-toi comme tu peux. Tu peux aussi simplement regarder le cercle.</p>
            </div>

            <div className="mt-3 flex items-center justify-center gap-2" aria-hidden="true"><TreatMascot expression={0} size={58}/><span className="max-w-32 text-left text-[11px] leading-snug text-[#75665e]">Je reste avec toi, sans rien te demander.</span></div>

            <div className="mt-2 flex flex-col items-center">
              <div className={`sos-breath-circle ${secondsLeft > 0 ? "sos-breathing" : ""}`} aria-hidden="true"><span className="text-[11px] font-bold text-[#805b51]">{secondsLeft > 0 ? breathingIn ? "Inspire" : "Expire" : "À ton rythme"}</span></div>
              <p role="timer" aria-live="off" aria-label={`${secondsLeft} secondes restantes`} className="mt-1.5 text-sm font-bold tabular-nums text-[#6a5c56]">{secondsLeft > 0 ? timerText : "Minute terminée"}</p>
              <p className="mt-0.5 text-[11px] text-[#796d66]">4 s inspire · 6 s expire · sans forcer</p>
            </div>

            <section className="mt-4 rounded-3xl border border-[#e9ddd2] bg-white p-3.5" aria-labelledby="sos-posture-title">
              <div className="flex items-start gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-[#e8eee4] text-lg" aria-hidden="true">🧸</span><div><h2 id="sos-posture-title" className="text-[13px] font-extrabold text-[#50443e]">Une position de repos</h2><p className="mt-1 text-[13px] leading-snug text-[#6f625b]">Essaie la posture de l’enfant ou genoux ramenés vers la poitrine pendant 2 minutes, uniquement si c’est confortable. Tu peux changer ou t’arrêter à tout moment.</p></div></div>
            </section>

            <div className="sos-actions sticky bottom-0 z-10 -mx-1 mt-auto bg-[#fbf8f3] px-1 pt-3 pb-1">
              <button type="button" onClick={logCare} disabled={careLogged} className="flex min-h-14 w-full items-center justify-center rounded-2xl border-2 border-b-4 border-[#a96658] bg-[#c87868] px-4 text-center text-sm font-extrabold text-white transition-colors hover:bg-[#b96c5e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#89574c] focus-visible:ring-offset-2 disabled:cursor-default disabled:border-[#9e9e88] disabled:bg-[#89977e]">
                {careLogged ? "Soin noté · +15 Douceur" : "J’ai posé ma bouillotte · +15 Douceur"}
              </button>
              <p role="status" className="mt-2 min-h-5 text-center text-xs font-semibold text-[#63715d]">{careLogged ? careStatus : "Un seul appui suffit pour noter ce geste."}</p>
            </div>
          </div>

          <p className="pb-1 text-center text-[10px] leading-snug text-[#7a6e67]">Si la douleur est nouvelle, très intense ou inquiétante, contacte un·e professionnel·le de santé.</p>
        </section>
      </div>,
      document.body,
    )}
  </>;
}
