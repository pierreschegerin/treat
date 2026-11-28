"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, CirclePlay, Clock3, Heart, HeartHandshake } from "lucide-react";
import { CoinBalance } from "@/components/coin-ui";
import { TreatTabs } from "@/components/treat-tabs";
import { Button } from "@/components/ui/button";
import { videos, type MovementVideo } from "@/lib/mock-data";
import { awardAction, awardVideo, completedActionsSnapshot, readCompletedActions, readWatchedVideos, subscribeToCoins, watchedVideosSnapshot, VIDEO_REWARD } from "@/lib/coins";
import { endoArticles, type EndoArticle } from "@/lib/endo-articles";
import { withBasePath } from "@/lib/assets";
import { cn } from "@/lib/utils";

const categories = [
  { id: "tout", label: "Tout", icon: "✨" },
  { id: "mouvements", label: "Mouvements", icon: "🌿" },
  { id: "actus", label: "Actus", icon: "📰" },
  { id: "comprendre", label: "Comprendre", icon: "💡" },
  { id: "droits", label: "Droits & Aides", icon: "🤝" },
] as const;

const ARTICLE_REWARD = 10;
const overview = [...videos.slice(0, 1), ...endoArticles.slice(0, 3), ...videos.slice(1), ...endoArticles.slice(3)];
const badgeStyles = {
  actus: "bg-accent text-accent-foreground",
  comprendre: "bg-secondary text-secondary-foreground",
  droits: "bg-muted text-foreground",
};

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
            <span className="block size-6 shrink-0"><Image src={withBasePath("/images/piece.png")} alt="" width={28} height={28} className="size-full object-contain" /></span>
            {earned ? `${VIDEO_REWARD} gagnées` : `+${VIDEO_REWARD}`}
          </span>
        </div>
      </div>
    </Link>
  );
}

function ArticleCard({ article, actionId, read }: { article: EndoArticle; actionId: string; read: boolean }) {
  return (
    <article className="treat-card flex flex-col gap-3 rounded-3xl border-2 border-b-4 p-5">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold">
        <span className={cn("rounded-full px-2.5 py-1", badgeStyles[article.topic])}>{article.badge}</span>
        <span className="flex items-center gap-1 text-muted-foreground">
          <Clock3 size={14} aria-hidden="true" />{article.minutes} min
        </span>
      </div>
      <h2 className="text-lg leading-snug font-extrabold tracking-tight text-[#45362f]">{article.title}</h2>
      <p className="text-sm leading-relaxed text-[#685b53]">{article.summary}</p>
      <details className="group border-t border-border">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-lg text-sm font-bold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
          Lire l’article
          <ChevronDown size={17} className="shrink-0 motion-safe:transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="flex flex-col gap-3 pb-2 text-sm leading-relaxed text-[#685b53]">
          {article.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <ul aria-label="Sources" className="flex flex-col border-t border-border">
            {article.sources.map(({ label, href }) => (
              <li key={href}>
                <a href={href} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg py-2 text-xs font-bold text-primary underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                  {label}<ArrowUpRight size={14} className="shrink-0" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </details>
      <Button
        type="button"
        variant={read ? "secondary" : "outline"}
        disabled={read}
        onClick={() => awardAction(actionId, ARTICLE_REWARD)}
        className={cn(
          "treat-press h-auto min-h-12 w-full rounded-2xl border-2 border-b-4 px-3 py-2 text-center font-extrabold whitespace-normal disabled:opacity-100 motion-reduce:transition-none",
          read ? "border-[#dce7d8]" : "border-[#e6c7ba] bg-[#fff8f3] text-[#793e3a] hover:bg-accent hover:text-[#793e3a]",
        )}
      >
        <span aria-live="polite">{read ? "Lu ✓" : `Lu & compris (+${ARTICLE_REWARD} Douceur)`}</span>
      </Button>
    </article>
  );
}

export default function EndometriosisHubPage() {
  const watched = readWatchedVideos(useSyncExternalStore(subscribeToCoins, watchedVideosSnapshot, () => null));
  const completed = readCompletedActions(useSyncExternalStore(subscribeToCoins, completedActionsSnapshot, () => null));

  return (
    <div className="px-3.5 pb-6 pt-[calc(env(safe-area-inset-top)+1.25rem)] min-[350px]:px-4 min-[380px]:px-5">
      <header className="treat-hero flex flex-col gap-3 rounded-3xl p-5">
        <div className="flex items-center justify-between gap-3">
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/75 text-primary">
            <HeartHandshake size={25} strokeWidth={2.4} />
          </span>
          <CoinBalance />
        </div>
        <h1 className="treat-heading leading-tight">Comprendre &amp; Vivre avec l&apos;Endo</h1>
        <p className="text-sm leading-snug font-semibold text-[#68554d]">Mouvements doux, actualités scientifiques et repères fiables</p>
      </header>

      <TreatTabs
        defaultValue="tout"
        categories={categories}
        label="Catégories du hub Endométriose"
        className="mt-5"
        columnsClassName="grid-cols-[minmax(2rem,.65fr)_minmax(4.7rem,1.15fr)_minmax(2.35rem,.75fr)_minmax(4.65rem,1.2fr)_minmax(3.1rem,1fr)] justify-start gap-0.5 overflow-x-auto p-1 min-[350px]:gap-1 min-[350px]:p-1.5"
      >
        {(id) => {
          const entries = id === "tout" ? overview
            : id === "mouvements" ? videos
            : endoArticles.filter((article) => article.topic === id);

          return (
            <>
              <ul className="treat-card-list flex flex-col gap-3">
                {entries.map((entry) => {
                  if ("youtubeId" in entry) {
                    return <li key={entry.id}><VideoCard video={entry} earned={watched.includes(entry.id)} /></li>;
                  }
                  const actionId = `endo-article:${entry.id}`;
                  return <li key={actionId}><ArticleCard article={entry} actionId={actionId} read={Boolean(completed[actionId])} /></li>;
                })}
              </ul>
              {(id === "tout" || id === "mouvements") && (
                <aside className="treat-card mt-5 flex items-start gap-3 border-[#ead4c7] bg-[#f6e8e1] p-4">
                  <Heart size={18} className="mt-0.5 shrink-0 text-[#94524d]" aria-hidden="true" />
                  <p className="text-sm leading-relaxed text-[#68554d]">Séances filmées par une kinésithérapeute. Tu peux adapter les mouvements ou simplement regarder. Arrête si une douleur apparaît ou augmente.</p>
                </aside>
              )}
            </>
          );
        }}
      </TreatTabs>
    </div>
  );
}
