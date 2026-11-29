import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import { MascotAvatar } from "@/components/mascot-avatar";
import { BODY_MAP_HEIGHT, BODY_MAP_WIDTH, bodyZones, readBodyMapZones } from "@/lib/body-map";
import { withBasePath } from "@/lib/assets";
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
        <Image src={withBasePath("/images/body-map/" + view + ".svg")} width={BODY_MAP_WIDTH} height={BODY_MAP_HEIGHT} alt="" />
        {zones.map(({ id, label, x, y }) => {
          const zone = selected.find((item) => item.id === id);
          return <button key={id} type="button" className={styles.point} aria-label={label} aria-pressed={Boolean(zone)}
            data-active={active?.id === id} style={{ left: (x / BODY_MAP_WIDTH) * 100 + "%", top: (y / BODY_MAP_HEIGHT) * 100 + "%", "--intensity": zone?.intensity ?? 0 } as CSSProperties}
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
        <MascotAvatar mood={mood} size={65} plain decorative />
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
