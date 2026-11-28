export const shopCategories = [
  { id: "accessory", label: "Accessoires", icon: "🎧" },
  { id: "pet", label: "Animal", icon: "🐾" },
  { id: "color", label: "Couleur", icon: "🎨" },
  { id: "dance", label: "Danse", icon: "🎵" },
] as const;

export type ShopCategory = (typeof shopCategories)[number]["id"];
type CatalogEntry = { id: string; name: string; price: number; icon: string; description?: string; swatch?: string };

export const shopCatalog = {
  accessory: [
    { id: "casque", name: "Casque Antibruit", price: 30, icon: "🎧", description: "Pour filtrer les conseils non sollicités" },
    { id: "pride", name: "Drapeau Pride / LGBT", price: 45, icon: "🏳️‍🌈", description: "Petit drapeau arc-en-ciel tenu fièrement sur le côté de la mascotte" },
    { id: "lunettes_noires", name: "Lunettes de Soleil Noires", price: 65, icon: "🕶️", description: "Mode incognito activé" },
    { id: "cafe_glace", name: "Café Glacé XXL", price: 85, icon: "🧋", description: "Carburant de survie" },
    { id: "casquette", name: "Casquette à l’Envers", price: 115, icon: "🧢", description: "Style détente assumé" },
    { id: "matcha", name: "Matcha Glacé", price: 150, icon: "🍵", description: "Un nuage de lait, deux glaçons et du matcha" },
    { id: "couronne_reine", name: "Couronne de Reine", price: 200, icon: "👑", description: "Titre mérité au quotidien" },
  ],
  pet: [
    { id: "pigeon", name: "Pigeon Blasé", price: 50, icon: "🐦", description: "Juge le monde en silence à tes côtés" },
    { id: "grenouille", name: "Grenouille en Bottes", price: 85, icon: "🐸", description: "Toujours prête, même sous la pluie" },
    { id: "chat", name: "Chat de Sieste", price: 125, icon: "🐱", description: "A déjà repéré le meilleur coin pour dormir" },
    { id: "teckel", name: "Teckel Saucisse", price: 170, icon: "🐶", description: "Court sur pattes, max d’attitude" },
    { id: "capybara", name: "Capybara Imperturbable", price: 220, icon: "🐾", description: "Zéro stress, quoi qu’il arrive" },
  ],
  color: [
    { id: "default", name: "Rose Pétale", price: 0, icon: "🌸", swatch: "#FD6F80" },
    { id: "peche", name: "Pêche Douce", price: 45, icon: "🍑", swatch: "#F5A081" },
    { id: "menthe", name: "Vert Sauge", price: 50, icon: "🌿", swatch: "#9DBE98" },
    { id: "lilas", name: "Lavande Pop", price: 80, icon: "💜", swatch: "#B9A3E8" },
    { id: "cobalt", name: "Bleu Ciel", price: 110, icon: "💙", swatch: "#91BCEB" },
    { id: "or_metallique", name: "Or Solaire", price: 150, icon: "✨", swatch: "#FFC65C" },
  ],
  dance: [
    { id: "hochement", name: "Hochement de Tête", price: 60, icon: "🙂‍↕️" },
    { id: "pas_chasse", name: "Pas Chassé du Dimanche", price: 100, icon: "👟" },
    { id: "moonwalk", name: "Moonwalk", price: 150, icon: "🌙" },
    { id: "breakdance", name: "Breakdance", price: 210, icon: "💥" },
  ],
} as const satisfies Record<ShopCategory, readonly CatalogEntry[]>;

type CategoryItem<C extends ShopCategory> = (typeof shopCatalog)[C][number];
export type CatalogId<C extends ShopCategory = ShopCategory> = CategoryItem<C>["id"];
export type ShopItem = CatalogEntry & { id: CatalogId; category: ShopCategory };

export const shopItems: ShopItem[] = shopCategories.flatMap(({ id: category }) =>
  shopCatalog[category].map((item) => ({ ...item, category })),
);
