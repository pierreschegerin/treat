"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Heart, Sparkles } from "lucide-react";
import { FloatingSparkles } from "@/components/floating-sparkles";
import { MascotAvatar } from "@/components/mascot-avatar";
import { ProgramPath, type ProgramPathBlock } from "@/components/programme/program-path";
import styles from "./programme-access-gate.module.css";

type PlanId = 1 | 2 | 3 | 4;

const ACTIVE_PLAN_KEY = "treat_active_plan";
const plans: { id: PlanId; name: string; price: string; description: string }[] = [
  { id: 1, name: "Découverte", price: "Gratuit · 0 €", description: "Roue du cycle personnalisé sur 28 jours · Mode SOS Crise" },
  { id: 2, name: "Suivi", price: "4 € / mois", description: "Tout le Niveau 1 · Symptômes détaillés et courbes d’évolution" },
  { id: 3, name: "Programme Gamifié", price: "9 € / mois", description: "Tout le Niveau 2 · Programme 8 semaines : quizz, carte du corps et récompenses" },
  { id: 4, name: "Accompagnement Global", price: "24 € / mois", description: "Tout le Niveau 3 · Communauté et 1 h de visio avec une experte chaque mois" },
];

const extensions = [
  { name: "Adapter son alimentation", detail: "8 semaines", price: "99 €" },
  { name: "Gestion de l’anxiété & mouvement adapté", detail: "", price: "99 €" },
  { name: "Programme débutant SOPK / SMOP", detail: "", price: "99 €" },
  { name: "Programme fertilité × SMOP", detail: "", price: "149 €" },
];

function readPlan(value: string | null): PlanId | null {
  const normalized = value?.trim().toLowerCase();
  if (!normalized) return null;
  const match = normalized.match(/^(?:niveau[- ]?|level)?([1-4])$/);
  return match ? Number(match[1]) as PlanId : null;
}

