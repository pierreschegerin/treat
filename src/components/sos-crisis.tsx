"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ArrowLeft, Bed, HeartHandshake, HeartPulse, Pause, Play, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { DouceurCoin } from "@/components/coin-ui";
import { MascotAvatar } from "@/components/mascot-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { addDouceurPoints } from "@/lib/mascot-store";
import { useMascotCelebration } from "@/lib/use-mascot-celebration";

const SESSION_MS = 60_000;
const INHALE_MS = 4_000;
const EXHALE_MS = 6_000;
const CYCLE_MS = INHALE_MS + EXHALE_MS;
const CARE_POINTS = 15;

function BreathingExercise() {
  const [elapsed, setElapsed] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [completionMessage, setCompletionMessage] = useState("");
  const sessionRewardGranted = useRef(false);
  const { celebration, celebrate, reset: resetCelebration } = useMascotCelebration();

  const finish = useCallback(() => {
    setElapsed(SESSION_MS);
    setStartedAt(null);
    celebrate();
    if (sessionRewardGranted.current) {
      setCompletionMessage("Minute terminée. Prends ton temps.");
      return;
    }

    sessionRewardGranted.current = addDouceurPoints(30) !== null;
    setCompletionMessage(sessionRewardGranted.current
      ? "Une minute pour toi · +30 Points de Douceur"
      : "Minute terminée. Les points n’ont pas pu être ajoutés.");
  }, [celebrate]);

  useEffect(() => {
    if (startedAt === null) return;
    const tick = window.setInterval(() => {
      const nextElapsed = performance.now() - startedAt;
      if (nextElapsed >= SESSION_MS) {
        window.clearInterval(tick);
        finish();
      } else {
        setElapsed(nextElapsed);
      }
    }, 50);
    return () => window.clearInterval(tick);
  }, [startedAt, finish]);

  const isRunning = startedAt !== null;
  const isComplete = elapsed === SESSION_MS;
  const isPaused = !isRunning && elapsed > 0 && !isComplete;
  const cycleElapsed = elapsed % CYCLE_MS;
  const inhaling = cycleElapsed < INHALE_MS;
  const phaseRemaining = Math.ceil(((inhaling ? INHALE_MS : CYCLE_MS) - cycleElapsed) / 1000);
  const phaseProgress = isComplete ? 0 : inhaling ? cycleElapsed / INHALE_MS : (CYCLE_MS - cycleElapsed) / EXHALE_MS;
  const secondsLeft = Math.ceil((SESSION_MS - elapsed) / 1000);
  const phaseLabel = isComplete ? "Minute terminée" : inhaling ? "Inspire doucement…" : "Expire lentement…";
  const encouragement = isComplete ? "On prend encore un instant, si tu veux."
    : isPaused ? "On reprend quand tu veux."
    : elapsed >= 50_000 ? "Dernières secondes, relâche les épaules…"
    : elapsed >= 20_000 ? "Tu gères super bien…"
    : isRunning ? "Je respire avec toi…"
    : "Je suis là, à ton rythme.";

  function reset() {
    resetCelebration();
    setStartedAt(null);
    setElapsed(0);
    setCompletionMessage("");
  }

  function toggleBreathing() {
    if (startedAt !== null) {
      const pausedAt = performance.now() - startedAt;
      if (pausedAt >= SESSION_MS) {
        finish();
      } else {
        setElapsed(pausedAt);
        setStartedAt(null);
      }
      return;
    }

    if (isComplete) reset();
    setStartedAt(performance.now() - (isComplete ? 0 : elapsed));
  }

  return (
    <>
      <section aria-labelledby="sos-breath-heading" className="treat-card flex flex-col items-center gap-4 rounded-3xl p-4 min-[375px]:p-5">
        <div className="text-center">
          <h2 id="sos-breath-heading" className="text-xl font-extrabold tracking-tight">Respiration guidée</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Inspire 4 s · Expire 6 s · Sans forcer</p>
        </div>

        <MascotAvatar mood="zen" size={84} lift={-6 * phaseProgress} celebration={celebration} plain decorative eager />

        <div data-phase={isComplete ? "complete" : inhaling ? "inhale" : "exhale"} className="sos-breath-ring relative grid aspect-square w-full max-w-64 place-items-center rounded-full border-4 border-b-8 shadow-[0_8px_18px_#765a4b1a]">
          <svg className="pointer-events-none absolute inset-0 size-full -rotate-90" viewBox="0 0 248 248" aria-hidden="true">
            <circle cx="124" cy="124" r="109" fill="none" strokeWidth="12" className="sos-breath-track" />
            <circle cx="124" cy="124" r="109" fill="none" pathLength="100" strokeWidth="12" strokeLinecap="round"
              strokeDasharray="100 100" strokeDashoffset={100 * (1 - phaseProgress)} opacity={phaseProgress > 0 ? 1 : 0} className="sos-breath-arc" />
          </svg>
          <div className="relative flex w-2/3 flex-col items-center gap-1 text-center">
            <p aria-live="polite" aria-atomic="true" className="sos-breath-instruction text-xl leading-tight font-extrabold min-[375px]:text-2xl">
              {phaseLabel}
              {isPaused && <span className="sr-only"> · En pause</span>}
            </p>
            <span role="timer" aria-label={`${secondsLeft} secondes restantes`} className="text-4xl leading-none font-extrabold tracking-tight tabular-nums">
              00:{String(secondsLeft).padStart(2, "0")}
            </span>
            <span role="timer" aria-label={isComplete ? "Six cycles terminés" : `${phaseRemaining} secondes dans cette phase`} className="sos-breath-instruction text-sm font-bold tabular-nums">
              {isComplete ? "6 cycles terminés" : `${phaseRemaining} s`}
            </span>
          </div>
        </div>

        <div className="flex w-full flex-col gap-1.5">
          <span id="sos-minute-progress-label" className="text-xs font-semibold text-muted-foreground">Progression de la minute</span>
          <div role="progressbar" aria-labelledby="sos-minute-progress-label" aria-valuemax={60} aria-valuenow={Math.floor(elapsed / 1000)} className="h-2 overflow-hidden rounded-full bg-accent">
            <div className="h-full origin-left rounded-full bg-primary/70" style={{ transform: `scaleX(${elapsed / SESSION_MS})` }} />
          </div>
        </div>

        <div className="flex w-full flex-col items-center gap-1">
          <Button type="button" onClick={toggleBreathing} className="treat-press h-auto min-h-13 w-full touch-manipulation gap-2 rounded-2xl border-2 border-b-4 border-[#713c39] bg-[#94524d] px-3 py-2 whitespace-normal text-white hover:bg-[#894a45] active:not-aria-[haspopup]:translate-y-[2px] motion-reduce:active:translate-y-0">
            {isRunning ? <Pause data-icon="inline-start" aria-hidden="true" /> : <Play data-icon="inline-start" aria-hidden="true" />}
            <span className="text-base leading-tight font-extrabold tracking-tight min-[375px]:text-lg">
              {isRunning ? "Mettre en pause" : isPaused ? "Reprendre la respiration" : isComplete ? "Refaire une minute" : "Démarrer la respiration"}
            </span>
          </Button>
          <Button type="button" variant="ghost" onClick={reset} disabled={!isRunning && elapsed === 0} className="h-11 touch-manipulation rounded-2xl text-muted-foreground">
            <RotateCcw data-icon="inline-start" aria-hidden="true" />
            <span className="text-sm font-bold">Réinitialiser</span>
          </Button>
        </div>
        <div role="status" className={completionMessage ? "text-center text-sm font-bold text-secondary-foreground" : "sr-only"}>
          {completionMessage}
        </div>
      </section>

      <p className="rounded-2xl border border-border bg-card px-3 py-2 text-sm leading-snug font-semibold text-muted-foreground">{encouragement}</p>
    </>
  );
}

