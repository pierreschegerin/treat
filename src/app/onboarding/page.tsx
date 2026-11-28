"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from "lucide-react";
import { MascotAvatar } from "@/components/mascot-avatar";
import type { MascotMood } from "@/lib/mascot-moods";
import { PeriodDatePicker } from "@/components/period-date-picker";
import { TreatWaves } from "@/components/treat-waves";
import { Slider } from "@/components/ui/slider";

type Answers = {
  medical?: string;
  age?: string;
  weight?: number | "skip";
  goals?: string[];
  symptoms?: string[];
  lifestyle?: string;
  lastPeriod?: string | "skip";
  cycleLength?: number;
  pain?: string;
  food?: string;
  allergens?: string[];
  household?: string;
};

const ageOptions = ["< 18 ans", "18–24 ans", "25–34 ans", "35–44 ans", "45+ ans"];
const goalOptions = ["🧘‍♀️|Soulager mes douleurs", "📅|Suivre mon cycle et mes symptômes", "🥗|Adapter mon alimentation", "🧠|Apaiser mon mental"];
const symptomOptions = ["🌸|Douleurs menstruelles", "🍽️|Troubles digestifs", "🧠|Difficultés de concentration", "⚖️|Prise de poids", "🌧️|SPM", "💭|Ballonnements", "💤|Fatigue", "🌙|Sommeil", "✨|Autre symptôme"];
const lifestyleOptions = ["🌿|Plutôt calme", "🚶|Actif au quotidien", "🏃|Sportif / très actif"];
const medicalOptions = ["🩺|Diagnostiquée|J'ai un diagnostic posé par un médecin", "🔍|En cours de diagnostic|Je fais des examens / j'attends un avis", "💭|Suspicion / douleurs inexpliquées|J'ai des symptômes mais pas encore de diagnostic", "🌱|Je me renseigne simplement|Pour moi ou une proche"];
const painOptions = ["🌿|Légères / gérables|Gêne ponctuelle", "🌤️|Modérées|Fatigantes, mais je gère", "🌧️|Intenses|Elles bloquent souvent mes journées", "⚡|Imprévisibles|Ça varie énormément selon les jours"];
const foodOptions = ["🍽️|Aucune restriction", "🥦|Anti-inflammatoire|J'essaie déjà de limiter certains aliments", "🌱|Végétarien / végétalien", "🚫|Intolérances spécifiques|Gluten, lactose, FODMAP…"];
const allergyOptions = ["Lactose", "Gluten", "Fruits à coque", "Œufs", "Aucune"];
const steps: { title: string; detail?: string; mood: MascotMood; field?: keyof Answers; options?: string[] }[] = [
  { title: "Où en es-tu dans ton parcours médical ?", mood: "idea", field: "medical", options: medicalOptions },
  { title: "Faisons connaissance", mood: "happy", field: "age" },
  { title: "Quels symptômes te gênent le plus ?", detail: "Tu peux en choisir plusieurs.", mood: "pain", field: "symptoms", options: symptomOptions },
  { title: "Qu’aimerais-tu faire avec Treat ?", detail: "Choisis jusqu’à trois objectifs.", mood: "celebrate", field: "goals", options: goalOptions },
  { title: "À quoi ressemble ton quotidien ?", mood: "idea", field: "lifestyle", options: lifestyleOptions },
  { title: "Quand ont commencé tes dernières règles ?", detail: "Renseigne le premier jour si tu le connais.", mood: "zen", field: "lastPeriod" },
  { title: "Comment décrirais-tu tes douleurs ?", mood: "cozy", field: "pain", options: painOptions },
  { title: "Comment manges-tu au quotidien ?", detail: "Pour te proposer des recettes qui te ressemblent.", mood: "cozy", field: "food", options: foodOptions },
  { title: "Ton espace est prêt", mood: "love" },
];

const draftKey = "treat-onboarding-draft-v1";
type Draft = { step: number; answers: Answers };

function getDraft(): Draft {
  try {
    const saved = JSON.parse(localStorage.getItem(draftKey) ?? "null") as Draft | null;
    if (saved && Number.isInteger(saved.step) && steps[saved.step] && saved.answers) return saved;
  } catch { /* Storage may be unavailable. */ }
  return { step: 0, answers: {} };
}

