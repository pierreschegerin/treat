"use client";

import Link from "next/link";
import { ChevronRight, Heart } from "lucide-react";
import { PainCheckin } from "@/components/interaction-panels";
import { TreatTabs } from "@/components/treat-tabs";
import { journalEntries } from "@/lib/mock-data";

const categories = [
  { id: "today", label: "Aujourd’hui", icon: "🖊️" },
  { id: "history", label: "Mon historique", icon: "📚" },
] as const;

export default function JournalPage() {
  return (
    <div className="px-4 pb-6 pt-[calc(env(safe-area-inset-top)+1.25rem)] min-[380px]:px-5">
      <h1 className="treat-heading mb-4">Mon journal</h1>
      <section className="treat-hero flex items-center gap-4 p-4">
        <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/70 text-3xl">📔</span>
        <div>
          <h2 className="text-xl leading-tight font-extrabold text-[#45362f]">Comment tu te sens ?</h2>
          <p className="mt-1 text-sm leading-snug text-[#68554d]">Quelques mots ou un chiffre, à ton rythme.</p>
        </div>
      </section>

      <TreatTabs defaultValue="today" categories={categories} label="Sections du journal" className="mt-5">
        {(id) => id === "today" ? <PainCheckin/> : (
          <ul aria-label="Ces derniers jours" className="treat-card-list space-y-3">
            {journalEntries.map((entry) => (
              <li key={entry.date} className="treat-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-[#45362f]">{entry.day}</h3>
                    <p className="text-xs text-[#685b53]">{entry.date} · {entry.mood}</p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#f5e8e3] px-2.5 py-1 text-xs font-bold text-[#793e3a]" aria-label={`Douleur : ${entry.pain} sur 10`}>
                    <Heart size={13} aria-hidden="true"/> {entry.pain}/10
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#685b53]">{entry.note}</p>
              </li>
            ))}
          </ul>
        )}
      </TreatTabs>

      <aside className="treat-card mt-5 border-[#dbe5d6] bg-[#f0f5ed] p-4">
        <h2 className="font-extrabold text-[#3f563e]">Observer, sans te juger</h2>
        <p className="mt-1 text-sm text-[#4e624b]">Ton journal est un outil de connaissance de soi, pas une mesure de ta réussite.</p>
        <Link href="/programme" className="treat-press mt-2 flex min-h-11 items-center justify-between gap-2 text-sm font-bold text-[#3f563e]">
          Découvrir le parcours guidé <ChevronRight size={17} aria-hidden="true"/>
        </Link>
      </aside>
    </div>
  );
}
