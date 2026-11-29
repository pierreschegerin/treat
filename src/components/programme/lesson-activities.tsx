import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, ChevronDown, Circle, Gem, Microscope, Pause, Play, Utensils, Wheat } from "lucide-react";
import type { ContentCard, LessonField, ModuleId } from "@/data/programData";
import { programModules } from "@/data/programData";
import { useProgramJournal, useProgramActions, moduleCompleted, type LessonAnswers } from "@/lib/program-progress";
import { useCycleState } from "@/lib/use-cycle-state";
import styles from "./programme.module.css";

export function ResourceLink({ source }: { source: { name: string; url: string } }) {
  return <a className={styles.source} href={source.url} target="_blank" rel="noreferrer">
    {source.name} <ArrowUpRight size={15} aria-hidden="true" />
  </a>;
}

const cardIcons = { macros: Wheat, micros: Gem, microbiote: Microscope };

export function AccordionCards({ cards }: { cards: ContentCard[] }) {
  return <div className={styles.answers}>{cards.map(({ title, text, source, illustration }) => {
    const Icon = illustration ? cardIcons[illustration] : null;
    return <details key={title} className={styles.fiche}>
      <summary>
        <span>{Icon && <Icon size={21} aria-hidden="true" />}{title}</span>
        <ChevronDown size={19} aria-hidden="true" />
      </summary>
      <div>{text}{source && <ResourceLink source={source} />}</div>
    </details>;
  })}</div>;
}

export function LessonFields({ fields, answers, change }: { fields: LessonField[]; answers: LessonAnswers; change: (id: string, value: string) => void }) {
  return <div className={styles.answers}>
    {fields.map((field) => (
      <label key={field.id} className={styles.field}>
        <span>{field.label}</span>
        {field.kind === "range" ? (
          <RangeField value={answers[field.id]} label={field.label} minLabel={field.minLabel} maxLabel={field.maxLabel} change={(value) => change(field.id, value)} />
        ) : field.kind === "select" ? (
          <select value={answers[field.id] ?? ""} onChange={(event) => change(field.id, event.target.value)}>
            <option value="">Choisir si tu le souhaites</option>
            {field.options.map((item) => <option key={item}>{item}</option>)}
          </select>
        ) : (
          <textarea rows={3} value={answers[field.id] ?? ""} maxLength={1500} onChange={(event) => change(field.id, event.target.value)} />
        )}
      </label>
    ))}
  </div>;
}

function RangeField({ value, label, minLabel, maxLabel, change }: {
  value?: string; label: string; minLabel: string; maxLabel: string; change: (value: string) => void;
}) {
  return (
    <>
      <span className={styles.rangeValue}>{value ?? "—"} / 10</span>
      <input type="range" min={0} max={10} value={value ?? "5"} aria-label={label}
        aria-valuetext={value === undefined ? "Non renseigné" : `${value} sur 10`} onChange={(event) => change(event.target.value)}
        onClick={(event) => change(event.currentTarget.value)} />
      <span className={styles.rangeLabels}><span>{minLabel}</span><span>{maxLabel}</span></span>
    </>
  );
}

const zones = [
  { id: "abdomen", name: "Abdomen", x: 50, y: 38 },
  { id: "bassin", name: "Bas-ventre et bassin", x: 50, y: 56 },
  { id: "dos", name: "Bas du dos", x: 77, y: 48 },
  { id: "gauche", name: "Cuisse gauche", x: 38, y: 72 },
  { id: "droite", name: "Cuisse droite", x: 62, y: 72 },
];

