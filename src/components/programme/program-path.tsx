"use client";

import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import {
  ArrowDown, BookOpen, CalendarDays, Check, ChevronRight, CircleHelp, Flame, Footprints, Gamepad2,
  LockKeyhole, MapPinned, NotebookPen, Star, Trophy, X,
} from "lucide-react";
import { CoinBalance, DouceurCoin, RewardBadge } from "@/components/coin-ui";
import { FloatingSparkles } from "@/components/floating-sparkles";
import { MascotAvatar } from "@/components/mascot-avatar";
import { claimProgramReward, earnedModuleReward, moduleCompleted, moduleRewardAmount, rewardAvailable, useProgramActions } from "@/lib/program-progress";
import type { ModuleId, ProgramBlock, ProgramModule, ProgramReward, ProgramWeek } from "@/data/programData";
import styles from "./programme.module.css";

type PathModule = Omit<ProgramModule, "steps">;
type PathWeek = Omit<ProgramWeek, "modules"> & { modules: PathModule[] };
export type ProgramPathBlock = Omit<ProgramBlock, "weeks"> & { weeks: PathWeek[] };
type Overlay = { type: "module"; module: PathModule } | { type: "signal"; week: PathWeek; block: ProgramPathBlock };

const Lesson = lazy(() => import("./program-lesson").then(({ ProgramLesson }) => ({ default: ProgramLesson })));
const moduleIcons = {
  body: MapPinned, quiz: CircleHelp, journal: NotebookPen, cards: BookOpen, game: Gamepad2, cycle: CalendarDays, plan: Footprints,
};
const twists = [0, 19, 0, -18, 0];

function theme(block: ProgramPathBlock): CSSProperties {
  return { "--chapter-accent": block.color, "--chapter-paper": block.light, "--chapter-ink": block.dark } as CSSProperties;
}