function Choice({ text, selected, onClick, compact = false }: {
  text: string;
  selected: boolean;
  onClick: () => void;
  compact?: boolean;
}) {
  const [emoji, label, detail] = text.split("|");
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={compact
      ? "treat-choice min-h-11 px-3 py-1.5 text-sm font-bold"
      : "treat-choice flex min-h-14 w-full items-center gap-3 px-3 py-2.5 text-left"}>
      {!compact && <span className="grid size-9 shrink-0 place-items-center onboarding-choice-icon rounded-full text-lg" aria-hidden="true">{emoji}</span>}
      <span className={compact ? undefined : "min-w-0 flex-1"}>
        <span className="block font-bold leading-snug">{label}</span>
        {detail && !compact && <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{detail}</span>}
      </span>
      {!compact && <span className="onboarding-choice-indicator grid size-5 shrink-0 place-items-center rounded-full border-2" aria-hidden="true">{selected && <Check size={13}/>}</span>}
    </button>
  );
}

const subscribeToHydration = () => () => {};

export default function OnboardingPage() {
  const hydrated = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  return <Onboarding key={String(hydrated)} initialDraft={hydrated ? getDraft() : { step: 0, answers: {} }} />;
}

function Onboarding({ initialDraft }: { initialDraft: Draft }) {
  const router = useRouter();
  const [{ step, answers }, setDraft] = useState(initialDraft);
  const [error, setError] = useState("");
  const { title, detail, mood, field, options } = steps[step];
  const done = step === steps.length - 1;
  const selected = field ? answers[field] : undefined;
  const multiple = field === "symptoms" || field === "goals";
  const weightSkipped = answers.weight === "skip";
  const cycleLength = answers.cycleLength ?? 28;
  const canContinue = done || (Array.isArray(selected) ? selected.length > 0 : Boolean(selected));

  function saveDraft(next: Draft) {
    setDraft(next);
    try { localStorage.setItem(draftKey, JSON.stringify(next)); } catch { /* Final submission reports storage errors. */ }
  }

  function update<K extends keyof Answers>(key: K, value: Answers[K]) {
    saveDraft({ step, answers: { ...answers, [key]: value } });
  }

  function choose(option: string) {
    if (!field) return;
    if (!multiple) {
      update(field, option);
      return;
    }
    const current = answers[field] ?? [];
    if (current.includes(option)) update(field, current.filter((value) => value !== option));
    else if (field !== "goals" || current.length < 3) update(field, [...current, option]);
  }

  function toggleAllergen(option: string) {
    const current = answers.allergens ?? [];
    const next = current.includes(option) ? current.filter((value) => value !== option)
      : option === "Aucune" ? [option] : [...current.filter((value) => value !== "Aucune"), option];
    update("allergens", next);
  }

  function next() {
    const completedAnswers = field === "lastPeriod" && answers.lastPeriod !== "skip"
      ? { ...answers, cycleLength } : answers;
    if (!done) {
      saveDraft({ step: step + 1, answers: completedAnswers });
      window.scrollTo(0, 0);
      return;
    }
    try {
      localStorage.setItem("treat-onboarding", JSON.stringify({ ...completedAnswers, completedAt: new Date().toISOString() }));
      localStorage.removeItem(draftKey);
    } catch {
      setError("Les réponses n’ont pas pu être enregistrées sur cet appareil.");
      return;
    }
    router.push("/");
  }

  function goBack() {
    if (step === 0) router.push("/welcome");
    else {
      saveDraft({ step: step - 1, answers });
      window.scrollTo(0, 0);
    }
  }

  return (
    <div className="onboarding-form relative isolate flex min-h-dvh flex-col overflow-hidden px-5 pt-[calc(env(safe-area-inset-top)+1rem)] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <TreatWaves className="opacity-55" />
      <header className="flex items-start gap-3">
        <button type="button" onClick={goBack} aria-label="Retour" className="treat-choice grid size-11 shrink-0 place-items-center text-primary"><ArrowLeft size={18} /></button>
        <div className="mr-11 flex flex-1 flex-col items-center gap-1.5 pt-2">
          <progress aria-label="Progression du questionnaire" max={steps.length} value={step + 1}
            className="onboarding-progress h-2 w-full overflow-hidden rounded-full" />
          <span className="text-xs font-bold text-muted-foreground">{step + 1} / {steps.length}</span>
        </div>
      </header>

      <div key={step} className={`flex flex-1 flex-col gap-5 pb-8 ${done ? "justify-center" : ""}`}>
        <div className="flex flex-col items-center gap-2 text-center">
          {!done && <MascotAvatar mood={mood} plain decorative className="w-28" />}
          <h1 className="max-w-[24ch] text-xl leading-[26px] font-bold">{title}</h1>
          {detail && <p className="text-sm font-medium text-coral-ink">{detail}</p>}
        </div>

        {options && <div role="group" aria-label={title} className={field === "symptoms" ? "flex flex-wrap gap-2" : "grid gap-2"}>
          {options.map((option) => (
            <Choice key={option} text={option} compact={field === "symptoms"}
              selected={Array.isArray(selected) ? selected.includes(option) : selected === option}
              onClick={() => choose(option)} />
          ))}
        </div>}

        {field === "age" && (
          <>
            <fieldset>
              <legend className="mb-2 font-bold">Ton âge</legend>
              <div className="flex flex-wrap gap-2">
                {ageOptions.map((age) => <Choice key={age} text={`|${age}`} compact selected={answers.age === age} onClick={() => update("age", age)}/>)}
              </div>
            </fieldset>
            <div className="treat-card p-4">
              <p className="mb-3 flex justify-between gap-2 font-bold"><span>Ton poids (facultatif)</span><span>{weightSkipped ? "Non renseigné" : `${answers.weight ?? 65} kg`}</span></p>
              <Slider value={typeof answers.weight === "number" ? answers.weight : 65}
                onValueChange={(value) => update("weight", typeof value === "number" ? value : value[0] ?? 65)}
                min={40} max={120} step={1} aria-label="Ton poids en kilogrammes" />
              <button type="button" aria-pressed={weightSkipped} onClick={() => update("weight", weightSkipped ? 65 : "skip")} className="treat-choice mt-4 min-h-11 px-3 text-sm font-bold">Je préfère passer</button>
            </div>
          </>
        )}

        {field === "lastPeriod" && (
          <div className="grid gap-3">
            <PeriodDatePicker value={answers.lastPeriod === "skip" ? undefined : answers.lastPeriod}
              onChange={(date) => update("lastPeriod", date)} />
            <div className="treat-card flex items-center justify-between gap-2 p-3">
              <p className="text-sm font-bold">Durée moyenne du cycle</p>
              <div className="flex items-center gap-2">
                <button type="button" aria-label="Diminuer la durée" disabled={cycleLength <= 15} onClick={() => update("cycleLength", cycleLength - 1)} className="treat-choice grid size-11 place-items-center disabled:opacity-50"><Minus size={15}/></button>
                <output className="min-w-8 text-center text-sm font-bold tabular-nums">{cycleLength} j</output>
                <button type="button" aria-label="Augmenter la durée" disabled={cycleLength >= 90} onClick={() => update("cycleLength", cycleLength + 1)} className="treat-choice grid size-11 place-items-center disabled:opacity-50"><Plus size={15}/></button>
              </div>
            </div>
            <Choice text="♡|Je ne sais pas / je préfère passer" selected={answers.lastPeriod === "skip"} onClick={() => update("lastPeriod", "skip")} />
          </div>
        )}

        {field === "food" && (
          <>
            <fieldset>
              <legend className="mb-2 text-sm font-bold">Allergies et intolérances (facultatif)</legend>
              <div className="flex flex-wrap gap-2">
                {allergyOptions.map((option) => <Choice key={option} compact text={`|${option}`} selected={answers.allergens?.includes(option) ?? false} onClick={() => toggleAllergen(option)}/>)}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-sm font-bold">Personnes au foyer (facultatif)</legend>
              <div className="flex flex-wrap gap-2">
                {["1", "2", "3", "4+"].map((option) => <Choice key={option} compact text={`|${option}`} selected={answers.household === option} onClick={() => update("household", option)}/>)}
              </div>
            </fieldset>
          </>
        )}

        {done && (
          <div className="flex flex-col items-center gap-3 text-center">
            <MascotAvatar mood={mood} plain decorative className="w-full max-w-64" />
            <p className="font-medium text-coral-ink">On va avancer ensemble, un petit pas à la fois.</p>
            <p className="max-w-[32ch] text-sm leading-relaxed text-muted-foreground">Chaque check-in allume un rayon de ton soleil. Les couleurs te montrent les phases du cycle.</p>
          </div>
        )}
      </div>

      {error && <p role="alert" className="mb-2 text-center text-sm font-bold text-coral-ink">{error}</p>}
      <button type="button" onClick={next} disabled={!canContinue} className="treat-primary onboarding-next mx-auto min-h-14 w-full max-w-xs">
        {done ? "Découvrir mon espace" : "Continuer"} <ArrowRight size={18} aria-hidden="true"/>
      </button>
    </div>
  );
}
