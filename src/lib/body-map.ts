export const BODY_MAP_MODULE = "1.1";

export const bodyZones = [
  { id: "tete", label: "Tête / migraine", side: "front", x: 110, y: 24 },
  { id: "poitrine", label: "Poitrine / tensions", side: "front", x: 89, y: 71 },
  { id: "abdomen", label: "Ventre / ballonnements", side: "front", x: 131, y: 96 },
  { id: "bassin", label: "Bas-ventre / utérus et ovaires", side: "front", x: 95, y: 123 },
  { id: "hanches", label: "Aine / hanches", side: "front", x: 135, y: 149 },
  { id: "jambes", label: "Jambes / lourdeur", side: "front", x: 94, y: 204 },
  { id: "nuque", label: "Nuque et épaules", side: "back", x: 110, y: 61 },
  { id: "dos-milieu", label: "Milieu du dos", side: "back", x: 87, y: 92 },
  { id: "dos", label: "Bas du dos / lombaires", side: "back", x: 132, y: 111 },
  { id: "sacrum", label: "Bassin / sacrum", side: "back", x: 99, y: 142 },
  { id: "cuisses", label: "Arrière des cuisses / sciatique", side: "back", x: 127, y: 182 },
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
