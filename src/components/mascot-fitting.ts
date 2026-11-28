import type { CSSProperties } from "react";
import type { AccessoryId } from "@/lib/mascot-store";

type Point = readonly [x: number, y: number];
type Pose = {
  center: number;
  top: number;
  eyes: readonly [Point, Point];
  forehead: Point;
  body: Point;
  leftGrip?: Point;
  rightGrip?: Point;
};

export const mascotImageSize = { width: 796, height: 896 };

// Landmarks use the original PNG coordinates, including its transparent margins.
const poses: readonly Pose[] = [
  { center: 430, top: 292, eyes: [[364, 472], [512, 465]], forehead: [433, 316], body: [438, 663], leftGrip: [246, 584], rightGrip: [620, 573] },
  { center: 398, top: 212, eyes: [[328, 468], [468, 468]], forehead: [399, 314], body: [399, 663], leftGrip: [236, 658], rightGrip: [562, 657] },
  { center: 366, top: 195, eyes: [[273, 463], [430, 470]], forehead: [364, 316], body: [354, 668], leftGrip: [183, 581], rightGrip: [527, 588] },
  { center: 429, top: 76, eyes: [[375, 383], [517, 378]], forehead: [437, 217], body: [437, 582] },
  { center: 398, top: 123, eyes: [[323, 348], [469, 346]], forehead: [397, 198], body: [401, 555] },
  { center: 368, top: 54, eyes: [[273, 341], [414, 359]], forehead: [353, 204], body: [359, 563] },
];

const heldItems = new Set<AccessoryId>(["pride", "cafe_glace", "matcha", "bouillotte", "tasse"]);

export function getMascotPose(expression: number, accessories: readonly AccessoryId[]) {
  const index = Math.max(0, Math.trunc(expression) || 0) % poses.length;
  const pose = poses[index];
  // Some expressions already hold a cup or a heart, or have a hand against the face.
  if (accessories.some((id) => heldItems.has(id)) && !pose.leftGrip) return { pose: poses[0], index: 0 };
  return { pose, index };
}

function fittedStyle(pose: Pose, point: Point, width: number, origin: Point, viewWidth = 96, viewHeight = 88, angle = 0): CSSProperties {
  const scale = width / viewWidth;
  const percent = (value: number) => `${value / mascotImageSize.width * 100}%`;
  return {
    left: `calc(50% + ${percent(point[0] - pose.center - origin[0] * scale)})`,
    top: `calc(12% + ${percent(point[1] - pose.top - origin[1] * scale)})`,
    width: percent(width),
    transformOrigin: `${origin[0] / viewWidth * 100}% ${origin[1] / viewHeight * 100}%`,
    rotate: `${angle}deg`,
  };
}

export function fitMascotAccessory(pose: Pose, id: AccessoryId, others: readonly AccessoryId[]): { style: CSSProperties; grip?: Point } {
  const [[leftX, leftY], [rightX, rightY]] = pose.eyes;
  const eyes: Point = [(leftX + rightX) / 2, (leftY + rightY) / 2];
  const distance = Math.hypot(rightX - leftX, rightY - leftY);
  const angle = Math.atan2(rightY - leftY, rightX - leftX) * 180 / Math.PI;
  const [headX, headY] = pose.forehead;
  // The flag always flies from the right hand. Two drinks use opposite hands.
  const rightHand = id === "pride" || (heldItems.has(id) && others.some((other) => heldItems.has(other) && other !== "pride" && other < id));
  const grip = rightHand ? pose.rightGrip : pose.leftGrip;
  const flip = rightHand ? { scale: "-1 1" } : {};
  const hasCap = others.includes("casquette");
  const hasHeadphones = others.includes("casque");

  switch (id) {
    case "lunettes_noires": return { style: fittedStyle(pose, eyes, distance * 96 / 48, [48, 42], 96, 88, angle) };
    case "lunettes_repos": return { style: fittedStyle(pose, eyes, distance * 130 / 44, [65, others.includes("lunettes_noires") ? 51 : 29], 130, 54, angle) };
    case "casque": return { style: fittedStyle(pose, [headX, headY - (hasCap ? 25 : 43)], hasCap ? 468 : 430, [48, 8], 96, 88, angle * .5) };
    case "casquette": return { style: fittedStyle(pose, [headX, headY + 8], 300, [48, 54], 96, 88, 6) };
    case "couronne_reine": return { style: fittedStyle(pose, [headX, headY + (hasCap ? -42 : hasHeadphones ? -30 : 7)], hasCap || hasHeadphones ? 150 : 220, [48, 69], 96, 88, -5) };
    case "couronne_fleurs": return { style: fittedStyle(pose, [headX, headY + (hasCap || others.includes("couronne_reine") ? 52 : 0)], 317, [60, 15], 120, 52, -5) };
    case "plaid": return { style: fittedStyle(pose, pose.body, 432, [70, 48], 140, 85) };
    case "pride": return grip ? { style: fittedStyle(pose, grip, 218, [22, 68], 96, 88, 8), grip } : { style: {} };
    case "cafe_glace":
    case "matcha": return grip ? { style: { ...fittedStyle(pose, grip, 178, [57, 60], 96, 88, rightHand ? 8 : -8), ...flip }, grip } : { style: {} };
    case "bouillotte": return grip ? { style: { ...fittedStyle(pose, grip, 149, [49, 48], 82, 110, rightHand ? 12 : -12), ...flip }, grip } : { style: {} };
    case "tasse": return grip ? { style: { ...fittedStyle(pose, grip, 155, [76, 61], 90, 120, rightHand ? 8 : -8), ...flip }, grip } : { style: {} };
    case "none": return { style: {} };
  }
}
