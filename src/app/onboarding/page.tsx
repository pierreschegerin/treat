"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import Image from "next/image";
import { TreatMascot } from "@/components/treat-mascot";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { PeriodDatePicker } from "@/components/period-date-picker";
import { withBasePath } from "@/lib/assets";

type Answers = {
  medical?: string;
  age?: string;
  weight?: number | "skip";
  goals?: string[];
  symptoms?: string[];
  lifestyle?: string;
  lastPeriod?: string | "skip";
  pain?: string;
  food?: string;
};
type TapTarget = HTMLButtonElement;

const ageOptions = ["< 18 ans", "18–24 ans", "25–34 ans", "35–44 ans", "45+ ans"];
const goalOptions = ["🧘‍♀️|Soulager mes douleurs", "📅|Suivre mon cycle et mes symptômes", "🥗|Adapter mon alimentation", "🧠|Apaiser mon mental"];
const symptomOptions = ["🌸|Douleurs menstruelles", "🍽️|Troubles digestifs", "🧠|Difficultés de concentration", "⚖️|Prise de poids", "🌧️|SPM", "✨|Autre symptôme"];
const lifestyleOptions = ["🌿|Plutôt calme", "🚶|Actif au quotidien", "🏃|Sportif / très actif"];
const medicalOptions = ["🩺|Diagnostiquée|J'ai un diagnostic posé par un médecin", "🔍|En cours de diagnostic|Je fais des examens / j'attends un avis", "💭|Suspicion / douleurs inexpliquées|J'ai des symptômes mais pas encore de diagnostic", "🌱|Je me renseigne simplement|Pour moi ou une proche"];
const painOptions = ["🌿|Légères / gérables|Gêne ponctuelle", "🌤️|Modérées|Fatigantes, mais je gère", "🌧️|Intenses|Elles bloquent souvent mes journées", "⚡|Imprévisibles|Ça varie énormément selon les jours"];
const foodOptions = ["🍽️|Aucune restriction", "🥦|Anti-inflammatoire|J'essaie déjà de limiter certains aliments", "🌱|Végétarien / végétalien", "🚫|Intolérances spécifiques|Gluten, lactose, FODMAP…"];
const prompts = [
  "Où en es-tu dans ton parcours ?",
  "Faisons connaissance !",
  "Qu’est-ce qui te ferait du bien ?",
  "On prend en compte ce que tu ressens.",
  "À quoi ressemble ton quotidien ?",
  "On repère aussi ton cycle, à ton rythme.",
  "Quel impact ont les douleurs ?",
  "Quelles sont tes préférences ?",
  "Merci ! Ton espace Treat est prêt.",
];

