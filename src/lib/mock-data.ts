export type Symptom = { name: string; icon: string; selected?: boolean };

export const symptoms: Symptom[] = [
  { name: "Douleurs pelviennes", icon: "♡", selected: true },
  { name: "Fatigue", icon: "☁", selected: true },
  { name: "Ballonnements", icon: "◌" },
  { name: "Digestion", icon: "⌁" },
  { name: "Humeur", icon: "☼" },
  { name: "Sommeil", icon: "☾" },
  { name: "Maux de tête", icon: "✳" },
  { name: "Énergie", icon: "ϟ" },
];

export const journalEntries = [
  { day: "Aujourd'hui", date: "28 nov.", pain: 4, mood: "Un peu fatiguée", note: "Une journée plus douce après une bonne nuit." },
  { day: "Hier", date: "27 nov.", pain: 6, mood: "Besoin de calme", note: "Tiraillements en fin de journée." },
  { day: "Mercredi", date: "26 nov.", pain: 3, mood: "Plutôt sereine", note: "Petite marche qui m'a fait du bien." },
];

export type Recipe = { id: string; title: string; time: string; tag: string; image: string; photo?: string; description: string; ingredients: string[]; steps: string[] };

export const recipes: Recipe[] = [
  {
    id: "sesame",
    title: "Bowl arc-en-ciel au sésame",
    time: "20 min",
    tag: "Sans lactose",
    image: "🥗",
    photo: "/images/bowl-sesame.webp",
    description: "Un bol coloré de riz, de saumon et de légumes, avec une sauce au sésame.",
    ingredients: ["Riz", "Saumon", "Carottes râpées", "Chou rouge", "Edamame", "Avocat", "Sésame", "Jus de citron"],
    steps: ["Fais cuire le riz et les edamame selon les indications des emballages.", "Fais cuire le saumon à la poêle. Coupe l’avocat et le chou.", "Dispose le tout dans un bol, puis ajoute les graines de sésame et le jus de citron."],
  },
  { id: "bowl", title: "Bowl réconfortant", time: "20 min", tag: "Énergie douce", image: "🥑", description: "Un bol coloré et nourrissant, à adapter à tes envies et à ce que tu as sous la main.", ingredients: ["1 patate douce", "Pois chiches rôtis", "Avocat", "Une poignée de jeunes pousses", "Sauce tahini-citron"], steps: ["Coupe et fais rôtir la patate douce 20 minutes.", "Réchauffe les pois chiches avec un filet d'huile d'olive.", "Assemble le tout avec l'avocat et la sauce."] },
  { id: "soupe", title: "Soupe veloutée du soir", time: "30 min", tag: "Tout doux", image: "🥣", description: "Une soupe simple pour les soirs où l'énergie manque. Le plaisir et la praticité comptent aussi.", ingredients: ["1 courge butternut", "1 carotte", "500 ml de bouillon", "Un peu de crème"], steps: ["Épluche et coupe les légumes en morceaux.", "Fais-les cuire dans le bouillon 25 minutes.", "Mixe et ajoute un peu de crème selon ton goût."] },
  { id: "porridge", title: "Porridge pomme-cannelle", time: "10 min", tag: "Petit-déjeuner", image: "🍎", description: "Un petit-déjeuner chaud et réconfortant, prêt en quelques minutes.", ingredients: ["50 g de flocons d'avoine", "200 ml de lait au choix", "1 pomme", "Cannelle", "Une cuillère de purée d'amande"], steps: ["Fais chauffer l'avoine avec le lait.", "Ajoute la pomme en morceaux et la cannelle.", "Sers avec une cuillère de purée d'amande."] },
];

export type MovementVideo = {
  id: string;
  youtubeId: string;
  title: string;
  duration: string;
  category: "Respiration" | "Mobilité" | "Bassin";
  creator: string;
  description: string;
  preparation: string;
  note?: string;
};

