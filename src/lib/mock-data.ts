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

export type ProgramModule = { id: string; week: number; title: string; duration: string; format: string; description: string; signal: string };

export const programModules: ProgramModule[] = [
  { id: "1.1", week: 1, title: "Mon corps, mes symptômes", duration: "15 min", format: "Exercice guidé", description: "Commence à cartographier ce que tu ressens. Il n'y a rien à corriger ici : juste apprendre à t'écouter.", signal: "Ce que tu ressens est réel. On commence par t'écouter, pas par te corriger." },
  { id: "1.2", week: 1, title: "Comprendre l'endométriose", duration: "12 min", format: "À lire", description: "Une explication simple de l'inflammation chronique et des mots que tu peux rencontrer dans ton parcours.", signal: "Comprendre, c'est avancer à ton rythme." },
  { id: "1.3", week: 1, title: "Mon journal de bord : premier pas", duration: "10 min", format: "Dans l'app", description: "Choisis quelques repères simples : douleur, énergie, symptômes et ressenti général.", signal: "Observer sans juger est déjà une façon de prendre soin de toi." },
  { id: "2.1", week: 2, title: "Macros, micros et microbiote", duration: "10 min", format: "Mini leçon", description: "Les bases de l'alimentation expliquées sans jargon, avec un petit quiz pour retenir l'essentiel.", signal: "L'alimentation est un levier d'action, pas une liste d'interdits." },
  { id: "2.2", week: 2, title: "Idées reçues : gluten, lactose, sucre, café", duration: "15 min", format: "Mythe ou réalité", description: "Explore les idées reçues sans culpabilité. Le plaisir est une variable importante : manger quelque chose que tu aimes dans un contexte de détente a aussi sa place.", signal: "Le plaisir n'est pas l'ennemi de ta santé." },
  { id: "2.3", week: 2, title: "Mon cahier alimentaire", duration: "5 min / jour", format: "Journal", description: "Observe tes repas, ton confort et tes envies, sans noter de bons ou de mauvais points.", signal: "Observer sans juger." },
  { id: "3.1", week: 3, title: "Alimentation et inflammation", duration: "15 min", format: "Exercice interactif", description: "Découvre la logique des aliments pro et anti-inflammatoires plutôt que d'apprendre une liste par cœur.", signal: "Comprendre la logique vaut mieux que mémoriser une liste." },
  { id: "3.2", week: 3, title: "Construire une assiette équilibrée", duration: "10 min", format: "Jeu de choix", description: "Des situations du quotidien pour composer une assiette qui te convient, sans réponse toujours binaire.", signal: "Le contexte, le plaisir et le lien social font aussi partie de l'équation." },
  { id: "3.3", week: 3, title: "Relire mon cahier alimentaire", duration: "15 min", format: "Réflexion guidée", description: "Prends un instant pour repérer ce que tu observes, sans chercher à tirer de conclusions hâtives.", signal: "Tes observations t'appartiennent." },
  { id: "4.1", week: 4, title: "Mon cycle, ma carte de navigation", duration: "12 min", format: "À explorer", description: "Une carte simple des quatre phases du cycle et quelques questions pour t'auto-observer.", signal: "Ton corps ne fonctionne pas pareil toute l'année, ni même toute la semaine." },
  { id: "4.2", week: 4, title: "Adapter selon mes besoins", duration: "15 min", format: "Guide pratique", description: "Explore des adaptations possibles selon tes besoins et ta phase de cycle.", signal: "Adapter, c'est écouter, pas se contraindre." },
  { id: "4.3", week: 4, title: "Mon journal cyclique", duration: "10 min", format: "Dans l'app", description: "Ajoute la dimension du cycle à ton journal et regarde tes repères sur plusieurs semaines.", signal: "Les tendances ne sont pas des règles." },
  { id: "5.1", week: 5, title: "Changer ses habitudes à son rythme", duration: "15 min", format: "Exercice pratique", description: "Pourquoi le changement est difficile, et comment choisir un tout petit pas réaliste.", signal: "Un pas suffisamment petit peut déjà compter." },
  { id: "5.2", week: 5, title: "Cuisiner quand l'énergie manque", duration: "10 min", format: "Astuces du quotidien", description: "Des idées simples pour les jours de crise, de fatigue ou de budget serré.", signal: "Les solutions utiles sont celles qui s'adaptent à ta vraie vie." },
  { id: "5.3", week: 5, title: "Profiter de ma vie sociale", duration: "12 min", format: "Mise en situation", description: "Avant, pendant et après un repas convivial : des repères pour profiter sans subir ni culpabiliser.", signal: "Prendre soin de toi ne veut pas dire t'isoler de ta vie." },
  { id: "5.4", week: 5, title: "Mon engagement de la semaine", duration: "5 min", format: "Micro-contrat", description: "Choisis un engagement réaliste et doux envers toi-même pour cette semaine.", signal: "Tu peux ajuster ton engagement à tout moment." },
  { id: "6.1", week: 6, title: "Ma carte de crise", duration: "5 min", format: "À garder", description: "Une fiche courte à retrouver les jours difficiles, même quand tu es allongée.", signal: "Tu n'as pas besoin de tout résoudre aujourd'hui." },
  { id: "6.2", week: 6, title: "Stress et boucle douleur", duration: "12 min", format: "Outil de régulation", description: "Explore un outil concret de régulation et pourquoi la rigidité ou la privation peuvent devenir des stresseurs.", signal: "La flexibilité fait aussi partie du soin." },
  { id: "6.3", week: 6, title: "Mon bilan de mi-parcours", duration: "15 min", format: "Bilan guidé", description: "Fais le point sur tes observations, tes ressources et ce qui te soutient déjà.", signal: "Les petits changements méritent d'être reconnus." },
  { id: "7.1", week: 7, title: "Mon assiette, ma façon", duration: "20 min", format: "Synthèse personnalisée", description: "Compose tes repères à partir de ton expérience et de tes préférences.", signal: "Ton expérience est une boussole, pas une règle universelle." },
  { id: "7.2", week: 7, title: "Manger avec plaisir", duration: "15 min", format: "Réflexion guidée", description: "Réconcilie prendre soin de ton corps et vivre pleinement. La flexibilité alimentaire est un objectif en soi.", signal: "Choisir le plaisir en conscience est un choix valide." },
  { id: "7.3", week: 7, title: "Décoder l'information santé", duration: "15 min", format: "Exercice critique", description: "Quelques questions pour analyser une information santé avant de lui faire confiance.", signal: "La prudence envers les promesses miracles est une force." },
  { id: "7.4", week: 7, title: "Témoignages et communauté", duration: "15 min", format: "À écouter", description: "Découvre un témoignage et les expériences variées d'autres personnes concernées.", signal: "Chaque parcours est singulier." },
  { id: "8.1", week: 8, title: "Quand consulter ?", duration: "10 min", format: "Guide pratique", description: "Quelques repères pour identifier les signaux qui méritent d'être discutés avec un professionnel.", signal: "Demander de l'aide est une démarche de soin." },
  { id: "8.2", week: 8, title: "Mon bilan de programme", duration: "20 min", format: "Bilan personnel", description: "Rassemble ce que tu as appris, ce que tu souhaites garder et ce qui te fait du bien.", signal: "Tu peux être fière du chemin parcouru, quel qu'il soit." },
  { id: "8.3", week: 8, title: "La suite, à ma façon", duration: "10 min", format: "Ma feuille de route", description: "Dessine une suite réaliste et adaptée à la vie que tu veux mener.", signal: "Tu restes aux commandes de ton parcours." },
];

