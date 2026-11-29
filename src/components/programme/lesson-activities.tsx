import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity, ArrowUpRight, BatteryLow, Brain, Check, ChevronDown, CircleHelp, Clock3, Droplet, Fish,
  Footprints, Gem, Heart, Leaf, LockKeyhole, Microscope, Moon, NotebookPen, Pause, PersonStanding, PieChart,
  Play, RotateCw, Scale, Search, Sparkles, Sprout, Sun, Target, TriangleAlert, Users, Utensils, Wheat, Zap,
} from "lucide-react";
import type { ContentCard, LessonField, LessonIcon, ModuleId } from "@/data/programData";
import { programModules } from "@/data/programData";
import { useProgramJournal, useProgramActions, moduleCompleted, type LessonAnswers } from "@/lib/program-progress";
import { useCycleState } from "@/lib/use-cycle-state";
import styles from "./programme.module.css";

export const lessonIcons = {
  alert: TriangleAlert, flash: Zap, food: Utensils, heart: Heart, journal: NotebookPen, leaf: Leaf,
  lock: LockKeyhole, macros: Wheat, microbiote: Microscope, micros: Gem, moon: Moon, people: Users,
  pie: PieChart, pulse: Activity, scale: Scale, search: Search, time: Clock3, water: Droplet,
} satisfies Record<LessonIcon, typeof Heart>;

export function ResourceLink({ source }: { source: { name: string; url: string } }) {
  return <a className={styles.source} href={source.url} aria-label={source.name} target="_blank" rel="noreferrer">
    Voir la source <ArrowUpRight size={15} aria-hidden="true" />
  </a>;
}

export function AccordionCards({ cards, singleColumn = false }: { cards: ContentCard[]; singleColumn?: boolean }) {
  return <div className={singleColumn ? styles.answers : styles.cardGrid}>{cards.map(({ title, text, source, illustration }) => {
    const Icon = illustration ? lessonIcons[illustration] : CircleHelp;
    return <details key={title} className={styles.fiche} name="programme-cards">
      <summary>
        <span><Icon size={24} aria-hidden="true" />{title}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      <div>{text}{source && <ResourceLink source={source} />}</div>
    </details>;
  })}</div>;
}

export function LessonFields({ fields, answers, change }: { fields: LessonField[]; answers: LessonAnswers; change: (id: string, value: string) => void }) {
  return <div className={styles.answers}>
    {fields.map((field) => field.kind === "select" ? (
      <fieldset key={field.id} className={styles.field}>
        <legend className="sr-only">{field.label}</legend>
        <span aria-hidden="true">{field.label}</span>
        <div className={styles.pills}>
          {field.options.map((item) => <button key={item} className="treat-choice" type="button"
            aria-pressed={answers[field.id] === item} onClick={() => change(field.id, answers[field.id] === item ? "" : item)}>{item}</button>)}
        </div>
      </fieldset>
    ) : (
      <label key={field.id} className={styles.field}>
        <span>{field.label}</span>
        {field.kind === "range" ? (
          <RangeField value={answers[field.id]} label={field.label} minLabel={field.minLabel} maxLabel={field.maxLabel} faces={field.id === "douleur"} change={(value) => change(field.id, value)} />
        ) : (
          <textarea rows={2} value={answers[field.id] ?? ""} maxLength={1500} onChange={(event) => change(field.id, event.target.value)} />
        )}
      </label>
    ))}
  </div>;
}

function RangeField({ value, label, minLabel, maxLabel, faces, change }: {
  value?: string; label: string; minLabel: string; maxLabel: string; faces?: boolean; change: (value: string) => void;
}) {
  return (
    <>
      <span className={styles.rangeValue}>{value ?? "—"} / 10</span>
      <input type="range" min={0} max={10} value={value ?? "5"} aria-label={label}
        aria-valuetext={value === undefined ? "Non renseigné" : `${value} sur 10`} onChange={(event) => change(event.target.value)}
        onClick={(event) => change(event.currentTarget.value)} />
      <span className={styles.rangeLabels}><span>{faces && <span aria-hidden="true">🙂 </span>}{minLabel}</span><span>{faces && <span aria-hidden="true">😣 </span>}{maxLabel}</span></span>
    </>
  );
}

