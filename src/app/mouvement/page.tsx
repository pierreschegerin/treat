"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CirclePlay, Clock3, Heart } from "lucide-react";
import { TreatTabs } from "@/components/treat-tabs";
import { videos, type MovementVideo } from "@/lib/mock-data";
import { awardVideo, readWatchedVideos, subscribeToCoins, watchedVideosSnapshot, VIDEO_REWARD } from "@/lib/coins";

const categories = [
  { id: "Tout", label: "Tout", icon: "✨" },
  { id: "Respiration", label: "Respiration", icon: "🌬️" },
  { id: "Mobilité", label: "Mobilité", icon: "🤸" },
  { id: "Bassin", label: "Bassin", icon: "🌿" },
] as const;

function VideoCard({ video, earned }: { video: MovementVideo; earned: boolean }) {
  return (
    <Link
      href={`/mouvement/${video.id}`}
      onClick={() => awardVideo(video.id)}
      className="treat-card treat-press block overflow-hidden hover:border-[#cda998] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#94524d]"
    >
      <div
        className="relative aspect-video bg-[#e7eee6] bg-cover bg-center"
        style={{ backgroundImage: `url(https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg)` }}
        aria-hidden="true"
      >
        <span className="absolute inset-0 bg-black/10" />
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid size-12 place-items-center rounded-full bg-white/95 text-[#556A59] shadow-sm">
            <CirclePlay size={25} />
          </span>
        </span>
        <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-[#556A59]">
          {video.category}
        </span>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-base font-extrabold leading-snug text-[#45362f]">{video.title}</h2>
          <ArrowUpRight size={17} className="mt-0.5 shrink-0 text-[#68645F]" aria-hidden="true" />
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-[#685b53]">{video.description}</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
          <p className="flex flex-wrap items-center gap-x-1.5 text-xs font-semibold text-[#68645F]">
            <Clock3 size={13} aria-hidden="true" />
            {video.duration}
            <span aria-hidden="true">·</span>
            {video.creator}
          </p>
          <span className={`flex shrink-0 items-center gap-1 rounded-full border py-1 pl-1 pr-2.5 text-xs font-extrabold ${earned ? "border-[#dce7d8] bg-[#eef5eb] text-[#586e5c]" : "border-[#e9d6aa] bg-[#fff5db] text-[#80531d]"}`} aria-label={earned ? `${VIDEO_REWARD} pièces déjà gagnées` : `Gagne ${VIDEO_REWARD} pièces en ouvrant cette vidéo`}>
            <span className="relative block size-5 overflow-hidden rounded-full"><Image src="/images/piece.png" alt="" width={28} height={28} className="absolute left-1/2 top-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 scale-[1.3]" /></span>
            {earned ? `${VIDEO_REWARD} gagnées` : `+${VIDEO_REWARD}`}
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function MovementPage() {
  const watched = readWatchedVideos(useSyncExternalStore(subscribeToCoins, watchedVideosSnapshot, () => null));

  return (
    <div className="px-4 pb-6 pt-[calc(env(safe-area-inset-top)+1.25rem)] min-[380px]:px-5">
      <h1 className="treat-heading mb-4">Mouvement doux</h1>
      <section className="treat-hero flex items-center gap-4 border-[#d6dfcb] bg-[radial-gradient(ellipse_at_62%_15%,#fff7e5_0%,#eaf1e3_70%,#dce8d6_100%)] p-4">
        <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/75 text-3xl">🌿</span>
        <div>
          <h2 className="text-xl leading-tight font-extrabold text-[#3f563e]">Bouge à ton rythme</h2>
          <p className="mt-1 text-sm leading-snug text-[#4e624b]">Des séances filmées par une kinésithérapeute.</p>
        </div>
      </section>

      <TreatTabs defaultValue="Tout" categories={categories} label="Catégories de mouvement" className="mt-5"
        columnsClassName="grid-cols-[.8fr_1.4fr_1fr_1fr]">
        {(id) => {
          const visibleVideos = id === "Tout" ? videos : videos.filter((video) => video.category === id);
          return (
            <ul className="treat-card-list space-y-3">
              {visibleVideos.map((video) => (
                <li key={video.id}><VideoCard video={video} earned={watched.includes(video.id)}/></li>
              ))}
            </ul>
          );
        }}
      </TreatTabs>

      <aside className="treat-card mt-5 flex items-start gap-3 border-[#ead4c7] bg-[#f6e8e1] p-4">
        <Heart size={18} className="mt-0.5 shrink-0 text-[#94524d]" aria-hidden="true"/>
        <p className="text-sm leading-relaxed text-[#68554d]">Tu peux adapter les mouvements ou simplement regarder. Arrête si une douleur apparaît ou augmente.</p>
      </aside>
    </div>
  );
}
