import { useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import { MascotAvatar } from "@/components/mascot-avatar";
import { bodyZones, readBodyMapZones } from "@/lib/body-map";
import type { LessonAnswers } from "@/lib/program-progress";
import styles from "./body-map-selector.module.css";

const sensations = [
  ["tiraillements", "⚡ Tiraillements"],
  ["brulure", "🔥 Brûlure"],
  ["crampes", "🌀 Crampes"],
  ["gonflement", "🎈 Gonflement"],
  ["fatigue", "🔋 Fatigue"],
] as const;
const cycleMoments = [
  ["regles", "🩸 Règles"],
  ["ovulation", "🥚 Ovulation"],
  ["luteale", "🌙 Phase lutéale"],
  ["hors-regles", "✨ Hors règles"],
] as const;

type View = "front" | "back";

export function BodyMapSelector({ answers, change }: { answers: LessonAnswers; change: (key: string, value: string) => void }) {
  const [view, setView] = useState<View>("front");
  const [activeId, setActiveId] = useState<string>();
  const selected = readBodyMapZones(answers);
  const active = selected.find(({ id }) => id === activeId) ?? selected.at(-1);
  const intensity = active?.intensity ?? 0;
  const mood = intensity <= 3 ? "happy" : intensity <= 6 ? "cozy" : "pain";
  const level = intensity <= 3 ? "Gêne légère" : intensity <= 6 ? "Douleur modérée" : "Crise intense";
  const zones = bodyZones.filter(({ side }) => side === view);

  function select(id: string) {
    if (!selected.some((zone) => zone.id === id)) change("zone:" + id, "1");
    setActiveId(id);
  }

  return <div className={styles.selector}>
    <div className={styles.card}>
      <div className={styles.switch} role="group" aria-label="Vue de la silhouette">
        <button type="button" className="treat-choice" aria-pressed={view === "front"} onClick={() => setView("front")}>Face</button>
        <button type="button" className="treat-choice" aria-pressed={view === "back"} onClick={() => setView("back")}>Dos</button>
      </div>
      <div className={styles.figure} role="group" aria-label={view === "front" ? "Silhouette de face" : "Silhouette de dos"}>
        <BodySilhouette view={view} />
        {zones.map(({ id, label, x, y }) => {
          const zone = selected.find((item) => item.id === id);
          return <button key={id} type="button" className={styles.point} aria-label={label} aria-pressed={Boolean(zone)}
            data-active={active?.id === id} style={{ left: x / 2.2 + "%", top: y / 2.56 + "%", "--intensity": zone?.intensity ?? 0 } as CSSProperties}
            onClick={() => select(id)}><span /></button>;
        })}
      </div>
      <div className={styles.zoneLabels} role="group" aria-label="Raccourcis des zones">
        {zones.map(({ id, label }) => <button key={id} type="button" className="treat-choice"
          aria-pressed={selected.some((zone) => zone.id === id)} onClick={() => select(id)}>{label.split(" / ")[0]}</button>)}
      </div>
      {selected.length > 0 && <ul className={styles.tags} aria-label="Zones sélectionnées">
        {selected.map(({ id, label, intensity: value }) => <li key={id} data-active={active?.id === id}>
          <button type="button" aria-label={"Régler " + label} onClick={() => setActiveId(id)}>{label.split(" / ")[0]} · {value}/10</button>
          <button type="button" aria-label={"Retirer " + label} onClick={() => change("zone:" + id, "")}><X size={15} aria-hidden="true" /></button>
        </li>)}
      </ul>}
    </div>

    {active && <div className={styles.intensity}>
      <div className={styles.intensityHeader}>
        <div><strong>{active.label}</strong><p className={styles.score}>{intensity} <small>/ 10</small></p><span>{level}</span></div>
        <MascotAvatar mood={mood} size={65} plain paper decorative />
      </div>
      <input type="range" min={1} max={10} value={intensity} aria-label={"Intensité : " + active.label}
        aria-valuetext={intensity + " sur 10, " + level} onChange={(event) => change("zone:" + active.id, event.target.value)} />
      <div className={styles.scale} aria-hidden="true"><span>1–3 · Légère</span><span>4–6 · Modérée</span><span>7–10 · Intense</span></div>
    </div>}

    <Pills title="Ressenti" prefix="sensation:" options={sensations} answers={answers} change={change} />
    <Pills title="Moment du cycle" prefix="cycle:" options={cycleMoments} answers={answers} change={change} />
  </div>;
}

function Pills({ title, prefix, options, answers, change }: {
  title: string; prefix: string; options: readonly (readonly [string, string])[];
  answers: LessonAnswers; change: (key: string, value: string) => void;
}) {
  return <fieldset className={styles.pillGroup}>
    <legend>{title}</legend>
    <div className={styles.zoneLabels}>
      {options.map(([id, label]) => {
        const key = prefix + id;
        const pressed = answers[key] === "1";
        return <button key={id} className="treat-choice" type="button" aria-pressed={pressed}
          onClick={() => change(key, pressed ? "" : "1")}>{label}</button>;
      })}
    </div>
  </fieldset>;
}

function BodySilhouette({ view }: { view: View }) {
  return <svg viewBox="0 0 220 256" aria-hidden="true">
    <ellipse cx="110" cy="246" rx="57" ry="6" className={styles.shadow} />
    <path className={styles.shape} d="M99 43v10c-9 5-24 4-33 15-7 8-8 24-12 39l-9 37-5 13c-2 7 0 13 5 14 5 2 8-4 10-9l4-12 13-32 8-30c2 10 5 18 6 24 1 8-4 16-7 26-3 10-3 20-1 35l6 31 4 27c1 5-5 7-7 11-2 4 1 6 7 6h10c4 0 6-2 6-6l-2-38 7-38h2l7 38-2 38c0 4 2 6 6 6h10c6 0 9-2 7-6-2-4-8-6-7-11l4-27 6-31c2-15 2-25-1-35-3-10-8-18-7-26 1-6 4-14 6-24l8 30 13 32 4 12c2 5 5 11 10 9 5-1 7-7 5-14l-5-13-9-37c-4-15-5-31-12-39-9-11-24-10-33-15V43"/>
    <path className={styles.shape} d="M91 26C91 12 99 5 110 5s19 7 19 21c0 13-9 24-19 24S91 39 91 26Z" />
    {view === "front" ? <g className={styles.lines}>
      <path d="M101 58l9 5 9-5M90 79c5 4 11 5 17 2m6 0c6 3 12 2 17-2M108 102h4M90 140c8 2 15 8 20 14 5-6 12-12 20-14"/>
    </g> : <g className={styles.lines}>
      <path d="M110 55c-3 18-3 31 0 45s3 28 0 43m-21-73c5 7 8 13 9 18m33-18c-5 7-8 13-9 18m-29 51c7-2 13 1 17 7 4-6 10-9 17-7M110 146v13"/>
    </g>}
  </svg>;
}