const zones = [
  { id: "bassin", name: "Bas-ventre", icon: Target },
  { id: "dos", name: "Bas du dos", icon: PersonStanding },
  { id: "digestion", name: "Digestion", icon: Utensils },
  { id: "fatigue", name: "Fatigue", icon: BatteryLow },
  { id: "tete", name: "Tête", icon: Brain },
];
const olderZones = [
  { id: "abdomen", name: "Abdomen", icon: Target },
  { id: "gauche", name: "Cuisse gauche", icon: Footprints },
  { id: "droite", name: "Cuisse droite", icon: Footprints },
];

export function BodyMap({ answers, change }: { answers: LessonAnswers; change: (id: string, value: string) => void }) {
  const [focus, setFocus] = useState<string>();
  const available = [...zones, ...olderZones.filter(({ id }) => answers["zone:" + id])];
  const selected = available.filter(({ id }) => answers["zone:" + id]);
  const active = selected.find(({ id }) => id === focus) ?? selected.at(-1);
  return (
    <div className={styles.answers}>
      <div className={styles.zoneGrid} role="group" aria-label="Zones et sensations">
        {available.map(({ id, name, icon: Icon }) => {
          const marked = Boolean(answers["zone:" + id]);
          return <button key={id} className="treat-choice" type="button" aria-pressed={marked} data-current={active?.id === id}
            onClick={() => {
              if (!marked) change("zone:" + id, "5");
              setFocus(id);
            }}>
            <Icon size={25} aria-hidden="true" />
            <span>{name}</span>
            {marked && <Check size={13} className={styles.zoneCheck} aria-hidden="true" />}
          </button>;
        })}
      </div>
      {active && <div className={styles.intensity}>
        <label className={styles.field}>
          <span>{active.name}</span>
          <RangeField value={answers["zone:" + active.id]} label={"Intensité : " + active.name}
            minLabel="Faible" maxLabel="Très forte" faces change={(value) => change("zone:" + active.id, value)} />
        </label>
        <button type="button" className={styles.remove} aria-label={"Retirer " + active.name}
          onClick={() => change("zone:" + active.id, "")}>Retirer</button>
      </div>}
    </div>
  );
}

const cyclePhases = [
  { name: "Règles", icon: Droplet, energy: "Repos si besoin", plate: "Repas facile", movement: "Étirements doux" },
  { name: "Folliculaire", icon: Sprout, energy: "Observe ton élan", plate: "Une base à préparer", movement: "Marche si envie" },
  { name: "Ovulation", icon: Sun, energy: "Rythme à adapter", plate: "Un plat familier", movement: "Bouge selon ton confort" },
  { name: "Lutéale", icon: Moon, energy: "Pause si fatigue", plate: "Collation si faim", movement: "Mouvement au choix" },
];

export function CycleWheel() {
  const [phase, setPhase] = useState(0);
  const active = cyclePhases[phase];
  return <div className={styles.answers}>
    <div className={styles.wheel} role="group" aria-label="Phases du cycle">
      <span className={styles.wheelCenter} aria-hidden="true"><RotateCw size={27} /></span>
      {cyclePhases.map(({ name, icon: Icon }, index) => (
        <button key={name} type="button" className="treat-choice" aria-pressed={phase === index} onClick={() => setPhase(index)}>
          <Icon size={24} aria-hidden="true" />{name}
        </button>
      ))}
    </div>
    <dl className={styles.phaseDetails} aria-live="polite">
      <div><dt><Zap aria-hidden="true" />Énergie</dt><dd>{active.energy}</dd></div>
      <div><dt><Utensils aria-hidden="true" />Assiette</dt><dd>{active.plate}</dd></div>
      <div><dt><Footprints aria-hidden="true" />Mouvement</dt><dd>{active.movement}</dd></div>
    </dl>
  </div>;
}