export const weeks = [
  { week: 1, theme: "Mon corps, mes symptômes", status: "En cours" },
  { week: 2, theme: "Ce que je mange, pourquoi ça compte", status: "À venir" },
  { week: 3, theme: "Inflammation et alimentation", status: "À venir" },
  { week: 4, theme: "Le cycle, les hormones et moi", status: "À venir" },
  { week: 5, theme: "Construire mes habitudes dans ma vie réelle", status: "À venir" },
  { week: 6, theme: "Gérer les moments difficiles", status: "À venir" },
  { week: 7, theme: "Mon alimentation, ma façon", status: "À venir" },
  { week: 8, theme: "Vers l'autonomie", status: "À venir" },
];

export const freeAdvice = ["Ton journal peut t'aider à voir des tendances, mais une journée isolée ne raconte pas toute l'histoire.", "Une pause, un coussin chaud ou un mouvement doux peuvent parfois apporter du confort. Choisis ce qui te convient.", "Il n'existe pas de façon parfaite de vivre ton cycle : tes repères sont personnels."];

export const mealPlan = [
  { day: "Lundi", meals: ["Porridge pomme-cannelle", "Bowl réconfortant", "Soupe veloutée"] },
  { day: "Mardi", meals: ["Yaourt, fruits et granola", "Restes du bowl", "Omelette aux légumes"] },
  { day: "Mercredi", meals: ["Tartine avocat-œuf", "Soupe veloutée", "Pâtes aux légumes rôtis"] },
];

export const groceryList = ["Patate douce", "Pois chiches", "Avocats", "Jeunes pousses", "Butternut", "Flocons d'avoine", "Pommes", "Œufs"];