function ExpressCare() {
  const [careStatus, setCareStatus] = useState<"idle" | "granted" | "error">("idle");
  const careRewardGranted = useRef(false);
  const { celebration, celebrate } = useMascotCelebration();

  function confirmCare() {
    if (careRewardGranted.current) return;
    careRewardGranted.current = addDouceurPoints(CARE_POINTS) !== null;
    setCareStatus(careRewardGranted.current ? "granted" : "error");
    if (careRewardGranted.current) celebrate();
  }

  return (
    <section aria-labelledby="sos-care-heading" className="flex flex-col gap-3">
      <h2 id="sos-care-heading" className="text-xl font-extrabold tracking-tight">Gestes de soulagement</h2>
      <article className="treat-card flex flex-col gap-2 rounded-2xl p-4">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
            <Bed size={19} aria-hidden="true" />
          </span>
          <h3 className="text-base leading-tight font-extrabold">Posture genoux-poitrine · 2 min</h3>
        </div>
        <p className="text-sm leading-snug text-muted-foreground">Sur le dos, ramène doucement tes genoux vers ta poitrine.</p>
      </article>
      <Button type="button" variant="secondary" onClick={confirmCare} aria-disabled={careStatus === "granted"}
        className="treat-press h-auto min-h-14 w-full touch-manipulation justify-start gap-3 rounded-2xl border-2 border-b-4 border-[#c9d8c8] bg-secondary p-4 text-left whitespace-normal text-secondary-foreground aria-disabled:cursor-default aria-disabled:active:translate-y-0">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-card">
          {careStatus === "granted"
            ? <MascotAvatar mood="love" size={34} celebration={celebration} plain decorative />
            : <HeartHandshake aria-hidden="true" />}
        </span>
        <span className="flex min-w-0 flex-col gap-1 text-base leading-tight font-extrabold">
          {careStatus === "granted" ? "Soin enregistré" : "J’ai posé ma bouillotte / pris soin de moi"}
          <span className="inline-flex items-center gap-1 text-xs font-bold"><DouceurCoin size={19} />+{CARE_POINTS} Douceur</span>
        </span>
      </Button>
      <div role="status" className={careStatus === "idle" ? "sr-only" : "px-2 text-sm font-semibold text-secondary-foreground"}>
        {careStatus === "granted" && "Ce geste compte. Tu as gagné 15 Points de Douceur."}
        {careStatus === "error" && "Les points n’ont pas pu être ajoutés. Tu peux réessayer."}
      </div>
    </section>
  );
}

