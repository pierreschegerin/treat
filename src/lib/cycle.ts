export type CycleEntry = {
  pain: number;
  symptoms: string[];
  action: string | null;
  /** Optional fields are accepted for locally stored check-ins from newer builds. */
  energy?: number;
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
  { number: 1, from: 1, to: 5, name: "Menstruations", title: "Cocon & repos", subtitle: "Écoute ton corps et ralentis", color: "#C97867", dark: "#A95B4E", pale: "#F7E7E1", tip: "Une pause avec une bouillotte peut aider à relâcher les tensions." },
  { number: 2, from: 6, to: 13, name: "Folliculaire", title: "Renaissance", subtitle: "L'énergie revient doucement", color: "#8AA889", dark: "#668466", pale: "#E9F1E6", tip: "Si l'envie est là, quelques minutes de mouvement doux suffisent." },
  { number: 3, from: 14, to: 16, name: "Ovulation", title: "Éclat", subtitle: "Pic de vitalité et de clarté", color: "#D5A554", dark: "#A57831", pale: "#FBF0D8", tip: "Profite de ton élan si tu en as envie, sans chercher à tout faire." },
  { number: 4, from: 17, to: 28, name: "Lutéale", title: "Douceur & prévention", subtitle: "Prépare ton corps en douceur", color: "#A38CAC", dark: "#7C6688", pale: "#F1EAF2", tip: "Prévoir un moment plus calme peut rendre les prochains jours plus doux." },
] as const;

export function getPhase(day: number) {
  return phases.find((phase) => day >= phase.from && day <= phase.to) ?? phases[0];
}

export const wellbeingChests: Record<number, { title: string; text: string; emoji: string }> = {
  5: { title: "Un cocon pour la suite", text: "La fin des règles mérite aussi de la douceur. Bois quelque chose que tu aimes et prends ton temps.", emoji: "🧸" },
  14: { title: "Une étincelle pour toi", text: "Ton énergie peut varier, même aujourd'hui. Choisis ce qui te nourrit sans te mettre la pression.", emoji: "✨" },
  21: { title: "Ton petit refuge", text: "Si les symptômes arrivent, alléger ton programme est une façon de prendre soin de toi.", emoji: "🎁" },
  28: { title: "La boucle continue", text: "Chaque cycle est différent. Ce que tu as ressenti compte, sans score à atteindre.", emoji: "💝" },
};