export function BodyMap({ answers, change }: { answers: LessonAnswers; change: (id: string, value: string) => void }) {
  const selected = zones.filter(({ id }) => answers[`zone:${id}`] !== undefined && answers[`zone:${id}`] !== "");
  return (
    <div className={styles.answers}>
      <div className={styles.bodyMap}>
        <svg viewBox="0 0 220 240" aria-hidden="true">
          <circle cx="110" cy="28" r="18" />
          <path d="M102 51V57C89 58 78 61 73 75L59 120Q57 131 64 133Q71 135 75 124L87 95L89 119Q81 137 81 157L88 221Q89 230 97 229Q104 228 104 219L110 164L116 219Q116 228 123 229Q131 230 132 221L139 157Q139 137 131 119L133 95L145 124Q149 135 156 133Q163 131 161 120L147 75C142 61 131 58 118 57V51Z" />
          <path d="M142 110H169" fill="none" strokeDasharray="4 4" />
        </svg>
        {zones.map(({ id, name, x, y }) => {
          const marked = selected.some((zone) => zone.id === id);
          return <button key={id} type="button" aria-label={name} aria-pressed={marked} title={name}
            style={{ left: `${x}%`, top: `${y}%` }}
            onClick={() => change(`zone:${id}`, marked ? "" : "5")}>
            {marked ? <Check size={18} aria-hidden="true" /> : <Circle size={15} aria-hidden="true" />}
          </button>;
        })}
      </div>
      <div className={styles.zoneList} aria-label="Zones de la carte">
        {zones.map(({ id, name }) => {
          const marked = selected.some((zone) => zone.id === id);
          return <button key={id} type="button" aria-pressed={marked} onClick={() => change(`zone:${id}`, marked ? "" : "5")}>{name}</button>;
        })}
      </div>
      {selected.map(({ id, name }) => (
        <label key={id} className={styles.field}>
          <span>{name}</span>
          <RangeField value={answers[`zone:${id}`]} label={`Intensité : ${name}`} minLabel="Aucune" maxLabel="Très intense" change={(value) => change(`zone:${id}`, value)} />
        </label>
      ))}
    </div>
  );
}

export function CycleLog() {
  const { currentDay, entries } = useCycleState();
  const [cutoff] = useState(() => Date.now() - 28 * 24 * 60 * 60 * 1000);
  const history = Object.entries(entries).flatMap(([day, entry]) => {
    const timestamp = Date.parse(entry.recordedAt ?? "");
    return timestamp >= cutoff ? [{ day, timestamp, pain: entry.pain, energy: entry.energy }] : [];
  }).sort((a, b) => a.timestamp - b.timestamp);
  const formatter = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });

  return <div className={styles.answers}>
    <p className={styles.note}>Jour indiqué dans le suivi <strong>{currentDay}</strong></p>
    {history.length ? (
      <ul className={styles.timeline} aria-label="Douleur et énergie par date">
        {history.map(({ day, timestamp, pain, energy }) => <li key={day}>
          <span>{formatter.format(timestamp)} · J{day}</span>
          <meter min={0} max={10} value={pain} aria-label="Douleur sur 10" />
          <small>Douleur {pain}/10{typeof energy === "number" ? ` · Énergie ${energy}/10` : ""}</small>
        </li>)}
      </ul>
    ) : <p className={styles.note}>Tes prochains check-ins datés apparaîtront ici.</p>}
    <Link className={styles.source} href="/profil" target="_blank">Ouvrir mon profil <ArrowUpRight size={15} aria-hidden="true" /></Link>
  </div>;
}

const breathDuration = 24;

export function Breathing() {
  const [started, setStarted] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (started === null) return;
    const id = window.setInterval(() => {
      const seconds = Math.min(breathDuration, Math.floor((Date.now() - started) / 1000));
      setElapsed(seconds);
      if (seconds === breathDuration) setStarted(null);
    }, 200);
    return () => window.clearInterval(id);
  }, [started]);

  const active = started !== null;
  const phase = active ? (elapsed % 8 < 4 ? "Inspire" : "Expire") : (elapsed === breathDuration ? "Pause terminée" : "Respire à ton rythme");

  return <div className={styles.breath}>
    <div className={styles.breathCircle} data-running={active}><span>{phase}</span></div>
    <span aria-live="polite" className="sr-only">{phase}</span>
    {active && <p>{breathDuration - elapsed} s</p>}
    <button className={styles.option} type="button" onClick={() => {
      if (active) setStarted(null);
      else { setElapsed(0); setStarted(Date.now()); }
    }}>
      {active ? <><Pause size={18} aria-hidden="true" /> Arrêter la pause</> : <><Play size={18} aria-hidden="true" /> {elapsed ? "Reprendre depuis le début" : "Lancer une pause de 24 s"}</>}
    </button>
  </div>;
}

