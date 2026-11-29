import type { CSSProperties } from "react";
import type { MascotIllustration } from "@/lib/mascot-moods";
import type { AccessoryId } from "@/lib/mascot-store";

type Point = readonly [x: number, y: number];
type FittedAccessoryId = Exclude<AccessoryId, "none">;

const portraitSize = 248;
const catalogViewBox: readonly [width: number, height: number] = [96, 88];
const heldItems = ["pride", "cafe_glace", "matcha", "bouillotte", "tasse"] as const;

// Coordinates follow the visible features of each portrait in its object-contain square.
const landmarks = {
  happy: { head: [124, 30], eyes: [[101, 90], [153, 87]], hands: [[67, 130], [187, 124]] },
  celebrate: { head: [122, 42], eyes: [[92, 101], [145, 104]], hands: [[66, 140], [173, 142]] },
  pain: { head: [125, 50], eyes: [[98, 110], [145, 111]], hands: [[110, 165], [135, 170]] },
  zen: { head: [125, 44], eyes: [[99, 108], [151, 107]], hands: [[66, 178], [175, 176]] },
  cozy: { head: [124, 39], eyes: [[104, 104], [156, 100]], hands: [[119, 168], [172, 167]] },
  love: { head: [121, 38], eyes: [[99, 94], [150, 93]], hands: [[109, 151], [143, 150]] },
  idea: { head: [121, 44], eyes: [[90, 96], [139, 100]], hands: [[100, 138], [148, 176]] },
} as const satisfies Record<MascotIllustration, { head: Point; eyes: readonly [Point, Point]; hands: readonly [Point, Point] }>;

const headwearLayers: Partial<Record<FittedAccessoryId, number>> = {
  casque: 0,
  casquette: 1,
  couronne_reine: 2,
  couronne_fleurs: 3,
};

export function mascotAccessoryLayer(id: FittedAccessoryId) {
  return headwearLayers[id] ?? 4;
}

function place(
  [x, y]: Point,
  [anchorX, anchorY]: Point,
  width: number,
  angle = 0,
  [viewBoxWidth, viewBoxHeight] = catalogViewBox,
): CSSProperties {
  const scale = width / viewBoxWidth;
  return {
    left: `${(x - anchorX * scale) / portraitSize * 100}%`,
    top: `${(y - anchorY * scale) / portraitSize * 100}%`,
    width: `${width / portraitSize * 100}%`,
    transformOrigin: `${anchorX / viewBoxWidth * 100}% ${anchorY / viewBoxHeight * 100}%`,
    rotate: `${angle}deg`,
  };
}

export function fitMascotAccessory(
  mood: MascotIllustration,
  id: FittedAccessoryId,
  accessories: readonly FittedAccessoryId[],
): CSSProperties {
  const { head: [headX, headY], eyes, hands } = landmarks[mood];
  const [leftEye, rightEye] = eyes;
  const eyeDx = rightEye[0] - leftEye[0];
  const eyeDy = rightEye[1] - leftEye[1];
  const eyeDistance = Math.hypot(eyeDx, eyeDy);
  const eyeAngle = Math.atan2(eyeDy, eyeDx) * 180 / Math.PI;
  const hasCap = accessories.includes("casquette");
  const hasCrown = accessories.includes("couronne_reine");
  const hasHeadphones = accessories.includes("casque");
  const otherHeldItem = heldItems.find((item) => item !== id && accessories.includes(item));
  const rightHand = id === "pride" || Boolean(otherHeldItem && otherHeldItem !== "pride" && otherHeldItem < id);
  const grip = hands[rightHand ? 1 : 0];
  const drinkAngle = rightHand ? 8 : -8;

  switch (id) {
    case "casque":
      return { ...place([headX, headY - 6], [48, 4], 136), scale: "1 .86" };
    case "casquette":
      return place([headX, headY + (hasCrown ? 27 : 14)], [50, 56], 91, -6);
    case "couronne_reine":
      return place([headX, headY + (hasCap ? -5 : hasHeadphones ? 2 : 13)], [48, 70], hasCap ? 48 : 68, -4);
    case "couronne_fleurs":
      return place([headX, headY + (hasCap || hasCrown ? 25 : 16)], [62, 20], 104, -4, [120, 52]);
    case "lunettes_noires":
      return place(leftEye, [24, 41], eyeDistance * 96 / 48, eyeAngle);
    case "lunettes_repos": {
      const rise = accessories.includes("lunettes_noires") ? 28 : 0;
      return place([leftEye[0], leftEye[1] - rise], [43, 29], eyeDistance * 130 / 44, eyeAngle, [130, 54]);
    }
    case "plaid":
      return place([headX, Math.max(leftEye[1], rightEye[1]) + 50], [70, 29], 103, 0, [140, 85]);
    case "pride":
      return place(grip, [22, 83], 60, mood === "happy" ? 8 : 25);
    case "bouillotte":
      return place(grip, [41, 77], 31, drinkAngle, [82, 110]);
    case "tasse":
      return place(grip, [rightHand ? 76 : 25, 72], 37, drinkAngle, [90, 120]);
    case "cafe_glace":
    case "matcha":
      return place(grip, [48, 67], 45, drinkAngle);
  }
}
