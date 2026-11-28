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
    { id: "raton", name: "Raton Laveur Chapardeur", price: 125, icon: "🦝", description: "A probablement volé tes snacks" },
    { id: "teckel", name: "Teckel Saucisse", price: 170, icon: "🐶", description: "Court sur pattes, max d’attitude" },
    { id: "capybara", name: "Capybara Imperturbable", price: 220, icon: "🐾", description: "Zéro stress, quoi qu’il arrive" },
  ],
  color: [
    { id: "default", name: "Abricot Original", price: 0, icon: "🍑", swatch: "#ffc388" },
    { id: "menthe", name: "Menthe Électrique", price: 50, icon: "🌿", swatch: "#8de2af" },
    { id: "lilas", name: "Lilas Pop", price: 80, icon: "💜", swatch: "#c49cf3" },
    { id: "cobalt", name: "Bleu Cobalt", price: 110, icon: "💙", swatch: "#5379e8" },
    { id: "or_metallique", name: "Or Métallique", price: 150, icon: "✨", swatch: "#e5b64f" },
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
