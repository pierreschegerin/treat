"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { ArrowLeft, Check, ChevronRight, Heart, Trophy, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CoinBalance, DouceurCoin } from "@/components/coin-ui";
import { MascotAvatar } from "@/components/mascot-avatar";
import { type ModuleId, type LessonStep, programBlocks, programModules, programWeeks } from "@/data/programData";
import { claimProgramReward, finishModule, recurringModules, rewardAvailable, useCurrentProgramDay, useProgramActions, useProgramJournal, type LessonAnswers } from "@/lib/program-progress";
import { AccordionCards, BodyMap, Breathing, CycleLog, LessonFields, LessonRecap, PlateBuilder, ResourceLink } from "./lesson-activities";
import styles from "./programme.module.css";

const sequence = programModules.map(({ id }) => id);

function LessonExit({ inDialog, label, className }: { inDialog: boolean; label?: string; className: string }) {
  const content = label ?? <X size={22} aria-hidden="true" />;
  return inDialog
    ? <Dialog.Close className={className} aria-label={label ?? "Fermer le module"}>{content}</Dialog.Close>
    : <Link href="/programme" className={className} aria-label={label ?? "Fermer le module"}>{content}</Link>;
}

export function ProgramLesson({ moduleId, inDialog = false }: { moduleId: ModuleId; inDialog?: boolean }) {
  const week = programWeeks.find(({ modules }) => modules.some(({ id }) => id === moduleId))!;
  const lesson = week.modules.find(({ id }) => id === moduleId)!;
  const block = programBlocks.find(({ weeks }) => weeks.includes(week))!;
  const [index, setIndex] = useState(0);
  const [edited, setEdited] = useState<LessonAnswers>({});
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [earned, setEarned] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  const hasMoved = useRef(false);
  const content = useRef<HTMLDivElement>(null);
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
  const ready = step.type !== "choice" || selected[index] !== undefined;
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

  return (
    <div className={styles.lesson} style={theme} data-module={lesson.id}>
      <header className={styles.lessonBar}>
        <LessonExit inDialog={inDialog} className={styles.iconButton} />
        <div className={styles.progressArea}>
          <progress className={styles.progress} value={finished ? lesson.steps.length : index + 1} max={lesson.steps.length} aria-label="Progression du module" />
          <span>{finished ? "Module terminé" : `Étape ${index + 1} sur ${lesson.steps.length}`}</span>
        </div>
        <CoinBalance />
      </header>

      <div ref={content} className={styles.lessonContent}>
        {finished ? (
          <section className={styles.celebration}>
            <MascotAvatar mood="celebrate" size={184} celebration={trophyWon ? 2 : 1} plain paper decorative eager />
            <h1 ref={title} tabIndex={-1}>Module terminé !</h1>
            <p>{lesson.shortTitle ?? lesson.title}</p>
            {earned > 0 && <span className={styles.gain}><DouceurCoin size={38} /> +{earned} pièces</span>}
            {Object.values(answers).some((value) => value.trim()) && <p className={styles.note}>Tes réponses sont enregistrées sur cet appareil.</p>}
            {trophy && (trophyClaimed ? <p className={styles.gain}><Trophy size={25} aria-hidden="true" /> {trophyWon ? "+50 pièces pour ton trophée" : "Trophée récupéré"}</p>
              : rewardAvailable(trophy, sequence, actions) && <Button type="button" variant="outline" className={styles.trophyButton}
                onClick={claimTrophy} disabled={pending}><Trophy aria-hidden="true" /> Récupérer mon trophée · +{trophy.amount}</Button>)}
          </section>
        ) : (
          <section key={index} className={styles.lessonStep}>
            <p className={styles.eyebrow}>Semaine {week.number} · {index === 0 ? `${lesson.minutes} min` : (lesson.shortTitle ?? lesson.title)}</p>
            {index === 0 && <h1 className={styles.moduleTitle}>{lesson.title}</h1>}
            <h2 ref={title} tabIndex={-1}>{step.title}</h2>
            {step.text && <p className={styles.lead}>{step.text}</p>}
            {step.type === "read" && <>
              <div className={styles.reading}>
                {step.points?.length ? <ul>{step.points.map((point) => <li key={point}>{point}</li>)}</ul> : null}
                <MascotAvatar mood={week.mascot} size={step.points?.length ? 78 : 122} plain paper decorative />
              </div>
              {step.source && <ResourceLink source={step.source} />}
            </>}
            {step.type === "choice" && <ChoiceActivity step={step} selected={selected[index]} choose={(option) => setSelected((current) => ({ ...current, [index]: option }))} />}
            {step.type === "cards" && <AccordionCards cards={step.cards} />}
            {step.type === "comparison" && <>
              <dl className={styles.comparison}>
                {step.cards.map(({ title, text }) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
              </dl>
              <ResourceLink source={step.source} />
            </>}
            {step.type === "fields" && <LessonFields fields={step.fields} answers={answers} change={change} />}
            {step.type === "body" && <BodyMap answers={answers} change={change} />}
            {step.type === "cycle" && <CycleLog />}
            {step.type === "breath" && <Breathing />}
            {step.type === "plate" && <PlateBuilder answers={answers} change={change} />}
            {step.type === "recap" && <LessonRecap id={lesson.id} answers={answers} />}
          </section>
        )}
      </div>

      <footer className={styles.lessonFooter}>
        <p role="status" className={error ? styles.error : "sr-only"}>{error}</p>
        {finished ? <LessonExit label="Retour au parcours" inDialog={inDialog} className={styles.primary} /> : (
          <div>
            {index > 0 && <Button variant="outline" type="button" className={styles.iconButton} aria-label="Étape précédente" disabled={pending}
              onClick={() => setIndex(index - 1)}><ArrowLeft size={20} aria-hidden="true" /></Button>}
            <Button type="button" className={styles.primary} disabled={!ready || pending} onClick={advance}>
              {pending ? "Enregistrement…" : last ? "Terminer le module" : "Continuer"} <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        )}
      </footer>
    </div>
  );
}

function ChoiceActivity({ step, selected, choose }: {
  step: Extract<LessonStep, { type: "choice" }>; selected?: number; choose: (index: number) => void;
}) {
  const picked = selected === undefined ? undefined : step.options[selected];
  return (
    <div className={styles.answers}>
      {step.options.map(({ label }, index) => (
        <button className={styles.option} key={label} type="button" aria-pressed={index === selected} onClick={() => choose(index)}>
          <span>{label}</span>
          {index === selected ? <Check size={19} strokeWidth={2.6} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
        </button>
      ))}
      <div aria-live="polite" className={picked ? styles.feedback : "sr-only"} data-review={picked?.correct === false}>
        {picked && <><Heart size={20} aria-hidden="true" /><div>
          <strong>{picked.correct === false ? "Un repère à garder" : picked.correct ? "Bien vu !" : "Ce que ce choix peut t’apporter"}</strong>
          <p>{picked.feedback}</p>
        </div></>}
      </div>
    </div>
  );
}
