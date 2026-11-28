import { notFound } from "next/navigation";
import { ArrowUpRight, Check, Heart } from "lucide-react";
import { Topbar } from "@/components/topbar";
import { MovementCompletion } from "@/components/movement-completion";
import { PageHeading } from "@/components/page-heading";
import { videos } from "@/lib/mock-data";

export function generateStaticParams() {
  return videos.map(({ id }) => ({ id }));
}

export default async function VideoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const video = videos.find((item) => item.id === id);
  if (!video) notFound();

  return (
    <div>
      <Topbar title="Séance douce" back="/mouvement" />
      <div className="mx-5 mb-5 aspect-video overflow-hidden rounded-[28px] bg-[#e7eee6]">
        <iframe
          className="h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?rel=0`}
          title={video.title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      <PageHeading
        eyebrow={`${video.category} · ${video.duration}`}
        title={video.title}
        description={video.description}
      />
      <div className="mx-5 space-y-4">
        <div className="rounded-3xl bg-card p-4">
          <h2 className="mb-3 text-sm font-bold text-[#4B4944]">Avant de commencer</h2>
          <ul className="space-y-2 text-xs font-semibold leading-relaxed text-[#67645F]">
            <li className="flex gap-2"><Check size={14} className="mt-0.5 shrink-0 text-[#5E675A]" aria-hidden="true" />{video.preparation}</li>
            <li className="flex gap-2"><Check size={14} className="mt-0.5 shrink-0 text-[#5E675A]" aria-hidden="true" />Adapte ou saute un mouvement qui ne te convient pas.</li>
            <li className="flex gap-2"><Heart size={14} className="mt-0.5 shrink-0 text-[#835B51]" aria-hidden="true" />Arrête si le mouvement déclenche ou augmente une douleur.</li>
          </ul>
          {video.note && <p className="mt-4 rounded-xl bg-[#f3e7e2] px-3 py-2 text-xs font-semibold leading-relaxed text-[#775F57]">{video.note}</p>}
        </div>
        <MovementCompletion videoId={id} />
        <a
          href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#7d8f7a] px-4 text-sm font-semibold text-white hover:bg-[#6d806a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#586e5c] focus-visible:ring-offset-2"
        >
          Voir la vidéo sur YouTube <ArrowUpRight size={16} aria-hidden="true" />
        </a>
        <p className="text-center text-xs font-semibold leading-relaxed text-[#68645F]">
          Vidéo de {video.creator}. Contenu de bien-être à visée éducative ; il ne remplace pas un avis médical ou une séance personnalisée.
        </p>
      </div>
    </div>
  );
}