export function ProgramPath({ blocks, onChangeOffer }: {
  blocks: ProgramPathBlock[];
  onChangeOffer?: (trigger: HTMLButtonElement) => void;
}) {
  const actions = useProgramActions();
  const sequence = blocks.flatMap(({ weeks }) => weeks.flatMap(({ modules }) => modules.map(({ id }) => id)));
  const next = sequence.find((id) => !moduleCompleted(id, actions));
  const [currentWeek, setCurrentWeek] = useState(1);
  const [showJump, setShowJump] = useState(false);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [resumeAt, setResumeAt] = useState<ModuleId>();
  const [rewardMessage, setRewardMessage] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const returnFocus = useRef<HTMLElement>(null);
  const activeBlock = blocks.find(({ weeks }) => weeks.some(({ number }) => number === currentWeek)) ?? blocks[0];
  const activeWeek = activeBlock.weeks.find(({ number }) => number === currentWeek) ?? activeBlock.weeks[0];

  useEffect(() => {
    if (!root.current || !header.current) return;
    const container = root.current;
    const pinned = header.current;
    const sections = [...container.querySelectorAll<HTMLElement>("[data-week]")];
    const nextLevel = next ? document.getElementById(`niveau-${next}`) : null;
    let frame = 0;

    function measure() {
      frame = 0;
      const headerBottom = pinned.getBoundingClientRect().bottom;
      container.style.setProperty("--programme-header", `${pinned.offsetHeight}px`);
      const current = sections.findLast((section) => section.getBoundingClientRect().top <= headerBottom + 44);
      setCurrentWeek(Number(current?.dataset.week ?? 1));
      const position = nextLevel?.getBoundingClientRect();
      setShowJump(Boolean(position && (position.top < headerBottom + 20 || position.bottom > window.innerHeight - 105)));
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(measure);
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(pinned);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.cancelAnimationFrame(frame);
    };
  }, [next]);

  function openOverlay(item: Overlay, trigger: HTMLElement | null) {
    returnFocus.current = trigger;
    setOverlay(item);
  }

  useEffect(() => {
    if (!resumeAt) return;
    const frame = window.requestAnimationFrame(() => {
      focusLevel(resumeAt);
      setResumeAt(undefined);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [resumeAt]);

  function continuePath(id?: ModuleId) {
    setOverlay(null);
    if (id) setResumeAt(id);
  }

  return (
    <div ref={root} className={`${styles.path} relative isolate bg-background`}>
      <header ref={header} className={`${styles.sticky} z-30 bg-background px-5`}>
        <div className={styles.masthead}>
          <h1 id="programme-title" tabIndex={-1}>Programme</h1>
          <CoinBalance />
        </div>
        <div className={styles.status}>
          <span className="flex min-w-0 items-center gap-1">
            <Flame size={16} aria-hidden="true" />
            <span>2 jours de série</span>
          </span>
          {onChangeOffer && (
            <button
              type="button"
              className="ml-auto rounded-lg px-2 py-1 text-[11px] font-bold text-[#89574c] underline decoration-[#d7a49a] underline-offset-2 transition-colors hover:bg-[#f7efe1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#89574c]"
              onClick={(event) => onChangeOffer(event.currentTarget)}
            >
              Changer d’offre / Re-verrouiller
            </button>
          )}
        </div>
        <div className={styles.banner + " rounded-3xl"}>
          <p>Chapitre {activeBlock.number} · Semaine {activeWeek.number}</p>
          <h2>{activeWeek.title}</h2>
          <button
            className={styles.bannerTrigger}
            type="button"
            aria-haspopup="dialog"
            aria-label={'Signal pédagogique de la semaine ' + activeWeek.number}
            onClick={(event) => openOverlay({ type: "signal", week: activeWeek, block: activeBlock }, event.currentTarget)}
          />
        </div>
      </header>

      {blocks.map((block) => (
        <section key={block.number} style={theme(block)} aria-labelledby={`chapitre-${block.number}`} className={`${styles.block} px-5`}>
          <h2 id={`chapitre-${block.number}`} className={styles.blockHeading}>{block.title}</h2>
          {block.weeks.map((week) => {
            const explored = week.modules.filter(({ id }) => moduleCompleted(id, actions)).length;
            const mastery = Math.floor(explored * 3 / week.modules.length);
            const reward = week.reward;
            const mirror = week.number % 2 === 0 ? -1 : 1;
            const steps = week.modules.flatMap((module): (PathModule | ProgramReward)[] => reward?.after === module.id ? [module, reward] : [module]);

            return (
              <section key={week.number} data-week={week.number} aria-labelledby={`semaine-${week.number}`} className={styles.week}>
                <h3 id={`semaine-${week.number}`} className={styles.weekHeading}>
                  <span>Semaine {week.number}</span> {week.title}
                </h3>
                <div className={styles.trail}>
                  <div className={styles.guide} style={{ "--guide-x": mirror > 0 ? "17%" : "83%" } as CSSProperties}>
                    <div className={styles.guideHalo}>
                      <MascotAvatar mood={week.mascot} size="100%" plain decorative eager={week.number === 1} className="mascot-float" />
                    </div>
                    <span className={styles.stars} aria-label={`${mastery} étoiles de maîtrise sur 3`} role="img">
                      {[0, 1, 2].map((index) => <Star key={index} size={15} data-filled={index < mastery} aria-hidden="true" />)}
                    </span>
                  </div>
                  <ol>
                    {steps.map((step, index) => {
                      const offset = mirror * twists[index];
                      const future = index + 1 < steps.length;
                      const nextOffset = future ? mirror * twists[index + 1] : offset;
                      const centerLabelLeft = index === 2 ? mirror > 0 : mirror < 0;
                      const labelLeft = offset > 0 || (offset === 0 && centerLabelLeft);
                      return (
                        <li key={step.id} className={styles.stop} data-label-side={labelLeft ? "left" : "right"}
                          style={{ "--stop-x": `${50 + offset}%`, "--turn": `${nextOffset - offset}%` } as CSSProperties}>
                          {future && <span className={styles.connector} data-left={nextOffset < offset} aria-hidden="true" />}
                          {"amount" in step ? (
                            <RewardStop reward={step} sequence={sequence} actions={actions} announce={setRewardMessage} />
                          ) : (
                            <ModuleStop module={step} earned={earnedModuleReward(step.id, actions)} state={moduleCompleted(step.id, actions) ? "done" : step.id === next ? "current" : "future"}
                              onOpen={() => openOverlay({ type: "module", module: step }, document.getElementById(`niveau-${step.id}`))} />
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </section>
            );
          })}
        </section>
      ))}

      <div role="status" className={styles.rewardStatus} data-visible={Boolean(rewardMessage)}>
        {rewardMessage}
        {rewardMessage && <button type="button" aria-label="Fermer le message" onClick={() => setRewardMessage("")}><X size={17} aria-hidden="true" /></button>}
      </div>
      {next && showJump && (
        <button type="button" className={styles.jump} onClick={() => next && focusLevel(next)} aria-label="Revenir à mon prochain module">
          <ArrowDown size={20} aria-hidden="true" />
        </button>
      )}

      <Dialog.Root open={Boolean(overlay)} onOpenChange={(open) => { if (!open) setOverlay(null); }}>
        {overlay && <Dialog.Portal>
          <Dialog.Backdrop className={styles.backdrop} />
          <Dialog.Popup className={overlay.type === "signal" ? styles.signal + " rounded-3xl" : styles.fullscreen} finalFocus={returnFocus}>
            {overlay.type === "signal" ? (
              <div style={theme(overlay.block)}>
                <Dialog.Close className={styles.close} aria-label="Fermer le carnet"><X size={21} aria-hidden="true" /></Dialog.Close>
                <MascotAvatar mood={overlay.week.mascot} size={91} plain decorative eager />
                <Dialog.Title className={styles.signalTitle}>Signal pédagogique de la semaine</Dialog.Title>
                <p className={styles.signalWeek}>Semaine {overlay.week.number} · {overlay.week.title}</p>
                <Dialog.Description className={styles.quote}>« {overlay.week.signal} »</Dialog.Description>
                <p className={styles.intention}>{overlay.block.intention}</p>
              </div>
            ) : (
              <>
                <Dialog.Title className="sr-only">{overlay.module.title}</Dialog.Title>
                <Suspense fallback={
                  <div className={styles.lessonLoading}>
                    <Dialog.Close className={styles.iconButton} aria-label="Fermer le module"><X size={22} aria-hidden="true" /></Dialog.Close>
                    <p role="status">Ouverture du module…</p>
                  </div>
                }>
                  <Lesson key={overlay.module.id} moduleId={overlay.module.id} inDialog onContinue={continuePath} />
                </Suspense>
              </>
            )}
          </Dialog.Popup>
        </Dialog.Portal>}
      </Dialog.Root>
    </div>
  );
}

function focusLevel(id: ModuleId) {
  const level = document.getElementById("niveau-" + id);
  level?.focus({ preventScroll: true });
  level?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
}

function ModuleStop({ module, earned, state, onOpen }: { module: PathModule; earned: number; state: "done" | "current" | "future"; onOpen: () => void }) {
  const Icon = moduleIcons[module.format];
  const label = state === "done" ? "Terminé" : state === "current" ? "Prochain module" : "Aperçu libre";
  const amount = earned || moduleRewardAmount(module.id);
  const rewardLabel = earned ? `${amount} pièces déjà gagnées` : `+${amount} pièces`;
  return (
    <Link href={`/programme/modules/${module.id.replace(".", "-")}`} prefetch={false} id={`niveau-${module.id}`}
      aria-haspopup="dialog" aria-label={`${module.title}, ${module.minutes} min, ${label}, ${rewardLabel}`} aria-current={state === "current" ? "step" : undefined}
      onNavigate={(event) => { event.preventDefault(); onOpen(); }} className={styles.stopLink} data-state={state}>
      <span className={styles.node}>
        <Icon size={32} strokeWidth={2.5} aria-hidden="true" />
        {state === "done" && <span className={styles.check}><Check size={13} strokeWidth={3} aria-hidden="true" /></span>}
        {state === "future" && <span className={styles.lock}><LockKeyhole size={11} aria-hidden="true" /></span>}
        {state === "current" && <span className={`${styles.start} treat-choice absolute top-full left-1/2 z-10 mt-2 -translate-x-1/2 font-bold`}>Commencer <ChevronRight size={14} aria-hidden="true" /></span>}
      </span>
      <span className={styles.stopText}>
        <strong>{module.shortTitle ?? module.title}</strong>
        <small>{state === "future" ? "Aperçu · " : ""}{module.minutes} min</small>
        <span aria-hidden="true" data-module-reward className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#E6D8C3] px-2.5 py-0.5 text-xs font-extrabold shadow-xs ${earned
          ? "bg-[#F7EFE1] text-[#78645A]"
          : "bg-[#FFF6E4] text-[#B87D28]"}`}>
          <DouceurCoin size={14} />
          +{amount}{earned > 0 && <Check size={12} strokeWidth={3} />}
        </span>
      </span>
    </Link>
  );
}

function RewardStop({ reward, sequence, actions, announce }: {
  reward: ProgramReward; sequence: ModuleId[]; actions: Record<string, number>; announce: (message: string) => void;
}) {
  const [burst, setBurst] = useState(false);
  const [pending, setPending] = useState(false);
  const claimed = Boolean(actions[`programme:${reward.id}`]);
  const ready = rewardAvailable(reward, sequence, actions);

  async function claim() {
    setPending(true);
    const won = await claimProgramReward(reward, sequence);
    setPending(false);
    if (won) setBurst(true);
    announce(won ? `${reward.title} · +${reward.amount} pièces` : "La récompense n’a pas pu être ajoutée. Réessaie si elle est encore disponible.");
  }

  return (
    <button type="button" className={styles.stopLink} data-state={ready ? "reward" : "future"} disabled={!ready || claimed || pending}
      aria-label={`${reward.title}, ${claimed ? "récompense récupérée" : ready ? `récolter ${reward.amount} pièces` : `verrouillé, ${reward.amount} pièces`}`}
      onClick={claim}>
      <span className={styles.rewardNode} data-claimed={claimed} data-trophy={Boolean(reward.trophy)}>
        {reward.trophy ? <Trophy size={39} strokeWidth={2.4} aria-hidden="true" /> : (
          <span className={styles.chest} aria-hidden="true">
            <span className={styles.chestLid} /><span className={styles.chestClasp}>
              {claimed ? <Check size={13} strokeWidth={3} /> : <LockKeyhole size={12} strokeWidth={2.5} />}
            </span>
          </span>
        )}
        {burst && <FloatingSparkles mode="burst" />}
      </span>
      <span className={styles.stopText}>
        <strong>{reward.title}</strong>
        <RewardBadge amount={reward.amount} earned={claimed} />
      </span>
    </button>
  );
}
