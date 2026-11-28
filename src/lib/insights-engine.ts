import { getPhase, type CycleEntry } from "@/lib/cycle";

export type TreatInsight = {
  title: string;
  text: string;
  sampleSize: number;
};

type Log = { day: number; entry: CycleEntry };

function validLogs(entries: Record<number, CycleEntry>): Log[] {
  return Object.entries(entries)
    .map(([day, entry]) => ({ day: Number(day), entry }))
    .filter(({ day, entry }) => Number.isInteger(day) && day >= 1 && day <= 28 && Number.isFinite(entry?.pain))
    .filter(({ entry }) => entry.pain > 0 || entry.symptoms.length > 0 || Boolean(entry.action) || typeof entry.sleepHours === "number" || typeof entry.energy === "number")
    .sort((a, b) => a.day - b.day);
}

function average(logs: Log[]) {
  return logs.reduce((sum, log) => sum + log.entry.pain, 0) / logs.length;
}

function differencePercent(value: number, baseline: number) {
  return baseline > 0 ? Math.round(((value - baseline) / baseline) * 100) : 0;
}

function getSleepInsight(logs: Log[]): TreatInsight | null {
  const withSleep = logs.filter(({ entry }) => typeof entry.sleepHours === "number");
  const short = withSleep.filter(({ entry }) => (entry.sleepHours ?? 0) < 6.5);
  const enough = withSleep.filter(({ entry }) => (entry.sleepHours ?? 0) >= 6.5);
  if (short.length < 2 || enough.length < 2) return null;
  const delta = average(short) - average(enough);
  const change = Math.abs(differencePercent(average(short), average(enough)));
  return {
    title: "Sommeil ↔ douleur pelvienne",
    text: delta > 0.2
      ? `Douleur moyenne +${change} % lors de ${short.length} nuits < 6 h 30. Association à confirmer.`
      : `Pas de douleur plus forte après < 6 h 30 dans tes saisies. Continue d’observer.`,
    sampleSize: withSleep.length,
  };
}

function getSymptomInsight(logs: Log[]): TreatInsight | null {
  if (logs.length < 3) return null;
  const symptomNames = [...new Set(logs.flatMap(({ entry }) => entry.symptoms))]
    .filter((symptom) => symptom !== "Tout va bien");
  const ranked = symptomNames
    .map((symptom) => ({ symptom, occurrences: logs.filter(({ entry }) => entry.symptoms.includes(symptom)) }))
    .sort((a, b) => b.occurrences.length - a.occurrences.length);
  const mostCommon = ranked[0];
  if (!mostCommon || mostCommon.occurrences.length < 2) return null;

  const withSymptom = mostCommon.occurrences;
  const withoutSymptom = logs.filter(({ entry }) => !entry.symptoms.includes(mostCommon.symptom));
  if (withoutSymptom.length >= 2) {
    const symptomPain = average(withSymptom);
    const otherPain = average(withoutSymptom);
    const percent = Math.abs(differencePercent(symptomPain, otherPain));
    return {
      title: `${mostCommon.symptom} ↔ douleur`,
      text: symptomPain > otherPain
        ? `Douleur moyenne +${percent} % les jours avec « ${mostCommon.symptom} ». Tendance à confirmer.`
        : `« ${mostCommon.symptom} » noté ${withSymptom.length} fois sur ${logs.length} jours. Aucun écart net observé.`,
      sampleSize: logs.length,
    };
  }

  return {
    title: `${mostCommon.symptom} revient dans ton journal`,
    text: `« ${mostCommon.symptom} » noté ${withSymptom.length} fois sur ${logs.length} jours. À suivre au fil du cycle.`,
    sampleSize: logs.length,
  };
}

function getPhaseInsight(logs: Log[]): TreatInsight | null {
  if (logs.length < 4) return null;
  const groups = new Map<string, Log[]>();
  for (const log of logs) {
    const phase = getPhase(log.day).name;
    groups.set(phase, [...(groups.get(phase) ?? []), log]);
  }
  const substantial = [...groups.entries()].filter(([, items]) => items.length >= 2);
  if (substantial.length < 2) return null;
  const [highestPhase, highestLogs] = substantial.sort((a, b) => average(b[1]) - average(a[1]))[0];
  const overall = average(logs);
  if (average(highestLogs) <= overall + 0.5) return null;
  return {
    title: `Douleur plus marquée en phase ${highestPhase.toLowerCase()}`,
    text: `Phase ${highestPhase.toLowerCase()} : ${average(highestLogs).toFixed(1)}/10 en moyenne sur ${highestLogs.length} jours. Repère à confirmer.`,
    sampleSize: logs.length,
  };
}

function getReliefInsight(logs: Log[]): TreatInsight | null {
  const withAction = logs.filter(({ entry }) => Boolean(entry.action));
  const withoutAction = logs.filter(({ entry }) => !entry.action);
  if (withAction.length < 2 || withoutAction.length < 2) return null;
  const relieved = average(withAction);
  const comparison = average(withoutAction);
  const points = comparison - relieved;
  if (points < 0.5) return null;
  return {
    title: "Un geste qui t’accompagne",
    text: `Douleur moyenne −${points.toFixed(1)} pt les jours avec ${withAction[0].entry.action}. Association personnelle à confirmer.`,
    sampleSize: logs.length,
  };
}

export function getTreatInsight(currentDay: number, entries: Record<number, CycleEntry>): TreatInsight {
  const logs = validLogs(entries);
  const insight = getSleepInsight(logs) ?? getReliefInsight(logs) ?? getSymptomInsight(logs) ?? getPhaseInsight(logs);
  if (insight) return insight;

  const phase = getPhase(currentDay);
  return {
    title: `Un repère pour la phase ${phase.name.toLowerCase()}`,
    text: logs.length > 0
      ? `${logs.length} jours avec ressenti notés. Les tendances se dessineront avec tes prochains check-ins.`
      : `Jour ${currentDay} · ${phase.name}. Peu de ressentis notés pour l’instant : l’analyse se précisera avec le temps.`,
    sampleSize: logs.length,
  };
}
