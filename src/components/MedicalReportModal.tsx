"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Activity, CalendarDays, ClipboardPlus, HeartPulse, Printer, X } from "lucide-react";
import { buildMedicalReport, formatReportDate, loadMedicalReport, type MedicalReport } from "@/lib/medical-report";

const initialReport = buildMedicalReport(null, null, new Date("2026-01-01T12:00:00"));

function ReportSheet({ report }: { report: MedicalReport }) {
  const period = `${formatReportDate(report.periodStart)} – ${formatReportDate(report.periodEnd)}`;

  return <article className="medical-report-print mx-auto w-full max-w-[794px] bg-card p-5 text-[#252525] sm:p-7" aria-label="Aperçu du bilan médical Treat">
    <header className="flex items-start justify-between gap-4 border-b border-[#c9c9c9] pb-3">
      <div>
        <div className="flex items-center gap-2 text-[#715c56]"><span className="grid size-7 place-items-center rounded-lg bg-[#f2e9e5]"><Activity size={16}/></span><span className="text-base font-extrabold tracking-tight">Treat</span></div>
        <h2 className="mt-2 text-[19px] font-bold tracking-tight">Synthèse de suivi pour consultation</h2>
        <p className="mt-1 text-[11px] text-[#575757]">Période analysée : {period} · 90 jours</p>
      </div>
      <div className="shrink-0 text-right text-[10px] leading-relaxed text-[#5f5f5f]"><p className="font-semibold">Généré le</p><p>{formatReportDate(report.generatedAt)}</p><p className="mt-1 font-bold text-[#8b473d]">APERÇU · DÉMO</p></div>
    </header>

    <section className="mt-3 grid grid-cols-3 gap-x-3 gap-y-1 border-b border-[#dedede] pb-3 text-[10px] leading-relaxed" aria-label="Profil patiente">
      <p><span className="font-semibold">Âge :</span> {report.age}</p>
      <p><span className="font-semibold">Diagnostic :</span> {report.diagnosis}</p>
      <p><span className="font-semibold">Alimentation :</span> {report.diet}</p>
    </section>

    <section className="mt-3" aria-labelledby="report-kpis">
      <h3 id="report-kpis" className="text-[11px] font-bold">Indicateurs sur 90 jours</h3>
      <div className="mt-2 grid grid-cols-4 gap-2">
        <Kpi label="Douleur moyenne" value={`${report.meanPain}/10`} detail="estimation de démo"/>
        <Kpi label="Crises sévères" value={`${report.severeDays} jours`} detail="douleur ≥ 7/10"/>
        <Kpi label="Cycle moyen" value={`${report.cycleLength} jours`} detail="valeur de démo"/>
        <Kpi label="Impact quotidien" value={`${report.impact} %`} detail="indice illustratif"/>
      </div>
    </section>

    <section className="mt-3 grid grid-cols-[1.05fr_.95fr] gap-4 border-t border-[#dedede] pt-3">
      <div>
        <h3 className="text-[11px] font-bold">Symptômes dominants · jours concernés</h3>
        <div className="mt-2 space-y-2">
          {report.symptomRates.map(({ label, percentage }) => <div key={label}>
            <div className="mb-0.5 flex items-center justify-between gap-2 text-[10px]"><span>{label}</span><span className="font-semibold tabular-nums">{percentage} %</span></div>
            <div className="h-1.5 rounded-full bg-[#eeeeec]"><div className="h-full rounded-full bg-[#89766f]" style={{ width: `${Math.max(2, Math.min(100, percentage))}%` }}/></div>
          </div>)}
        </div>
      </div>
      <div>
        <h3 className="text-[11px] font-bold">Corrélations & facteurs de soulagement</h3>
        <ul className="mt-2 space-y-2 text-[10px] leading-relaxed text-[#3f3f3f]">
          <li><span className="font-semibold">Chaleur locale :</span> soulagement rapporté dans {report.heatRelief} % des cas (exemple de démonstration).</li>
          <li><span className="font-semibold">Kinésithérapie douce :</span> variation moyenne de −{report.physiotherapyChange} points (exemple de démonstration).</li>
          <li><span className="font-semibold">Données locales intégrées :</span> {report.localDays} jour{report.localDays > 1 ? "s" : ""} avec un check-in non vide.</li>
        </ul>
      </div>
    </section>

    <footer className="mt-3 border-t border-[#dedede] pt-2 text-[9px] leading-relaxed text-[#575757]">
      <p className="font-semibold text-[#8b473d]">Document de démonstration : les jours sans saisie sont complétés par des valeurs fictives réalistes.</p>
      <p>Les éléments ci-dessus ne constituent ni un diagnostic ni une recommandation de traitement. Vérifie et corrige chaque donnée avec un·e professionnel·le de santé avant de les utiliser en consultation.</p>
    </footer>
  </article>;
}

