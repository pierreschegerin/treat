export const mascotIllustrations = {
  happy: { width: 499, height: 418 },
  pain: { width: 1312, height: 1199 },
  zen: { width: 494, height: 458 },
  cozy: { width: 491, height: 479 },
  love: { width: 486, height: 463 },
  idea: { width: 501, height: 483 },
  celebrate: { width: 497, height: 447 },
} as const;

export type MascotIllustration = keyof typeof mascotIllustrations;

// Saved check-ins still use the original mood keys.
const earlierMoods = {
  calm: "zen",
  tired: "cozy",
  sos: "zen",
  proud: "celebrate",
  curious: "idea",
  eating: "cozy",
} as const;

export type MascotMood = MascotIllustration | keyof typeof earlierMoods;

export function getMascotIllustration(mood: MascotMood): MascotIllustration {
  if (Object.hasOwn(earlierMoods, mood)) return earlierMoods[mood as keyof typeof earlierMoods];
  return Object.hasOwn(mascotIllustrations, mood) ? mood as MascotIllustration : "happy";
}