export function BalanceSlider({ value, change }: { value?: string; change: (value: string) => void }) {
  const ratio = value ? Number(value) : 80;
  return <div className={styles.balance}>
    <div className={styles.balanceLabels}>
      <span><Leaf size={18} aria-hidden="true" /><strong>{ratio} %</strong>Soutien</span>
      <span><Heart size={18} aria-hidden="true" /><strong>{100 - ratio} %</strong>Plaisir libre</span>
    </div>
    <div className={styles.balanceTrack} aria-hidden="true"><span style={{ width: ratio + "%" }} /></div>
    <input type="range" min={0} max={100} step={5} value={ratio} aria-label="Place du soutien et du plaisir"
      aria-valuetext={ratio + " % soutien, " + (100 - ratio) + " % plaisir libre"}
      onChange={(event) => change(event.target.value)} />
  </div>;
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
    <button className={styles.option + " treat-choice"} type="button" onClick={() => {
      if (active) setStarted(null);
      else { setElapsed(0); setStarted(Date.now()); }
    }}>
      {active ? <><Pause size={18} aria-hidden="true" /> Arrêter la pause</> : <><Play size={18} aria-hidden="true" /> {elapsed ? "Reprendre depuis le début" : "Lancer une pause de 24 s"}</>}
    </button>
  </div>;
}

const plateOptions = [
  { id: "vegetaux", label: "Légumes", icon: Leaf, tag: "Fibres douces", options: ["Carottes rôties", "Courgettes", "Épinards", "Légumes de saison"] },
  { id: "feculents", label: "Féculent", icon: Wheat, tag: "Énergie", options: ["Riz", "Pâtes", "Pain", "Pommes de terre"] },
  { id: "proteines", label: "Protéines", icon: Fish, tag: "Protéines", options: ["Œufs", "Tofu", "Pois chiches", "Sardines · oméga-3", "Poulet"] },
  { id: "touche", label: "Touche plaisir", icon: Sparkles, tag: "Épices & plaisir", options: ["Herbes fraîches", "Sauce au yaourt", "Huile d’olive", "Graines grillées", "Cumin"] },
];

export function PlateBuilder({ answers, change }: { answers: LessonAnswers; change: (id: string, value: string) => void }) {
  const [category, setCategory] = useState(0);
  const { id, label, options } = plateOptions[category];
  const ingredients = plateOptions.flatMap(({ id }) => answers[id] ? [answers[id]] : []);
  return <div className={styles.answers}>
    <div className={styles.plate} aria-hidden="true">
      {plateOptions.map(({ id: key, icon: Icon }) =>
        <span key={key} data-filled={Boolean(answers[key])}><Icon size={28} /></span>)}
    </div>
    <p className={styles.ingredientSummary} aria-live="polite">{ingredients.join(" · ") || "Assiette à composer"}</p>
    <div className={styles.plateControls} role="group" aria-label="Familles d’ingrédients">
      {plateOptions.map(({ id: key, tag, icon: Icon }, index) => (
        <button key={key} className="treat-choice" type="button" aria-pressed={index === category} onClick={() => setCategory(index)}>
          <Icon size={17} aria-hidden="true" />{tag}
        </button>
      ))}
    </div>
    <div className={styles.pills} role="group" aria-label={label}>
      {options.map((ingredient) => (
        <button key={ingredient} className="treat-choice" type="button" aria-pressed={answers[id] === ingredient}
          onClick={() => change(id, answers[id] === ingredient ? "" : ingredient)}>{ingredient}</button>
      ))}
    </div>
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
    {meals.length > 0 ? <AccordionCards singleColumn cards={meals.map(({ day, answers }) => ({
      title: dayFormatter.format(new Date(`${day}T12:00:00`)),
      text: [answers.repas, answers.avant && `Avant : ${answers.avant}`, answers.apres && `Après : ${answers.apres}`].filter(Boolean).join("\n"),
    }))} /> : notes.length ? <dl className={styles.notes}>
      {notes.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl> : <p className={styles.note}>{id === "8.3" ? "Tu peux revenir à l’étape précédente pour ajouter un premier repère." : "Tes notes apparaîtront ici une fois enregistrées dans les modules correspondants."}</p>}
  </div>;
}