function Kpi({ label, value, detail }: { label: string; value: string; detail: string }) {
  return <div className="min-w-0 border-l-2 border-[#c9b5ad] pl-2">
    <p className="text-[9px] leading-tight text-[#5c5c5c]">{label}</p>
    <p className="mt-0.5 text-[15px] font-bold leading-tight tabular-nums">{value}</p>
    <p className="mt-0.5 text-[8px] leading-tight text-[#686868]">{detail}</p>
  </div>;
}

export function MedicalReportModal() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [report, setReport] = useState(initialReport);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMounted(true);
    setReport(loadMedicalReport());
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    titleRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>("button:not([disabled])");
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === titleRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [open]);

  function showReport() {
    setReport(loadMedicalReport());
    setOpen(true);
  }

  const modal = mounted && open ? createPortal(
    <div className="medical-report-overlay fixed inset-0 z-[100] flex flex-col bg-[#282522]/55 px-3 py-3 sm:px-6 sm:py-5" role="presentation">
      <button type="button" tabIndex={-1} aria-label="Fermer l’aperçu du rapport" className="absolute inset-0 cursor-default" onClick={() => setOpen(false)}/>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="medical-report-title" className="relative z-10 mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col overflow-hidden rounded-3xl bg-background shadow-[0_18px_70px_rgba(20,17,15,.28)]">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#e4ddd7] px-4 py-3 sm:px-5">
          <div><h2 id="medical-report-title" ref={titleRef} tabIndex={-1} className="text-sm font-extrabold text-[#443d38] outline-none">Aperçu du rapport</h2><p className="mt-0.5 text-xs text-[#726862]">Bilan de démonstration · 1 page A4</p></div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Fermer" className="grid size-10 shrink-0 place-items-center rounded-full bg-button-surface text-[#625852] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#89574c]"><X size={18}/></button>
        </header>
        <div className="medical-report-scroll min-h-0 flex-1 overflow-y-auto p-3 sm:p-5"><ReportSheet report={report}/></div>
        <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-[#e4ddd7] bg-card px-4 py-3 sm:px-5">
          <button type="button" onClick={() => setOpen(false)} className="min-h-11 rounded-full px-4 text-sm font-bold text-[#615650] hover:bg-[#f4f0ec] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#89574c]">Fermer</button>
          <button type="button" onClick={() => window.print()} className="flex min-h-11 items-center gap-2 rounded-full bg-[#89574c] px-4 text-sm font-bold text-white transition-colors hover:bg-[#75483f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#89574c] focus-visible:ring-offset-2"><Printer size={16}/>Imprimer / Enregistrer en PDF</button>
        </footer>
      </section>
    </div>,
    document.body,
  ) : null;

  return <>
    <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-[1fr_auto]">
      <button type="button" onClick={showReport} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-b-4 border-[#89574c] bg-[#a66b5d] px-3 text-sm font-extrabold text-white transition-colors hover:bg-[#955e52] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#89574c] focus-visible:ring-offset-2"><ClipboardPlus size={17}/>Exporter mon bilan médecin (PDF)</button>
      <button type="button" onClick={showReport} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-[#ded4ca] bg-button-surface px-3 text-sm font-bold text-[#655850] transition-colors hover:bg-button-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#89574c]"><CalendarDays size={16}/>Aperçu du rapport</button>
    </div>
    {modal}
  </>;
}
