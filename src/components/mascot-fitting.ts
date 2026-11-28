import type { CSSProperties } from "react";
import type { MascotIllustration } from "@/lib/mascot-moods";
import type { AccessoryId } from "@/lib/mascot-store";

const heldItems = ["pride", "cafe_glace", "matcha", "bouillotte", "tasse"] as const;

// Landmarks are measured on each portrait centered in a 248 × 248 square.
const landmarks = {
  happy: { head: 28, eyes: 118, grip: 153 },
  pain: { head: 56, eyes: 125, grip: 168 },
  zen: { head: 55, eyes: 122, grip: 173 },
  cozy: { head: 46, eyes: 106, grip: 151 },
  love: { head: 42, eyes: 113, grip: 159 },
  idea: { head: 51, eyes: 116, grip: 165 },
  celebrate: { head: 46, eyes: 110, grip: 147 },
} satisfies Record<MascotIllustration, { head: number; eyes: number; grip: number }>;
export function fitMascotAccessory(
  mood: MascotIllustration,
  id: Exclude<AccessoryId, "none">,
  accessories: readonly AccessoryId[],
): CSSProperties {
  const hasCap = accessories.includes("casquette");
  const hasHeadphones = accessories.includes("casque");
  const { head, eyes, grip } = landmarks[mood];
  const otherHeldItem = heldItems.find((item) => item !== id && accessories.includes(item));
  const rightHand = id === "pride" || Boolean(otherHeldItem && otherHeldItem !== "pride" && otherHeldItem < id);

  function place(x: number, y: number, width: number, rotate = 0): CSSProperties {
    return { left: `${x / 248 * 100}%`, top: `${y / 248 * 100}%`, width: `${width / 248 * 100}%`, rotate: `${rotate}deg` };
  }

  switch (id) {
    case "casque": return place(39, head - (hasCap ? 16 : 9), 165);
    case "casquette": return place(78, head - 29, 88, -5);
    case "couronne_reine": return place(88, head - (hasCap ? 54 : hasHeadphones ? 48 : 43), 70, -4);
    case "couronne_fleurs": return place(78, head + (hasCap || accessories.includes("couronne_reine") ? 20 : 3), 95, -5);
    case "lunettes_noires": return place(74, eyes - 41, 96);
    case "lunettes_repos": return place(53, eyes - (accessories.includes("lunettes_noires") ? 12 : 28), 138);
    case "plaid": return place(73, eyes + 30, 102);
    case "pride": return place(170, grip - 52, 54, 8);
    case "bouillotte": return place(rightHand ? 158 : 58, grip - 16, 29, -10);
    case "tasse": return place(rightHand ? 165 : 48, grip - 27, 34, -7);
    case "cafe_glace":
    case "matcha": return place(rightHand ? 155 : 45, grip - 29, 46, rightHand ? 8 : -8);
  }
}