export function ProgrammeAccessGate({ blocks }: { blocks: ProgramPathBlock[] }) {
  const [selectedPlan, setSelectedPlan] = useState<PlanId>(3);
  const [activePlan, setActivePlan] = useState<PlanId>(1);
  const [selectedExtension, setSelectedExtension] = useState<number | null>(null);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [toast, setToast] = useState("");
  const offerButtons = useRef<Record<PlanId, HTMLButtonElement | null>>({ 1: null, 2: null, 3: null, 4: null });
  const returnFocus = useRef<HTMLButtonElement | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let stored: PlanId | null = null;
    try {
      stored = readPlan(window.localStorage.getItem(ACTIVE_PLAN_KEY));
    } catch {
      // Keep the demo locked when browser storage is unavailable.
    }

    if (stored) {
      setActivePlan(stored);
      setSelectedPlan(stored === 3 || stored === 4 ? stored : 3);
      setIsUnlocked(stored === 3 || stored === 4);
    }
  }, []);

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (isUnlocked) {
        returnFocus.current?.focus();
        returnFocus.current = null;
      } else {
        offerButtons.current[selectedPlan]?.focus();
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isUnlocked, selectedPlan]);

  function choosePlan(plan: PlanId) {
    setSelectedPlan(plan);
    setSelectedExtension(null);
    setSaveError("");
  }

  function chooseExtension(index: number) {
    setSelectedPlan(3);
    setSelectedExtension(index);
    setSaveError("");
  }

  function activatePlan() {
    if (selectedPlan < 3) return;

    try {
      window.localStorage.setItem(ACTIVE_PLAN_KEY, `niveau-${selectedPlan}`);
    } catch {
      setSaveError("L’offre n’a pas pu être enregistrée sur cet appareil. Réessaie.");
      return;
    }

    setActivePlan(selectedPlan);
    setIsUnlocked(true);
    setSaveError("");
    window.requestAnimationFrame(() => document.getElementById("programme-title")?.focus());
    setToast(`Offre Niveau ${selectedPlan} activée · Bon parcours !`);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3600);
  }

  function reopenOffers(trigger: HTMLButtonElement) {
    returnFocus.current = trigger;
    setSelectedPlan(activePlan === 3 || activePlan === 4 ? activePlan : 3);
    setSelectedExtension(null);
    setIsUnlocked(false);
  }

  const locked = !isUnlocked;

  return (
    <>
      <div
        className={`transition-all duration-500 ${locked ? "blur-sm pointer-events-none select-none opacity-85" : "blur-0 opacity-100"}`}
        inert={locked}
        aria-hidden={locked}
      >
        <ProgramPath blocks={blocks} onChangeOffer={isUnlocked ? reopenOffers : undefined} />
      </div>

      {locked && (
        <>
          <div className={styles.backdrop} aria-hidden="true" />
          <section className={styles.dialog} role="dialog" aria-modal="false" aria-labelledby="programme-offers-title" aria-describedby="programme-offers-description">
            <div className={styles.surface}>
              <header className="shrink-0 px-4 pt-3 text-center sm:px-5">
                <div className="relative mx-auto grid size-[4.4rem] place-items-center">
                  <FloatingSparkles mode="idle" />
                  <MascotAvatar mood="celebrate" size={68} plain decorative eager />
                </div>
                <h2 id="programme-offers-title" className="mt-1 text-[1.22rem] font-extrabold leading-tight tracking-[-0.035em] text-[#4b3731]">
                  Choisis ton accompagnement
                </h2>
                <p id="programme-offers-description" className="mx-auto mt-1 max-w-[19rem] text-xs leading-snug text-[#6d5b53]">
                  Avance à ton rythme, avec le soutien qui te convient.
                </p>
              </header>

              <div className={styles.scrollArea}>
                <fieldset className="m-0 min-w-0 border-0 p-0">
                  <legend className="mb-2 px-0 text-sm font-extrabold text-[#4b3731]">Les 4 niveaux Treat</legend>
                  <div className="space-y-2">
                    {plans.map((plan) => {
                      const selected = selectedPlan === plan.id;
                      const current = (activePlan ?? 1) === plan.id;
                      return (
                        <button
                          key={plan.id}
                          ref={(node) => { offerButtons.current[plan.id] = node; }}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => choosePlan(plan.id)}
                          className={`w-full rounded-2xl border-2 border-b-4 p-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#89574c] ${selected
                            ? "border-[#E87A7A] bg-[#F7EFE1]"
                            : "border-[#E6D8C3] bg-white/65 hover:bg-[#fbf2e5]"}`}
                        >
                          <span className="flex items-start justify-between gap-2">
                            <span className="min-w-0">
                              <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                                <span className="text-[13px] font-extrabold leading-tight text-[#45362f]">Niveau {plan.id} — {plan.name}</span>
                                {current && <span className="rounded-full bg-[#eee2d2] px-1.5 py-0.5 text-[9px] font-extrabold leading-none text-[#765c50]">Plan actuel</span>}
                              </span>
                              {plan.id === 3 && <span className="mt-1 inline-flex rounded-full bg-[#f6d9d4] px-1.5 py-0.5 text-[9px] font-extrabold leading-none text-[#8b4647]">Recommandé · Débloque le Programme</span>}
                            </span>
                            <span className="shrink-0 text-[12px] font-extrabold leading-tight text-[#60463d]">{plan.price}</span>
                          </span>
                          <span className="mt-1 block pr-1 text-[11px] leading-snug text-[#6a5b53]">{plan.description}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <section className="mt-3 rounded-2xl border-2 border-[#e6d8c3] bg-[#fbf5e9] p-2.5" aria-labelledby="programme-extensions-title">
                  <h3 id="programme-extensions-title" className="text-[12px] font-extrabold leading-snug text-[#4b3731]">
                    Programmes complémentaires <span className="font-semibold text-[#76645b]">(Disponibles avec Niv. 3 & 4)</span>
                  </h3>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {extensions.map((extension, index) => {
                      const selected = selectedExtension === index;
                      return (
                        <button
                          key={extension.name}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => chooseExtension(index)}
                          className={`flex min-h-[4.2rem] flex-col justify-between rounded-xl border-2 p-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#89574c] ${selected
                            ? "border-[#E87A7A] bg-[#F7EFE1]"
                            : "border-[#e6d8c3] bg-[#fffaf1] hover:bg-white"}`}
                        >
                          <span className="text-[11px] font-bold leading-snug text-[#57463f]">{extension.name}{extension.detail && <span className="font-medium"> ({extension.detail})</span>}</span>
                          <span className="mt-1 flex items-center justify-between gap-1 text-[10px] font-extrabold text-[#87544d]">
                            {extension.price}
                            {selected && <Check size={13} aria-hidden="true" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {selectedExtension !== null && <p className="mt-2 text-[10px] leading-snug text-[#765c50]">Le Niveau 3 est sélectionné pour découvrir ce programme complémentaire.</p>}
                </section>
              </div>

              <footer className="shrink-0 border-t border-[#e6d8c3] bg-[#fdf9f0] px-4 pb-3 pt-2.5 sm:px-5">
                {selectedPlan < 3 ? (
                  <div className="text-center">
                    <p className="mb-2 text-[11px] font-semibold leading-snug text-[#6b5850]">
                      Le parcours gamifié est inclus dès le Niveau 3 (9 €).
                    </p>
                    <button
                      type="button"
                      onClick={() => choosePlan(3)}
                      className="min-h-11 w-full rounded-2xl border-2 border-b-4 border-[#d7656b] bg-[#f2d9d2] px-3 py-2 text-sm font-extrabold text-[#683d3c] transition-colors hover:bg-[#f4cec7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#89574c]"
                    >
                      Passer au Niveau 3 · 9 € / mois
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={activatePlan}
                    className="min-h-12 w-full rounded-2xl border-2 border-b-4 border-[#bd5e63] bg-[#E87A7A] px-3 py-2 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#df6d70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#89574c]"
                  >
                    Débloquer le Programme · Niveau {selectedPlan}
                  </button>
                )}
                {saveError && <p role="alert" className="mt-1.5 text-center text-[11px] font-semibold text-[#9b3f43]">{saveError}</p>}
              </footer>
            </div>
          </section>
        </>
      )}

      {toast && (
        <div className="fixed left-1/2 top-[max(1rem,env(safe-area-inset-top))] z-50 w-[min(90vw,22rem)] -translate-x-1/2" role="status" aria-live="polite">
          <div className="relative flex min-h-12 items-center gap-2 overflow-visible rounded-2xl border-2 border-b-4 border-[#e6d8c3] bg-[#fdf9f0] px-4 py-2 text-center text-sm font-extrabold text-[#5d493e] shadow-lg">
            <FloatingSparkles mode="burst" />
            <Heart size={17} className="shrink-0 fill-[#E87A7A] text-[#E87A7A]" aria-hidden="true" />
            <span className="flex-1">{toast}</span>
            <Sparkles size={16} className="shrink-0 text-[#c78e4d]" aria-hidden="true" />
          </div>
        </div>
      )}
    </>
  );
}