export function SosCrisis() {
  const titleRef = useRef<HTMLHeadingElement>(null);

  return (
    <Dialog.Root>
      <Dialog.Trigger className="treat-card treat-press flex min-h-11 shrink-0 touch-manipulation items-center gap-1.5 pr-4 pl-2 text-[#824b42] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
        <span className="grid size-7 shrink-0 place-items-center rounded-xl bg-accent text-primary" aria-hidden="true"><HeartPulse size={14} /></span>
        <span className="text-sm leading-tight font-extrabold tracking-tight">SOS Crise</span>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Viewport className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain bg-background">
          <Dialog.Popup initialFocus={titleRef} className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-5 px-4 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] pt-[calc(env(safe-area-inset-top)+1rem)] outline-none min-[375px]:px-5">
            <header className="flex items-center gap-3">
              <Dialog.Close render={<Button variant="outline" size="icon-lg" />}
                aria-label="Fermer le mode SOS" className="treat-press size-12 touch-manipulation rounded-2xl border-2 border-b-4 border-[#e8dacd] bg-button-surface text-primary">
                <ArrowLeft className="size-5" aria-hidden="true" />
              </Dialog.Close>
              <div className="flex min-w-0 flex-col items-start gap-1">
                <Dialog.Title render={<h1 />} ref={titleRef} tabIndex={-1} className="text-xl leading-tight font-extrabold tracking-tight outline-none">
                  Mode SOS Crise
                </Dialog.Title>
                <Badge variant="secondary" className="h-auto border-border bg-accent px-2 py-0.5 whitespace-normal text-accent-foreground">Protocole express · 1 min</Badge>
              </div>
            </header>

            <BreathingExercise />
            <ExpressCare />

            <p className="px-1 text-xs leading-snug text-muted-foreground">Si la douleur est nouvelle, très intense ou inquiétante, contacte un·e professionnel·le de santé.</p>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