const plateOptions = [
  { id: "vegetaux", label: "Légumes", options: ["Carottes rôties", "Courgettes", "Épinards", "Légumes de saison"] },
  { id: "feculents", label: "Féculent", options: ["Riz", "Pâtes", "Pain", "Pommes de terre"] },
  { id: "proteines", label: "Protéines", options: ["Œufs", "Tofu", "Pois chiches", "Poisson", "Poulet"] },
  { id: "touche", label: "Touche plaisir", options: ["Herbes fraîches", "Sauce au yaourt", "Huile d’olive", "Graines grillées"] },
];

export function PlateBuilder({ answers, change }: { answers: LessonAnswers; change: (id: string, value: string) => void }) {
  const selected = plateOptions.flatMap(({ id }) => answers[id] ? [answers[id]] : []);
  return <div className={styles.answers}>
    <p className={styles.note} aria-live="polite"><Utensils size={21} aria-hidden="true" /> <strong>{selected.length ? selected.join(" · ") : "Ton assiette se compose ici"}</strong></p>
    <LessonFields fields={plateOptions.map((item) => ({ ...item, kind: "select" }))} answers={answers} change={change} />
  </div>;
}

type Note = { label: string; value?: string };

function journalNotes(id: ModuleId, journals: ReturnType<typeof useProgramJournal>["entries"], labels: [string, string][]): Note[] {
  return labels.map(([key, label]) => ({ label, value: journals[id]?.at(-1)?.answers[key] }));
}

export function LessonRecap({ id, answers }: { id: ModuleId; answers: LessonAnswers }) {
  const { entries } = useProgramJournal();
  const actions = useProgramActions();
  const completed = programModules.filter((module) => moduleCompleted(module.id, actions)).length;
  const meal = journalNotes("2.3", entries, [["repas", "Mon repas et son contexte"], ["avant", "Avant le repas"], ["apres", "Après le repas"]]);
  const notesByModule: Partial<Record<ModuleId, Note[]>> = {
    "5.4": journalNotes("5.1", entries, [["si", "Ma situation"], ["alors", "Ma petite action"], ["alternative", "Ma version allégée"]]),
    "6.3": journalNotes("5.4", entries, [["engagement", "Mon engagement"]]),
    "7.1": meal,
    "8.2": journalNotes("6.3", entries, [["progres", "Mon progrès à mi-parcours"], ["ajustement", "Ce que je voulais ajuster"]]),
    "8.3": [
      { label: "Mon prochain pas", value: answers.action },
      { label: "Pour les jours difficiles", value: answers["jours-difficiles"] },
      { label: "Mon appui ou prochain rendez-vous", value: answers.appui },
      ...journalNotes("8.2", entries, [["garder", "Ce que je veux garder"], ["soutien", "Le soutien dont j’ai besoin"]]),
      ...journalNotes("7.4", entries, [["soutien", "Mon point d’appui côté communauté"]]),
      ...journalNotes("7.1", entries, plateOptions.map(({ id: key, label }) => [key, label])),
    ],
  };
  const notes = notesByModule[id]?.filter(({ value }) => value?.trim()) ?? [];
  const meals = id === "3.3" ? entries["2.3"]?.toReversed() ?? [] : [];
  const dayFormatter = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" });

  return <div className={styles.answers}>
    {(id === "6.3" || id === "8.2") && <div className={styles.note}>
      <div className="w-full"><p>{completed} modules parcourus sur {programModules.length}</p>
        <progress className={styles.progress} max={programModules.length} value={completed} aria-label="Modules parcourus" />
      </div>
    </div>}
    {meals.length > 0 ? <AccordionCards cards={meals.map(({ day, answers }) => ({
      title: dayFormatter.format(new Date(`${day}T12:00:00`)),
      text: [answers.repas, answers.avant && `Avant : ${answers.avant}`, answers.apres && `Après : ${answers.apres}`].filter(Boolean).join("\n"),
    }))} /> : notes.length ? <dl className={styles.notes}>
      {notes.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl> : <p className={styles.note}>{id === "8.3" ? "Tu peux revenir à l’étape précédente pour ajouter un premier repère." : "Tes notes apparaîtront ici une fois enregistrées dans les modules correspondants."}</p>}
  </div>;
}