// Vidéos publiques de Maite Amestoy, kinésithérapeute et professeure de yoga.
export const videos: MovementVideo[] = [
  {
    id: "diaphragme",
    youtubeId: "fru1KnAucxk",
    title: "Yoga endométriose : spécial diaphragme",
    duration: "15 min",
    category: "Respiration",
    creator: "Maite la Kiné",
    description: "Une séance guidée autour de la respiration, du diaphragme et du haut du corps.",
    preparation: "Aucun matériel nécessaire selon la créatrice.",
  },
  {
    id: "bassin-hanches",
    youtubeId: "ZrKOYxNdR0w",
    title: "Yoga endométriose : bassin et hanches",
    duration: "12 min",
    category: "Mobilité",
    creator: "Maite la Kiné",
    description: "Des mouvements doux guidés pour explorer la mobilité du bassin et des hanches.",
    preparation: "Prévois un espace confortable pour bouger à ton rythme.",
  },
  {
    id: "congestion-bassin",
    youtubeId: "TjuxjweixDA",
    title: "Yoga endométriose : congestion du bassin",
    duration: "17 min",
    category: "Bassin",
    creator: "Maite la Kiné",
    description: "Une pratique douce centrée sur le bassin et la respiration.",
    preparation: "Prévois une ou deux briques de yoga et une sangle, comme indiqué dans la vidéo.",
    note: "La créatrice précise de pratiquer cette séance en dehors des règles.",
  },
];

export const adviceArticles = [
  { id: "guilt", category: "Émotions", title: "Faire de la place à ce que tu ressens", read: "4 min", emoji: "💛", summary: "Accueillir une émotion ne veut pas dire s'y résigner. C'est une façon de s'écouter avec douceur.", body: "Quand la douleur ou la fatigue prend beaucoup de place, il est normal de ressentir de la frustration, de la tristesse ou de la colère. Essaie de nommer ce qui est là, sans te demander de le faire disparaître tout de suite. Une main posée sur le ventre, quelques respirations lentes ou un message à une personne de confiance peuvent offrir un petit point d'appui." },
  { id: "pacing", category: "Énergie", title: "La méthode des petits pas", read: "3 min", emoji: "🌱", summary: "Préserver son énergie, ce n'est pas renoncer : c'est choisir où la déposer.", body: "Les jours avec peu d'énergie, tu peux essayer de découper une tâche en étapes courtes et de prévoir une pause avant d'être épuisée. Il n'y a pas de quota à atteindre : ton rythme est le bon repère. Certaines journées demanderont simplement du repos." },
  { id: "social", category: "Vie sociale", title: "Prendre soin de soi sans s'isoler", read: "5 min", emoji: "🫶", summary: "Ta vie sociale fait partie de ta vie, et elle a sa place dans ton équilibre.", body: "Avant une sortie, tu peux prévoir une option de retour plus tôt ou choisir un moment de repos. Pendant, essaie de revenir à la conversation plutôt qu'à une liste de règles. Après, pas de punition ni de compensation : un peu d'eau, du repos si tu en as envie, et de la bienveillance." },
];

export const freeAdvice = ["Ton journal peut t'aider à voir des tendances, mais une journée isolée ne raconte pas toute l'histoire.", "Une pause, un coussin chaud ou un mouvement doux peuvent parfois apporter du confort. Choisis ce qui te convient.", "Il n'existe pas de façon parfaite de vivre ton cycle : tes repères sont personnels."];

export const mealPlan = [
  { day: "Lundi", meals: ["Porridge pomme-cannelle", "Bowl réconfortant", "Soupe veloutée"] },
  { day: "Mardi", meals: ["Yaourt, fruits et granola", "Restes du bowl", "Omelette aux légumes"] },
  { day: "Mercredi", meals: ["Tartine avocat-œuf", "Soupe veloutée", "Pâtes aux légumes rôtis"] },
];

export const groceryList = ["Patate douce", "Pois chiches", "Avocats", "Jeunes pousses", "Butternut", "Flocons d'avoine", "Pommes", "Œufs"];
