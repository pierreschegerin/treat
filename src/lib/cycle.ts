import type { MascotMood } from "@/lib/mascot-moods";

export type CycleEntry = {
  pain: number;
  symptoms: string[];
  action: string | null;
  /** Optional fields are accepted for locally stored check-ins from newer builds. */
  energy?: number;
  mood?: MascotMood;
  sleepHours?: number;
  /** Calendar timestamp for accurately plotting new check-ins in profile history. */
  recordedAt?: string;
};

export type CycleState = {
  currentDay: number;
  entries: Record<number, CycleEntry>;
};

export const CYCLE_STORAGE_KEY = "treat-cycle-v1";

export const initialCycleState: CycleState = {
  currentDay: 14,
  entries: Object.fromEntries([1, 2, 3, 4, 5, 7, 8, 10].map((day) => [day, { pain: 0, symptoms: [], action: null }])),
};

export const phases = [
  { number: 1, from: 1, to: 5, name: "Menstruations", title: "Cocon & repos", subtitle: "Écoute ton corps et ralentis", color: "#F2647A", dark: "#A95B4E", pale: "#FCE0E4", tip: "Une pause avec une bouillotte peut aider à relâcher les tensions." },
  { number: 2, from: 6, to: 13, name: "Folliculaire", title: "Renaissance", subtitle: "L'énergie revient doucement", color: "#7FB591", dark: "#668466", pale: "#E3F1E6", tip: "Si l'envie est là, quelques minutes de mouvement doux suffisent." },
  { number: 3, from: 14, to: 16, name: "Ovulation", title: "Éclat", subtitle: "Pic de vitalité et de clarté", color: "#FFC23D", dark: "#A57831", pale: "#FFF6DC", tip: "Profite de ton élan si tu en as envie, sans chercher à tout faire." },
  { number: 4, from: 17, to: 28, name: "Lutéale", title: "Douceur & prévention", subtitle: "Prépare ton corps en douceur", color: "#B9A3E8", dark: "#7C6688", pale: "#EEE8FB", tip: "Prévoir un moment plus calme peut rendre les prochains jours plus doux." },
] as const;

export function getPhase(day: number) {
  return phases.find((phase) => day >= phase.from && day <= phase.to) ?? phases[0];
}

export function getCheckinMood(entry: CycleEntry | undefined): MascotMood {
  if ((entry?.pain ?? 0) >= 7 || entry?.mood === "pain") return "pain";
  if (entry?.symptoms?.includes("Fatigue") || entry?.mood === "tired" || entry?.mood === "cozy" || (entry?.energy ?? 5) <= 3) return "tired";
  return "happy";
}

export const wellbeingChests: Record<number, { title: string; text: string; emoji: string }> = {
  5: { title: "Un cocon pour la suite", text: "La fin des règles mérite aussi de la douceur. Bois quelque chose que tu aimes et prends ton temps.", emoji: "🧸" },
  14: { title: "Une étincelle pour toi", text: "Ton énergie peut varier, même aujourd'hui. Choisis ce qui te nourrit sans te mettre la pression.", emoji: "✨" },
  21: { title: "Ton petit refuge", text: "Si les symptômes arrivent, alléger ton programme est une façon de prendre soin de toi.", emoji: "🎁" },
  28: { title: "La boucle continue", text: "Chaque cycle est différent. Ce que tu as ressenti compte, sans score à atteindre.", emoji: "💝" },
};
