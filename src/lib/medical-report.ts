import { CYCLE_STORAGE_KEY, initialCycleState, type CycleEntry, type CycleState } from "@/lib/cycle";

export const ONBOARDING_STORAGE_KEY = "treat-onboarding";

type Onboarding = {
  medical?: string;
  age?: string;
  pain?: string;
  food?: string;
};

type ReportDay = {
  date: Date;
  cycleDay: number;
  pain: number;
  symptoms: string[];
  action: string | null;
  isLocal: boolean;
};

export type MedicalReport = {
  generatedAt: Date;
  periodStart: Date;
  periodEnd: Date;
  age: string;
  diagnosis: string;
  diet: string;
  meanPain: string;
  severeDays: number;
  cycleLength: number;
  impact: number;
  localDays: number;
  symptomRates: { label: string; percentage: number }[];
  heatRelief: number;
  physiotherapyChange: number;
};

const SAMPLE_SIZE = 90;
const demoSymptoms = [
  { label: "Douleurs pelviennes", rate: 78, key: "Douleurs pelviennes" },
  { label: "Fatigue", rate: 65, key: "Fatigue" },
  { label: "Troubles digestifs / ballonnements", rate: 52, key: "Ballonnements" },
  { label: "Lombalgies", rate: 40, key: "Lombalgies" },
];

function splitOption(option: string | undefined, fallback: string) {
  if (!option) return fallback;
  return option.split("|")[1]?.trim() || fallback;
}

function safeOnboarding(raw: string | null): Onboarding {
  try {
    const value: unknown = raw ? JSON.parse(raw) : null;
    return value && typeof value === "object" ? value as Onboarding : {};
  } catch { return {}; }
}

function safeCycle(raw: string | null): CycleState {
  try {
    const value: unknown = raw ? JSON.parse(raw) : null;
    if (!value || typeof value !== "object") return initialCycleState;
    const saved = value as Partial<CycleState>;
    return {
      currentDay: Number.isInteger(saved.currentDay) && (saved.currentDay ?? 0) >= 1 && (saved.currentDay ?? 0) <= 28 ? saved.currentDay! : initialCycleState.currentDay,
      entries: saved.entries && typeof saved.entries === "object" ? saved.entries : initialCycleState.entries,
    };
  } catch { return initialCycleState; }
}

function makeDemoDay(index: number, date: Date, currentDay: number): ReportDay {
  const cycleDay = ((currentDay - 1 - ((SAMPLE_SIZE - 1 - index) % 28) + 28) % 28) + 1;
  const wave = (index * 37 + 11) % 100;
  const basePain = cycleDay <= 3 ? 7 : cycleDay <= 5 ? 5 : cycleDay >= 22 ? 5 : cycleDay >= 14 && cycleDay <= 16 ? 3 : 2;
  const variation = (index * 13) % 4 - 1;
  const pain = Math.max(0, Math.min(10, basePain + variation));
  const symptoms = demoSymptoms.filter(({ rate }) => wave < rate).map(({ key }) => key);
  const action = pain >= 6 && index % 3 !== 0 ? index % 2 === 0 ? "Bouillotte posée" : "Étirement 5 min" : null;
  return { date, cycleDay, pain, symptoms, action, isLocal: false };
}

function readReportDays(cycle: CycleState, now: Date): ReportDay[] {
  const days = Array.from({ length: SAMPLE_SIZE }, (_, index) => {
    const date = new Date(now);
    date.setHours(12, 0, 0, 0);
    date.setDate(now.getDate() - (SAMPLE_SIZE - 1 - index));
    return makeDemoDay(index, date, cycle.currentDay);
  });

  // The current cycle is the only dated journal available, so use its entries only
  // for days with an actual non-empty check-in and leave other dates as demo data.
  for (const [rawDay, entry] of Object.entries(cycle.entries)) {
    const cycleDay = Number(rawDay);
    if (!Number.isInteger(cycleDay) || cycleDay < 1 || cycleDay > 28 || !entry) continue;
    const hasRecordedContent = entry.pain > 0 || entry.symptoms.length > 0 || Boolean(entry.action);
    if (!hasRecordedContent) continue;
    const dayIndex = days.findLastIndex((day) => day.cycleDay === cycleDay);
    if (dayIndex >= 0) days[dayIndex] = { ...days[dayIndex], pain: entry.pain, symptoms: entry.symptoms, action: entry.action, isLocal: true };
  }
  return days;
}

function toPercent(count: number, total: number) {
  return total ? Math.round((count / total) * 100) : 0;
}

export function buildMedicalReport(onboardingRaw: string | null, cycleRaw: string | null, now = new Date()): MedicalReport {
  const onboarding = safeOnboarding(onboardingRaw);
  const cycle = safeCycle(cycleRaw);
  const days = readReportDays(cycle, now);
  const meanPain = days.reduce((sum, day) => sum + day.pain, 0) / days.length;
  const localCheckins = days.filter((day) => day.isLocal);
  const impactByAnswer: Record<string, number> = {
    "🌿|Légères / gérables|Gêne ponctuelle": 24,
    "🌤️|Modérées|Fatigantes, mais je gère": 43,
    "🌧️|Intenses|Elles bloquent souvent mes journées": 72,
    "⚡|Imprévisibles|Ça varie énormément selon les jours": 58,
  };
  const impact = impactByAnswer[onboarding.pain ?? ""] ?? 56;
  const age = onboarding.age ?? "Non renseigné";
  const diagnosis = splitOption(onboarding.medical, "Non renseigné");
  const diet = splitOption(onboarding.food, "Non renseigné");

  return {
    generatedAt: new Date(now),
    periodStart: days[0].date,
    periodEnd: days[days.length - 1].date,
    age,
    diagnosis,
    diet,
    meanPain: meanPain.toFixed(1),
    severeDays: days.filter((day) => day.pain >= 7).length,
    cycleLength: 28,
    impact,
    localDays: days.filter((day) => day.isLocal).length,
    symptomRates: demoSymptoms.map(({ label, key, rate }) => {
      const observed = localCheckins;
      if (observed.length < 2) return { label, percentage: rate };
      const matches = (day: ReportDay) => key === "Douleurs pelviennes"
        ? day.symptoms.some((symptom) => /crampes|pelvien/i.test(symptom)) || day.pain >= 7
        : day.symptoms.includes(key) || (key === "Troubles digestifs" && /digestif/i.test(day.symptoms.join(" ")));
      return { label, percentage: toPercent(observed.filter((day) => matches(day) || (key === "Ballonnements" && /digestif/i.test(day.symptoms.join(" ")))).length, observed.length) };
    }),
    heatRelief: 70,
    physiotherapyChange: 2,
  };
}

export function loadMedicalReport(now = new Date()) {
  try {
    return buildMedicalReport(
      window.localStorage.getItem(ONBOARDING_STORAGE_KEY),
      window.localStorage.getItem(CYCLE_STORAGE_KEY),
      now,
    );
  } catch {
    return buildMedicalReport(null, null, now);
  }
}

export function formatReportDate(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "long", year: "numeric" }).format(date);
}
