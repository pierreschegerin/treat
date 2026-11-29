export const BODY_MAP_MODULE = "1.1";
export const BODY_MAP_WIDTH = 396;
export const BODY_MAP_HEIGHT = 576;

export const bodyZones = [
  { id: "tete", label: "Tête / migraine", side: "front", x: 198, y: 48 },
  { id: "poitrine", label: "Poitrine / tensions", side: "front", x: 170, y: 163 },
  { id: "abdomen", label: "Ventre / ballonnements", side: "front", x: 226, y: 230 },
  { id: "bassin", label: "Bas-ventre / utérus et ovaires", side: "front", x: 174, y: 278 },
  { id: "hanches", label: "Aine / hanches", side: "front", x: 241, y: 314 },
  { id: "jambes", label: "Jambes / lourdeur", side: "front", x: 220, y: 425 },
  { id: "nuque", label: "Nuque et épaules", side: "back", x: 198, y: 112 },
  { id: "dos-milieu", label: "Milieu du dos", side: "back", x: 176, y: 180 },
  { id: "dos", label: "Bas du dos / lombaires", side: "back", x: 222, y: 242 },
  { id: "sacrum", label: "Bassin / sacrum", side: "back", x: 183, y: 302 },
  { id: "cuisses", label: "Arrière des cuisses / sciatique", side: "back", x: 224, y: 377 },
] as const;

const previousZones = [
  { id: "digestion", label: "Digestion" },
  { id: "fatigue", label: "Fatigue" },
  { id: "gauche", label: "Cuisse gauche" },
  { id: "droite", label: "Cuisse droite" },
] as const;

export function readBodyMapZones(answers: Record<string, string>) {
  return [...bodyZones, ...previousZones].flatMap(({ id, label }) => {
    const intensity = Number(answers["zone:" + id]);
    return Number.isInteger(intensity) && intensity >= 1 && intensity <= 10 ? [{ id, label, intensity }] : [];
  });
}
