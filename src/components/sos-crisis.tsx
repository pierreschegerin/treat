"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HeartPulse, X } from "lucide-react";
import { TreatMascot } from "@/components/treat-mascot";
import { addDouceurPoints } from "@/lib/mascot-store";

const SESSION_DURATION = 60;
const BREATH_CYCLE_DURATION = 10;
const INHALE_DURATION = 4;

export function SosCrisis() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [rewardMessage, setRewardMessage] = useState("");
  const titleRef = useRef<HTMLHeadingElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const startedAt = useRef(0);
  const rewardGranted = useRef(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    startedAt.current = Date.now();
    rewardGranted.current = false;
    setElapsedSeconds(0);
    setRewardMessage("");
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    titleRef.current?.focus();

    const timer = window.setInterval(() => {
      const elapsed = Math.min(SESSION_DURATION, (Date.now() - startedAt.current) / 1000);
      setElapsedSeconds(elapsed);
      if (elapsed >= SESSION_DURATION) {
        window.clearInterval(timer);
        if (!rewardGranted.current) {
          rewardGranted.current = true;
          setRewardMessage(addDouceurPoints(30) === null
            ? "Cycle terminé. Les pièces n’ont pas pu être ajoutées."
            : "Cycle terminé · +30 pièces");
        }
      }
    }, 100);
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

  const secondsLeft = Math.max(0, SESSION_DURATION - Math.floor(elapsedSeconds));
  const isComplete = secondsLeft === 0;
  const breathElapsed = elapsedSeconds % BREATH_CYCLE_DURATION;
  const breathingIn = breathElapsed < INHALE_DURATION;
  const phaseDuration = breathingIn ? INHALE_DURATION : BREATH_CYCLE_DURATION - INHALE_DURATION;
  const phaseElapsed = isComplete ? phaseDuration : breathingIn ? breathElapsed : breathElapsed - INHALE_DURATION;
  const phaseSecondsLeft = Math.max(0, Math.ceil(phaseDuration - phaseElapsed));
  const sessionProgress = Math.min(1, elapsedSeconds / SESSION_DURATION);
  const phaseLabel = isComplete ? "Cycle terminé" : breathingIn ? "Inspire" : "Expire";
  const ringCircumference = 2 * Math.PI * 132;
  const timerText = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;

  return <>
    <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" style={{ fontFamily: "Arial, Helvetica, sans-serif", fontSize: "14px", fontWeight: 800, letterSpacing: "-.035em", lineHeight: 1.1 }} className="treat-card treat-press flex min-h-11 shrink-0 items-center gap-1.5 pl-2 pr-4 text-[13px] min-[380px]:text-sm leading-tight font-extrabold tracking-[-.035em] text-[#824b42] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e5e50] focus-visible:ring-offset-2">
      <span className="grid size-7 shrink-0 place-items-center rounded-xl bg-[#f4e6e1] text-[#89574c]" aria-hidden="true"><HeartPulse size={14}/></span>SOS Crise
    </button>
    {mounted && open && createPortal(
      <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#fbf8f3] text-[#453d38]" role="presentation">
        <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="sos-title" className="mx-auto flex min-h-[100dvh] w-full max-w-lg flex-col px-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] pt-[calc(env(safe-area-inset-top)+1rem)]">
          <header className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#89574c]"><HeartPulse size={18}/><span>Mode SOS Crise</span></div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fermer le mode SOS" className="grid size-10 place-items-center rounded-full bg-white text-[#665a54] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e5e50]"><X size={19}/></button>
          </header>

          <div className="flex flex-1 flex-col items-center justify-center py-3">
            <div className="text-center">
              <h1 id="sos-title" ref={titleRef} tabIndex={-1} className="text-[24px] font-extrabold tracking-[-.04em] text-[#463b36] outline-none">On traverse la prochaine minute</h1>
              <p className="mt-1.5 text-[13px] leading-snug text-[#71645d]">Le minuteur démarre maintenant. Tu peux simplement suivre la respiration.</p>
            </div>

            <div className="mt-2 flex items-center justify-center gap-2" aria-hidden="true"><TreatMascot expression={0} size={46}/><span className="max-w-36 text-left text-[11px] leading-snug text-[#75665e]">Je reste avec toi, à ton rythme.</span></div>

            <div className="mt-1 flex flex-col items-center">
              <span className="text-[11px] font-semibold text-[#796d66]">Temps restant</span>
              <p role="timer" aria-live="off" aria-label={`${secondsLeft} secondes restantes`} className="text-[clamp(3.25rem,15vw,5rem)] font-extrabold leading-none tracking-[-.065em] tabular-nums text-[#51413b]">{isComplete ? "0:00" : timerText}</p>
            </div>

            <div className="sos-breath-progress relative mt-1 grid shrink-0 place-items-center">
              <svg className="absolute inset-0 size-full -rotate-90" viewBox="0 0 288 288" aria-hidden="true">
                <circle cx="144" cy="144" r="132" fill="none" stroke="#eadbd3" strokeWidth="12" />
                <circle cx="144" cy="144" r="132" fill="none" stroke="#a97162" strokeWidth="12" strokeLinecap="round" strokeDasharray={ringCircumference} strokeDashoffset={ringCircumference * (1 - sessionProgress)} className="sos-progress-circle" />
              </svg>
              <div className="flex flex-col items-center text-center">
                <span className="text-[17px] font-bold text-[#6d554c]">{phaseLabel}</span>
                <span role="timer" aria-live="off" aria-label={isComplete ? "Cycle terminé" : `${phaseSecondsLeft} secondes pour ${breathingIn ? "inspirer" : "expirer"}`} className="mt-0.5 text-[clamp(3.5rem,17vw,5.25rem)] font-extrabold leading-[.92] tracking-[-.07em] tabular-nums text-[#51413b]">{isComplete ? "✓" : phaseSecondsLeft}</span>
                {!isComplete && <span className="mt-1 text-[13px] font-semibold text-[#786963]">{phaseSecondsLeft > 1 ? "secondes" : "seconde"}</span>}
              </div>
            </div>

            <p className="mt-1 text-[11px] font-medium text-[#796d66]">Inspire 4 s · expire 6 s · sans forcer</p>
            <p role="status" aria-live="polite" className="mt-1 min-h-5 text-center text-xs font-bold text-[#63715d]">{rewardMessage}</p>
          </div>

          <p className="pb-1 text-center text-[10px] leading-snug text-[#7a6e67]">Si la douleur est nouvelle, très intense ou inquiétante, contacte un·e professionnel·le de santé.</p>
        </section>
      </div>,
      document.body,
    )}
  </>;
}
