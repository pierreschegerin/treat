"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { Activity, ArrowLeft, Check, ChevronRight, Flame, Heart, Star, Trophy, X } from "lucide-react";
import { CoinBalance, RewardBadge } from "@/components/coin-ui";
import { MascotAvatar } from "@/components/mascot-avatar";
import { type ModuleId, type LessonStep, programBlocks, programModules, programWeeks } from "@/data/programData";
import { claimProgramReward, earnedModuleReward, finishModule, moduleCompleted, moduleRewardAmount, recurringModules, rewardAvailable, useCurrentProgramDay, useProgramActions, useProgramJournal, useStreak, type LessonAnswers } from "@/lib/program-progress";
import { AccordionCards, BalanceSlider, BodyMap, Breathing, CycleLog, CycleWheel, LessonFields, LessonRecap, PlateBuilder, ResourceLink, lessonIcons } from "./lesson-activities";
import { BodyMapSelector } from "./body-map-selector";
import { CelebrationBurst, CompletionReward } from "./celebration-burst";
import { readBodyMapZones } from "@/lib/body-map";
import styles from "./programme.module.css";
import mapStyles from "./body-map-selector.module.css";

const sequence = programModules.map(({ id }) => id);
const continueClass = styles.primary + " treat-choice font-bold";
const completionContinueClass = continueClass + " " + styles.completionContinue;

function LessonExit({ inDialog, className }: { inDialog: boolean; className: string }) {
  const content = <X size={22} aria-hidden="true" />;
  return inDialog
    ? <Dialog.Close className={className} aria-label="Fermer le module">{content}</Dialog.Close>
    : <Link href="/programme" className={className} aria-label="Fermer le module">{content}</Link>;
}

