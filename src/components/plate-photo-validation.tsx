"use client";

import { useRef, useState, useSyncExternalStore, type ChangeEvent } from "react";
import { Camera, Check } from "lucide-react";
import { RewardBadge } from "@/components/coin-ui";
import { completedActionsSnapshot, readCompletedActions, subscribeToCoins } from "@/lib/coins";
import { awardDouceurAction } from "@/lib/mascot-store";

const REWARD = 10;

export function PlatePhotoValidation({ actionId }: { actionId: string }) {
  const completed = readCompletedActions(useSyncExternalStore(subscribeToCoins, completedActionsSnapshot, () => null));
  const earned = Object.hasOwn(completed, actionId);
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<"success" | "invalid" | "error">();

  function validatePhoto(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    // Keep only the result of the selection. Clear the native picker immediately.
    const valid = file && file.size > 0 && (
      file.type.startsWith("image/") ||
      ((!file.type || file.type === "application/octet-stream") && /\.(heic|heif|avif|jpe?g|png|webp|gif|bmp|tiff?)$/i.test(file.name))
    );
    input.value = "";

    if (!file || earned) return;
    if (!valid) {
      setFeedback("invalid");
      return;
    }

    setFeedback(awardDouceurAction(actionId, REWARD) ? "success" : "error");
  }

  return (
    <div>
      <input ref={camera} type="file" accept="image/*" capture="environment" className="hidden" onChange={validatePhoto} />
      <input ref={gallery} type="file" accept="image/*" className="hidden" onChange={validatePhoto} />
      <p role="status" className={feedback ? "mb-2 text-sm font-bold" : "sr-only"}>
        {feedback === "success" && <span className="inline-block text-secondary-foreground motion-safe:animate-[plate-validated_.55s_ease-out_both]">Assiette validée ! +{REWARD} pièces</span>}
        {feedback === "invalid" && <span className="text-coral-ink">Choisis un fichier image pour valider.</span>}
        {feedback === "error" && <span className="text-coral-ink">La validation n’a pas pu être enregistrée. Réessaie.</span>}
      </p>
      <div className="flex items-end gap-2">
        <div className="grid min-w-0 flex-1 gap-1">
          <button type="button" disabled={earned} onClick={() => camera.current?.click()}
            className="treat-choice flex min-h-12 items-center justify-center gap-2 px-2 py-1.5 text-sm leading-tight font-bold disabled:bg-secondary disabled:text-secondary-foreground">
            {earned ? <>Validé <Check size={17} aria-hidden="true" /></> : <><Camera size={17} className="shrink-0" aria-hidden="true" />Prendre une photo</>}
          </button>
          {!earned && (
            <button type="button" onClick={() => gallery.current?.click()}
              className="min-h-11 w-fit rounded-lg px-2 text-xs font-bold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring">
              Choisir une photo
            </button>
          )}
        </div>
        <RewardBadge amount={REWARD} earned={earned} />
      </div>
    </div>
  );
}
