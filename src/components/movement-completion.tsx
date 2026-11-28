"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { MascotAvatar } from "@/components/mascot-avatar";
import { awardVideo } from "@/lib/coins";
import { useMascotCelebration } from "@/lib/use-mascot-celebration";

export function MovementCompletion({ videoId }: { videoId: string }) {
  const [complete, setComplete] = useState(false);
  const { celebration, celebrate } = useMascotCelebration();

  function finish() {
    awardVideo(videoId);
    setComplete(true);
    celebrate();
  }

  return (
    <div className="treat-card flex items-center gap-2 p-2">
      <MascotAvatar mood={complete ? "love" : "idea"} size={58} celebration={celebration} plain decorative />
      <button type="button" onClick={finish} disabled={complete} className="treat-primary min-h-12 flex-1">
        <Check size={17} aria-hidden="true" />
        <span aria-live="polite">{complete ? "Séance terminée" : "J’ai terminé la séance"}</span>
      </button>
    </div>
  );
}