export function ProgramLesson({ moduleId, inDialog = false, onContinue }: {
  moduleId: ModuleId; inDialog?: boolean; onContinue?: (next?: ModuleId) => void;
}) {
  const week = programWeeks.find(({ modules }) => modules.some(({ id }) => id === moduleId))!;
  const lesson = week.modules.find(({ id }) => id === moduleId)!;
  const block = programBlocks.find(({ weeks }) => weeks.includes(week))!;
  const [index, setIndex] = useState(0);
  const [edited, setEdited] = useState<LessonAnswers>({});
  const [selected, setSelected] = useState<Partial<Record<number, number>>>({});
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [earned, setEarned] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  const hasMoved = useRef(false);
  const content = useRef<HTMLDivElement>(null);
  const mascotStage = useRef<HTMLDivElement>(null);
  const rewardCoin = useRef<HTMLSpanElement>(null);
  const balance = useRef<HTMLDivElement>(null);
  const { entries } = useProgramJournal();
  const day = useCurrentProgramDay();
  const history = entries[lesson.id];
  const saved = recurringModules.has(lesson.id) ? history?.find((entry) => entry.day === day) : history?.at(-1);
  const answers = { ...saved?.answers, ...edited };
  const actions = useProgramActions();
  const [trophyWon, setTrophyWon] = useState(false);
  const step = lesson.steps[index];
  const finished = earned !== null;
  const last = index === lesson.steps.length - 1;
  const choiceStep = step.type === "choice" ? step : undefined;
  const selection = selected[index];
  const awaitingCheck = choiceStep?.layout === "quiz" && !checked[index];
  const isBodyMap = step.type === "body-map";
  const rewardPending = !earnedModuleReward(lesson.id, actions);
  const ready = isBodyMap ? readBodyMapZones(answers).length > 0 : !choiceStep || selection !== undefined;
  const verdict = selection !== undefined && (!awaitingCheck || finished) ? choiceStep?.options[selection] : undefined;
  const verdictLabel = choiceStep?.layout === "myth"
    ? choiceStep.options.find(({ correct }) => correct)?.label
    : verdict?.correct === false ? "À retenir" : verdict?.correct ? "Bien vu" : "À ton rythme";
  const next = sequence.find((id) => !moduleCompleted(id, actions));
  const completedThisWeek = week.modules.filter(({ id }) => moduleCompleted(id, actions)).length;
  const stars = Math.floor(completedThisWeek * 3 / week.modules.length);
  const newStar = Boolean(!isBodyMap && earned && stars > Math.floor((completedThisWeek - 1) * 3 / week.modules.length));
  const trophy = week.reward?.trophy && week.reward.after === lesson.id ? week.reward : undefined;
  const trophyClaimed = trophy && Boolean(actions[`programme:${trophy.id}`]);
  const theme = { "--chapter-accent": block.color, "--chapter-paper": block.light, "--chapter-ink": block.dark } as CSSProperties;

  useEffect(() => {
    if (!hasMoved.current) {
      hasMoved.current = true;
      return;
    }
    content.current?.scrollTo({ top: 0, behavior: "instant" });
    title.current?.focus({ preventScroll: true });
  }, [index, finished]);

  function change(key: string, value: string) {
    setEdited((current) => ({ ...current, [key]: value }));
  }

  async function advance() {
    if (awaitingCheck && !last) {
      setChecked((current) => ({ ...current, [index]: true }));
      return;
    }
    if (!last) {
      setIndex(index + 1);
      return;
    }
    setPending(true);
    setError("");
    const result = await finishModule(lesson.id, answers);
    if (result === null) setError("L’enregistrement a échoué. Réessaie pour terminer le module.");
    else setEarned(result);
    setPending(false);
  }

  async function claimTrophy() {
    if (!trophy) return;
    setPending(true);
    setError("");
    const won = await claimProgramReward(trophy, sequence);
    if (won) setTrophyWon(true);
    else setError("Le trophée n’a pas pu être ajouté. Réessaie depuis le parcours.");
    setPending(false);
  }

  const feedback = verdict && <div className={styles.feedback} data-review={verdict.correct === false}>
    {verdict.correct === false ? <X size={20} aria-hidden="true" /> : verdict.correct ? <Check size={20} aria-hidden="true" /> : <Heart size={20} aria-hidden="true" />}
    <span><strong>{verdictLabel}</strong>{verdict.feedback}</span>
  </div>;

  return (
    <div className={styles.lesson} style={theme} data-module={lesson.id}>
      <header className={styles.lessonBar} data-rewarded={Boolean(earned)}>
        <LessonExit inDialog={inDialog} className={styles.iconButton + " treat-choice font-bold"} />
        <div className={styles.progressArea}>
          <progress className={styles.progress} value={finished ? lesson.steps.length : index + 1} max={lesson.steps.length} aria-label="Progression du module" />
          <span>{finished ? "Module terminé" : "Étape " + (index + 1) + " sur " + lesson.steps.length}</span>
        </div>
        <CoinBalance ref={balance} />
      </header>

      <div ref={content} className={styles.lessonContent}>
        {finished ? (
          <section className={styles.celebration}>
            <div ref={mascotStage} className={styles.mascotStage}>
              <MascotAvatar mood="celebrate" size={148} className={styles.mascotBounce} celebration={Number(trophyWon)} plain paper decorative eager />
            </div>
            <h1 ref={title} tabIndex={-1}>{lesson.format === "quiz" ? "Quiz terminé !" : "Module terminé !"}</h1>
            <CompletionReward amount={earned} coinRef={rewardCoin} />
            <CompletionBadges stars={stars} newStar={newStar} />
            {feedback}
            {trophy && (trophyClaimed ? <div className={styles.trophyBadge}>
              <Trophy size={20} aria-hidden="true" /> <span>Trophée</span> <RewardBadge amount={trophy.amount} earned />
            </div> : rewardAvailable(trophy, sequence, actions) && <button type="button" className={styles.trophyButton + " treat-choice font-bold"}
              onClick={claimTrophy} disabled={pending}><Trophy size={18} aria-hidden="true" /> Récupérer le trophée <RewardBadge amount={trophy.amount} /></button>)}
          </section>
        ) : (
          <section key={index} className={styles.lessonStep} data-activity={choiceStep?.layout ?? step.type}>
            <h1 ref={title} tabIndex={-1}>{step.title}</h1>
            {step.text && choiceStep?.layout !== "myth" && <p className={styles.lead}>{step.text}</p>}
            {step.type === "read" && <div className={styles.reading}>
              <MascotAvatar mood={week.mascot} size={112} plain decorative showDecorations />
              <ul className={styles.keywords}>{step.points.map((point) => <li key={point}>{point}</li>)}</ul>
            </div>}
            {choiceStep && <ChoiceActivity step={choiceStep} selected={selected[index]} disabled={pending} choose={(option) => {
              setSelected((current) => ({ ...current, [index]: option }));
              if (checked[index]) setChecked((current) => ({ ...current, [index]: false }));
            }} />}
            {step.type === "cards" && <AccordionCards cards={step.cards} />}
            {step.type === "comparison" && <dl className={styles.comparison}>
              {step.cards.map(({ title, text, illustration }) => {
                const Icon = illustration ? lessonIcons[illustration] : Activity;
                return <div key={title}><Icon aria-hidden="true" /><dt>{title}</dt><dd>{text}</dd></div>;
              })}
            </dl>}
            {step.type === "fields" && <LessonFields fields={step.fields} answers={answers} change={change} />}
            {isBodyMap && <BodyMapSelector answers={answers} change={change} />}
            {step.type === "body" && <BodyMap answers={answers} change={change} />}
            {step.type === "cycle" && <CycleLog />}
            {step.type === "wheel" && <CycleWheel />}
            {step.type === "breath" && <Breathing />}
            {step.type === "plate" && <PlateBuilder answers={answers} change={change} />}
            {step.type === "balance" && <BalanceSlider value={answers.souplesse} change={(value) => change("souplesse", value)} />}
            {step.type === "recap" && <LessonRecap id={lesson.id} answers={answers} />}
            {step.source && <ResourceLink source={step.source} />}
          </section>
        )}
      </div>

      <footer className={styles.lessonFooter + (isBodyMap && !finished ? " " + mapStyles.footer : "")}>
        <p role="status" className={error ? styles.error : "sr-only"}>{error}</p>
        {!finished && <div aria-live="polite" className={feedback ? undefined : "sr-only"}>{feedback}</div>}
        {isBodyMap && !finished && !ready && <p id="body-map-hint" className={mapStyles.hint}>Touche au moins une zone sur la silhouette</p>}
        {finished ? (
          onContinue
            ? <button type="button" onClick={() => onContinue(next)} className={completionContinueClass}>Continuer le parcours <ChevronRight size={18} aria-hidden="true" /></button>
            : <Link href={next ? "/programme#niveau-" + next : "/programme"} className={completionContinueClass}>Continuer le parcours <ChevronRight size={18} aria-hidden="true" /></Link>
        ) : (
          <div className={styles.lessonActions}>
            {index > 0 && <button type="button" className={styles.iconButton + " treat-choice font-bold"} aria-label="Étape précédente" disabled={pending}
              onClick={() => setIndex(index - 1)}><ArrowLeft size={20} aria-hidden="true" /></button>}
            {isBodyMap ? (
              <button type="button" className={continueClass + " " + mapStyles.validate} aria-describedby={ready ? undefined : "body-map-hint"}
                disabled={!ready || pending} onClick={advance}>
                {pending ? "Enregistrement…" : "Valider ma carte du corps"}
                {rewardPending && <RewardBadge amount={moduleRewardAmount(lesson.id)} />}
              </button>
            ) : (
              <button type="button" className={continueClass} disabled={!ready || pending} onClick={advance}>
                {pending ? "Enregistrement…" : awaitingCheck ? "Valider" : last ? "Terminer le module" : "Continuer"} <ChevronRight size={18} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </footer>
      {finished && <CelebrationBurst mascotRef={mascotStage} coinRef={rewardCoin} balanceRef={balance} />}
    </div>
  );
}

function CompletionBadges({ stars, newStar }: { stars: number; newStar: boolean }) {
  const streak = useStreak();
  return <ul className={styles.completionBadges}>
    <li><Flame size={23} aria-hidden="true" /><strong>{streak} jour{streak === 1 ? "" : "s"}</strong>Série</li>
    <li><Star size={23} aria-hidden="true" /><strong>{newStar ? "+1" : stars + "/3"}</strong>{newStar ? "Étoile" : "Maîtrise"}</li>
  </ul>;
}

function ChoiceActivity({ step, selected, disabled, choose }: {
  step: Extract<LessonStep, { type: "choice" }>; selected?: number; disabled: boolean; choose: (index: number) => void;
}) {
  const Illustration = lessonIcons[step.options[0].icon];
  return (
    <div className={styles.choiceActivity}>
      {step.layout === "myth" && <div className={styles.mythCard}>
        <MascotAvatar mood="idea" size={112} plain decorative showDecorations />
        <p><Illustration size={18} aria-hidden="true" />{step.text}</p>
      </div>}
      <div className={step.layout === "quiz" ? styles.quizOptions : styles.splitOptions} role="group" aria-label={step.title}>
        {step.options.map(({ label, icon, tag }, index) => {
          const Icon = step.layout === "myth" ? (index === 0 ? X : Check) : lessonIcons[icon];
          return <button className={styles.choiceTile + " treat-choice font-bold"} key={label} type="button"
            aria-pressed={index === selected} disabled={disabled} onClick={() => choose(index)}>
            <span className={styles.choiceIcon}><Icon size={26} aria-hidden="true" /></span>
            <span>{label}</span>
            {tag && <small>{tag}</small>}
          </button>;
        })}
      </div>
      {step.layout === "duel" && <div className={styles.duelGauge} data-pick={selected}>
        <div aria-hidden="true"><span /><span /></div>
        <small>Deux choix possibles</small>
      </div>}
    </div>
  );
}