function Choice({ text, selected, onClick, multi = false }: { text: string; selected: boolean; onClick: () => void; multi?: boolean }) {
  const [emoji, label, detail] = text.split("|");
  const lastTouch = useRef<{ target: TapTarget; at: number } | null>(null);

  function handlePointerDown(event: React.PointerEvent<TapTarget>) {
    if (event.pointerType === "touch") event.currentTarget.setAttribute("data-tap-pressed", "true");
  }
  function handlePointerUp(event: React.PointerEvent<TapTarget>) {
    if (event.pointerType !== "touch") return;
    const target = event.currentTarget;
    lastTouch.current = { target, at: Date.now() };
    onClick();
    window.setTimeout(() => target.removeAttribute("data-tap-pressed"), 150);
  }
  function handleClick(event: React.MouseEvent<TapTarget>) {
    const touch = lastTouch.current;
    if (touch?.target === event.currentTarget && Date.now() - touch.at < 800) {
      lastTouch.current = null;
      return;
    }
    onClick();
  }

  return (
    <button
      type="button"
      data-tap-animated="true"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={(event) => event.currentTarget.removeAttribute("data-tap-pressed")}
      onClick={handleClick}
      aria-pressed={selected}
      className={`flex w-full items-center gap-3 rounded-2xl border-2 border-b-4 px-4 py-4 text-left text-base font-semibold shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md active:shadow-none ${selected ? "border-[#ae7b6d] border-b-[#8d5c50] bg-[#f6e8e2] text-[#775349]" : "border-[#ece3da] border-b-[#ded3c8] bg-white text-[#514C46] hover:bg-[#fffaf7]"}`}
    >
      <span className="text-3xl">{emoji}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-bold leading-snug">{label}</span>
        {detail && <span className="mt-1 block text-sm font-semibold leading-snug text-[#6B635D]">{detail}</span>}
      </span>
      {selected && <span className="grid size-6 place-items-center rounded-full bg-[#a36f61] text-white"><Check size={14} /></span>}
      {multi && !selected && <span className="size-5 rounded-md border-2 border-[#ded6ce]" />}
    </button>
  );
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [weightSkipped, setWeightSkipped] = useState(false);
  const options = useMemo(() => {
    if (step === 0) return medicalOptions;
    if (step === 2) return goalOptions;
    if (step === 3) return symptomOptions;
    if (step === 4) return lifestyleOptions;
    if (step === 6) return painOptions;
    if (step === 7) return foodOptions;
    return [];
  }, [step]);
  const canContinue = step === 0 ? !!answers.medical
    : step === 1 ? !!answers.age
      : step === 2 ? !!answers.goals?.length
        : step === 3 ? !!answers.symptoms?.length
          : step === 4 ? !!answers.lifestyle
            : step === 5 ? !!answers.lastPeriod
              : step === 6 ? !!answers.pain
                : step === 7 ? !!answers.food
                  : true;

  function update<K extends keyof Answers>(key: K, value: Answers[K]) {
    setAnswers((current) => ({ ...current, [key]: value }));
  }
  function toggleGoal(option: string) {
    setAnswers((current) => {
      const goals = current.goals ?? [];
      return { ...current, goals: goals.includes(option) ? goals.filter((item) => item !== option) : goals.length < 3 ? [...goals, option] : goals };
    });
  }
  function toggleSymptom(option: string) {
    setAnswers((current) => {
      const symptoms = current.symptoms ?? [];
      return { ...current, symptoms: symptoms.includes(option) ? symptoms.filter((item) => item !== option) : [...symptoms, option] };
    });
  }
  function next() {
    if (step < 8) {
      setStep((current) => current + 1);
      return;
    }
    localStorage.setItem("treat-onboarding", JSON.stringify({ ...answers, completedAt: new Date().toISOString() }));
    router.push("/");
  }
  function tapHandlers(action: () => void) {
    return {
      "data-tap-animated": true,
      onPointerDown: (event: React.PointerEvent<TapTarget>) => {
        if (event.pointerType === "touch") event.currentTarget.setAttribute("data-tap-pressed", "true");
      },
      onPointerUp: (event: React.PointerEvent<TapTarget>) => {
        if (event.pointerType !== "touch") return;
        const target = event.currentTarget;
        target.dataset.tapActivatedAt = String(Date.now());
        action();
        window.setTimeout(() => target.removeAttribute("data-tap-pressed"), 150);
      },
      onPointerCancel: (event: React.PointerEvent<TapTarget>) => event.currentTarget.removeAttribute("data-tap-pressed"),
      onClick: (event: React.MouseEvent<TapTarget>) => {
        const lastTouchAt = Number(event.currentTarget.dataset.tapActivatedAt);
        if (lastTouchAt && Date.now() - lastTouchAt < 800) {
          delete event.currentTarget.dataset.tapActivatedAt;
          return;
        }
        action();
      },
    };
  }

  function choose(option: string) {
    if (step === 0) update("medical", option);
    else if (step === 2) toggleGoal(option);
    else if (step === 3) toggleSymptom(option);
    else if (step === 4) update("lifestyle", option);
    else if (step === 6) update("pain", option);
    else if (step === 7) update("food", option);
  }
  function isSelected(option: string) {
    if (step === 0) return answers.medical === option;
    if (step === 2) return answers.goals?.includes(option) ?? false;
    if (step === 3) return answers.symptoms?.includes(option) ?? false;
    if (step === 4) return answers.lifestyle === option;
    if (step === 6) return answers.pain === option;
    if (step === 7) return answers.food === option;
    return false;
  }
  const goBack = () => step ? setStep(step - 1) : router.push("/welcome");
  const badges = [answers.goals?.some((item) => item.includes("douleurs")) ? "Kiné douce" : "Suivi de cycle", answers.goals?.some((item) => item.includes("alimentation")) ? "Recettes adaptées" : "Journal de symptômes", answers.goals?.some((item) => item.includes("mental")) ? "Soutien émotionnel" : "À ton rythme"];

  return (
    <main className="flex min-h-[100dvh] flex-col px-5 pt-[calc(env(safe-area-inset-top)+.75rem)]">
      <header className="mb-5 flex items-center gap-3">
        <button type="button" {...tapHandlers(goBack)} aria-label="Retour" className="grid size-10 place-items-center rounded-full bg-white text-[#6A635C]"><ArrowLeft size={19} /></button>
        <div className="flex flex-1 gap-1.5" aria-label={`Étape ${step + 1} sur 9`}>
          {Array.from({ length: 9 }, (_, index) => <div key={index} className={`h-2 flex-1 overflow-hidden rounded-full ${index <= step ? "bg-[#a36f61]" : "bg-[#e9e2da]"}`}><div className={`h-full rounded-full transition-all duration-500 ${index < step ? "w-full bg-[#a36f61]" : index === step ? "w-1/2 bg-[#c48e7d]" : "w-0"}`} /></div>)}
        </div>
        <span className="text-sm font-semibold text-[#825C51]">{step + 1}/9</span>
      </header>

      <div key={step} className="step-enter flex-1 pb-5">
        <div className="mb-4 flex items-center gap-3"><TreatMascot expression={step} size={104} /><div className="relative rounded-[24px] bg-white px-4 py-3.5 text-lg font-bold leading-snug text-[#554A43] shadow-md">{prompts[step]}</div></div>

        {step < 8 ? (
          <>
            <h1 className="mb-5 text-[27px] font-bold leading-tight tracking-[-.03em] text-[#393A37]">
              {[
                "Où en es-tu dans ton parcours médical ?",
                "Quel est ton profil ?",
                "Quel est ton objectif principal avec Treat ?",
                "Quels symptômes te gênent le plus ?",
                "À quoi ressemble ton quotidien ?",
                "Quand ont commencé tes dernières règles ?",
                "Comment décrirais-tu tes douleurs actuellement ?",
                "As-tu un régime ou des habitudes alimentaires particulières ?",
              ][step]}
            </h1>

            {step === 1 ? (
              <div className="space-y-5">
                <div>
                  <p className="mb-3 text-lg font-bold text-[#5E554E]">Ton âge</p>
                  <div className="flex flex-wrap gap-2">{ageOptions.map((age) => <button type="button" key={age} {...tapHandlers(() => update("age", age))} aria-pressed={answers.age === age} className={`rounded-full border-2 border-b-4 px-4 py-3 text-base font-bold transition-colors duration-150 ${answers.age === age ? "border-[#ae7b6d] border-b-[#8d5c50] bg-[#f6e8e2] text-[#775349]" : "border-[#ece3da] border-b-[#ded3c8] bg-white text-[#6B645C]"}`}>{age}</button>)}</div>
                </div>
                <div>
                  <div className="mb-3 flex justify-between text-lg font-bold text-[#6B645C]"><span>Ton poids (facultatif)</span><span>{weightSkipped ? "Non renseigné" : `${answers.weight ?? 65} kg`}</span></div>
                  <Slider value={typeof answers.weight === "number" ? answers.weight : 65} onValueChange={(value) => { setWeightSkipped(false); update("weight", typeof value === "number" ? value : value[0] ?? 65); }} min={40} max={120} step={1} aria-label="Ton poids en kilogrammes" />
                  <div className="mt-2 flex justify-between text-base font-semibold text-[#6A645E]"><span>40 kg</span><span>120 kg</span></div>
                  <button type="button" {...tapHandlers(() => { setWeightSkipped(!weightSkipped); update("weight", weightSkipped ? 65 : "skip"); })} aria-pressed={weightSkipped} className={`mt-4 rounded-full px-4 py-3 text-base font-bold transition-transform active:scale-[.98] ${weightSkipped ? "bg-[#f6e8e2] text-[#87594E]" : "bg-white text-[#6A645D]"}`}>○ Préfère ne pas renseigner</button>
                </div>
              </div>
            ) : step === 5 ? (
              <div className="space-y-4">
                <p className="text-base leading-relaxed text-[#6A635C]">Indique le premier jour de tes dernières règles, si tu le connais.</p>
                <PeriodDatePicker value={answers.lastPeriod === "skip" ? undefined : answers.lastPeriod} onChange={(date) => update("lastPeriod", date)} />
                <button type="button" {...tapHandlers(() => update("lastPeriod", "skip"))} aria-pressed={answers.lastPeriod === "skip"} className={`rounded-full px-4 py-3 text-base font-bold transition-colors ${answers.lastPeriod === "skip" ? "bg-[#f6e8e2] text-[#87594E]" : "bg-white text-[#6A645D]"}`}>Je ne sais pas / préfère ne pas répondre</button>
              </div>
            ) : (
              <div>
                {step === 3 && <p className="mb-3 text-base text-[#6B635D]">Tu peux en choisir plusieurs.</p>}
                <div className="space-y-2.5">
                  {options.map((option) => <Choice key={option} text={option} selected={isSelected(option)} multi={step === 2 || step === 3} onClick={() => choose(option)} />)}
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <h1 className="mb-5 text-[25px] font-bold leading-tight tracking-[-.03em] text-[#393A37]">Ton espace est prêt ✨</h1>
            <div className="mb-5 grid grid-cols-2 gap-3">
              <div className="mascot-float col-span-2 mx-auto rounded-[30px] bg-[#f1e2db] p-2"><Image src={withBasePath("/images/mascotte-expression-6.png")} alt="La mascotte Treat célèbre ton arrivée" width={220} height={240} className="rounded-3xl" /></div>
              {badges.map((badge) => <span key={badge} className="rounded-2xl border border-[#e8ddd4] bg-white px-3 py-3 text-center text-sm font-bold text-[#775C52]">✨ {badge}</span>)}
            </div>
            <p className="rounded-2xl bg-[#f4eee8] p-4 text-center text-base text-[#71625A]">On va avancer ensemble, un petit pas à la fois.</p>
          </>
        )}
      </div>

      <div className="-mx-5 mt-auto border-t border-[#eee7df] bg-[#fbf8f3] px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Button disabled={!canContinue} {...tapHandlers(next)} className="h-16 w-full rounded-2xl border-2 border-[#875549] border-b-4 bg-[#a36f61] text-lg font-bold text-white shadow-md transition-all duration-150 hover:-translate-y-0.5 hover:shadow-lg active:shadow-none disabled:border-[#ddd7d0] disabled:border-b-4 disabled:bg-[#e5e1dc] disabled:text-[#686460] active:translate-y-[2px] active:border-b-2">
          {step === 8 ? "Découvrir mon espace Treat" : "Continuer"}<ArrowRight size={18} className="ml-2" />
        </Button>
      </div>
    </main>
  );
}
