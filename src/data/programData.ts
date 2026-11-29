import type { MascotIllustration } from "@/lib/mascot-moods";

export type ModuleId = `${number}.${number}`;
export type LessonField = {
  id: string;
  label: string;
} & ({ kind?: "text" } | { kind: "range"; minLabel: string; maxLabel: string } | { kind: "select"; options: string[] });

type Resource = { name: string; url: string };
export type LessonIcon =
  | "alert" | "flash" | "food" | "heart" | "journal" | "leaf" | "lock" | "macros"
  | "microbiote" | "micros" | "moon" | "people" | "pie" | "pulse" | "scale"
  | "search" | "time" | "water";

export type ContentCard = { title: string; text: string; source?: Resource; illustration?: LessonIcon };
type ChoiceOption = { label: string; feedback: string; icon: LessonIcon; correct?: boolean; tag?: string };
type StepLead = { title: string; text: string; source?: Resource };
export type LessonStep = StepLead & (
  | { type: "read"; points: string[] }
  | { type: "choice"; layout: "quiz" | "myth" | "duel"; options: ChoiceOption[] }
  | { type: "cards"; cards: ContentCard[] }
  | { type: "comparison"; cards: [ContentCard, ContentCard] }
  | { type: "fields"; fields: LessonField[] }
  | { type: "body" | "cycle" | "wheel" | "breath" | "plate" | "balance" | "recap" }
);

export type ProgramModule = {
  id: ModuleId;
  title: string;
  shortTitle?: string;
  minutes: number;
  format: "body" | "quiz" | "journal" | "cards" | "game" | "cycle" | "plan";
  steps: [LessonStep, LessonStep, LessonStep] | [LessonStep, LessonStep, LessonStep, LessonStep];
};

export type ProgramReward = { id: string; title: string; amount: number; after: ModuleId; trophy?: true };

export type ProgramWeek = {
  number: number;
  title: string;
  signal: string;
  mascot: MascotIllustration;
  modules: ProgramModule[];
  reward?: ProgramReward;
};

export type ProgramBlock = {
  number: number;
  title: string;
  intention: string;
  color: string;
  light: string;
  dark: string;
  weeks: ProgramWeek[];
};

const oms = { name: "Comprendre l’endométriose · OMS", url: "https://www.who.int/fr/news-room/fact-sheets/detail/endometriosis" };
const eshre = { name: "Recommandations sur l’endométriose · ESHRE", url: "https://www.eshre.eu/Guidelines-and-Legal/Guidelines/Endometriosis-guideline" };
const cycle = { name: "Le cycle menstruel · Assurance Maladie", url: "https://www.ameli.fr/assure/sante/themes/puberte/informations-conseils-regles" };
const urgence = { name: "Douleur abdominale et urgences · Assurance Maladie", url: "https://www.ameli.fr/assure/sante/themes/mal-ventre/que-faire-cas-faut-consulter" };
const grossesse = { name: "Grossesse extra-utérine · Assurance Maladie", url: "https://www.ameli.fr/assure/sante/devenir-parent/grossesse/difficultes-et-maladies-pendant-la-grossesse/grossesse-extra-uterine" };
const saignements = { name: "Saignements et urgences · Assurance Maladie", url: "https://www.ameli.fr/assure/sante/themes/saignements-gynecologiques-anormaux/saignements-entre-les-regles-ou-regles-tres-abondantes-longues-le-bilan" };

const alcool = { name: "Repères sur l’alcool · Santé publique France", url: "https://invs.santepubliquefrance.fr/alcool/comment-reduire-les-risques-de-la-consommation-dalcool" };

function read(title: string, text: string, points: string[], source?: Resource): LessonStep {
  return { type: "read", title, text, points, source };
}

function quiz(title: string, text: string, answers: [string, string, boolean, LessonIcon][]): LessonStep {
  return { type: "choice", layout: "quiz", title, text, options: answers.map(([label, feedback, correct, icon]) => ({ label, feedback, correct, icon })) };
}

function myth(title: string, text: string, trueStatement: boolean, feedback: string, icon: LessonIcon, source?: Resource): LessonStep {
  return { type: "choice", layout: "myth", title, text, source, options: [
    { label: "Mythe", feedback, icon, correct: !trueStatement },
    { label: "Réalité", feedback, icon, correct: trueStatement },
  ] };
}

function duel(title: string, text: string, options: [ChoiceOption, ChoiceOption]): LessonStep {
  return { type: "choice", layout: "duel", title, text, options };
}

function cards(title: string, text: string, entries: ContentCard[]): LessonStep {
  return { type: "cards", title, text, cards: entries };
}

function fields(title: string, text: string, ...items: LessonField[]): LessonStep {
  return { type: "fields", title, text, fields: items };
}

export const programBlocks: ProgramBlock[] = [
  {
    number: 1, title: "Se situer", intention: "Je comprends ce qui se passe dans mon corps et je sors de l’errance.",
    color: "#E87A7A", light: "#FCEAEA", dark: "#823C40",
    weeks: [
      {
        number: 1, title: "Mon corps, mes symptômes", mascot: "idea",
        signal: "Ce que tu ressens est réel. On commence par t’écouter, pas par te corriger.",
        reward: { id: "semaine-1", title: "Coffre de la semaine\u00a01", amount: 25, after: "1.3" },
        modules: [
          {
            id: "1.1", title: "Cartographie de mes symptômes", shortTitle: "Ma carte des symptômes", minutes: 15, format: "body",
            steps: [
              read("Ma carte du corps", "Repère tes sensations.", ["Zones", "Intensité", "Contexte"]),
              { type: "body", title: "Où le ressens-tu ?", text: "Touche une zone, puis règle l’intensité." },
              fields("Le contexte compte", "", { id: "contexte", label: "Moment ou activité" }),
            ],
          },
          {
            id: "1.2", title: "Comprendre l’endométriose : inflammation chronique vs aiguë", shortTitle: "Comprendre l’endométriose", minutes: 12, format: "quiz",
            steps: [
              {
                type: "comparison", title: "Aiguë ou chronique ?", text: "L’endométriose peut s’accompagner d’une inflammation durable.",
                cards: [
                  { title: "Aiguë", text: "Rapide et souvent brève", illustration: "flash" },
                  { title: "Chronique", text: "Persistante ou récurrente", illustration: "time" },
                ], source: oms,
              },
              quiz("Inflammation aiguë", "Quel exemple montre une réponse rapide ?", [
                ["Une coupure récente", "Réaction rapide à la blessure.", true, "flash"],
                ["Des mois d’inflammation", "Une inflammation chronique persiste.", false, "time"],
              ]),
              quiz("Douleur et variations", "Une douleur chronique peut-elle varier ?", [
                ["Toujours la même", "Son intensité peut varier.", false, "scale"],
                ["Variable selon les jours", "Même chronique, elle peut fluctuer.", true, "pulse"],
              ]),
              quiz("Préparer ma consultation", "Que noter pour la consultation ?", [
                ["Zones, moments et impact", "Repères utiles en consultation.", true, "journal"],
                ["Un chiffre seulement", "Ajoute le contexte et l’impact.", false, "scale"],
              ]),
            ],
          },
          {
            id: "1.3", title: "Mon journal de bord : premier pas", shortTitle: "Mon premier journal de bord", minutes: 10, format: "journal",
            steps: [
              read("Comment vas-tu ?", "Observe comment tu te sens.", ["Douleur", "Énergie", "Ressenti"]),
              fields("Mon énergie, ma douleur", "Ajuste les curseurs.", { id: "douleur", label: "Douleur", kind: "range", minLabel: "Aucune", maxLabel: "Très intense" }, { id: "energie", label: "Énergie", kind: "range", minLabel: "À plat", maxLabel: "Pleine d’élan" }),
              fields("Mon ressenti du jour", "Choisis un mot ou note un détail.", { id: "ressenti", label: "Ressenti général", kind: "select", options: ["Apaisée", "Fatiguée", "Préoccupée", "De bonne humeur", "Mitigée"] }, { id: "symptome", label: "Symptôme ou événement" }),
            ],
          },
        ],
      },
      {
        number: 2, title: "Ce que je mange, pourquoi ça compte", mascot: "love",
        signal: "L’alimentation est un levier d’action, pas une liste d’interdits, pas une source de culpabilité.",
        modules: [
          {
            id: "2.1", title: "Macros, micros, microbiote : les bases sans jargon", shortTitle: "Macros, micros et microbiote", minutes: 10, format: "quiz",
            steps: [
              quiz("Les macronutriments", "Quels nutriments apportent de l’énergie ?", [
                ["Glucides, lipides, protéines", "Les trois apportent de l’énergie.", true, "food"],
                ["Fer, calcium, vitamine C", "Ce sont des micronutriments.", false, "micros"],
              ]),
              cards("Trois repères nutrition", "Touche une fiche.", [
                { title: "Macronutriments", text: "Glucides, lipides et protéines", illustration: "macros" },
                { title: "Micronutriments", text: "Vitamines et minéraux", illustration: "micros" },
                { title: "Microbiote", text: "Micro-organismes de l’intestin", illustration: "microbiote" },
              ]),
              fields("Dans mon assiette", "Repère un nutriment.", { id: "repere", label: "Mon repas et mon repère" }),
            ],
          },
          {
            id: "2.2", title: "Idées reçues : gluten, lactose, sucre, café, thé", shortTitle: "Mythe ou réalité ?", minutes: 15, format: "game",
            steps: [
              myth("Gluten et lactose", "Le gluten et le lactose sont toujours à exclure en cas d’endométriose.", false, "Éviction selon indication individuelle.", "macros", eshre),
              myth("Dessert et café", "Un dessert, du thé ou du café ruine ta semaine.", false, "L’équilibre se construit dans la durée.", "food"),
              myth("Le plaisir compte", "Plaisir et confort peuvent coexister.", true, "Le plaisir compte.", "heart"),
              fields("Une idée à revoir", "", { id: "reflexion", label: "Mon observation" }),
            ],
          },
          {
            id: "2.3", title: "Mon cahier alimentaire : observer sans juger", shortTitle: "Mon cahier alimentaire", minutes: 5, format: "journal",
            steps: [
              read("Mon cahier alimentaire", "Observe un repas récent.", ["Repas", "Contexte", "Ressenti"]),
              fields("Autour de mon repas", "Heure, lieu, compagnie.", { id: "repas", label: "Repas et contexte" }),
              fields("Avant et après", "Faim, plaisir, confort…", { id: "avant", label: "Avant le repas" }, { id: "apres", label: "Après le repas" }),
            ],
          },
        ],
      },
    ],
  },
  {
    number: 2, title: "Comprendre et relier", intention: "Je fais le lien entre ce que je vis et ce sur quoi je peux agir.",
    color: "#E59560", light: "#FDF0E6", dark: "#80462D",
    weeks: [
      {
        number: 3, title: "Inflammation et alimentation : construire le lien", mascot: "happy",
        signal: "Comprendre la logique vaut mieux que mémoriser une liste, parce que la vie ne ressemble pas à une liste.",
        reward: { id: "mi-parcours", title: "Coffre mi-parcours", amount: 30, after: "3.3" },
        modules: [
          {
            id: "3.1", title: "Aliments pro et anti-inflammatoires : la logique", shortTitle: "Alimentation et inflammation", minutes: 15, format: "game",
            steps: [
              { type: "balance", title: "Le rythme des repas", text: "Explore un équilibre souple.", source: eshre },
              quiz("Fibres et graisses", "Lentilles, légumes, colza : quels apports ?", [
                ["Fibres et graisses insaturées", "Varie selon ta tolérance.", true, "leaf"],
                ["Des aliments à éviter", "Ils diversifient l’assiette.", false, "food"],
              ]),
              quiz("La fréquence compte", "Comment varier la charcuterie ?", [
                ["Interdire chaque écart", "Varie progressivement.", false, "lock"],
                ["Varier les protéines", "Essaie des lentilles ou des œufs.", true, "food"],
              ]),
              quiz("Un inconfort digestif", "Ballonnement après un repas rapide.", [
                ["Observer le contexte", "Note le contexte et la répétition.", true, "journal"],
                ["Conclure à une inflammation", "Impossible de conclure sur un épisode.", false, "pulse"],
              ]),
            ],
          },
          {
            id: "3.2", title: "Construire une assiette équilibrée : This or That", shortTitle: "This or That", minutes: 10, format: "game",
            steps: [
              read("Un choix qui convient", "La faim, le temps et le plaisir comptent.", ["Plaisir", "Sérénité", "Énergie"]),
              duel("Tarte ou salade ?", "Un déjeuner entre amies.", [
                { label: "Tarte maison", feedback: "Le plaisir partagé compte.", icon: "pie", tag: "Plaisir" },
                { label: "Salade préparée", feedback: "Complète-la selon ta faim.", icon: "leaf", tag: "Pratique" },
              ]),
              duel("Un dîner facile", "Peu d’énergie ce soir.", [
                { label: "Soupe et tartine", feedback: "Adapte la portion à ta faim.", icon: "food", tag: "Sérénité" },
                { label: "Riz, légumes et œuf", feedback: "Restes et surgelés simplifient.", icon: "flash", tag: "Énergie" },
              ]),
            ],
          },
          {
            id: "3.3", title: "Analyser mon cahier alimentaire : qu’est-ce que je vois ?", shortTitle: "Relire mon cahier", minutes: 15, format: "journal",
            steps: [
              { type: "recap", title: "Mon dernier repas", text: "Relis ton cahier." },
              fields("Ce qui se répète", "Compare contexte et sensations.", { id: "tendance", label: "Une sensation qui revient" }, { id: "contexte", label: "Autre facteur possible" }),
              fields("Ma prochaine observation", "", { id: "piste", label: "La prochaine fois…" }),
            ],
          },
        ],
      },
      {
        number: 4, title: "Le cycle, les hormones et moi", mascot: "zen",
        signal: "Ton corps ne fonctionne pas pareil toute l’année, ni même toute la semaine. Adapter, c’est écouter, pas se contraindre.",
        modules: [
          {
            id: "4.1", title: "Mon cycle menstruel : une carte de navigation", shortTitle: "La carte de mon cycle", minutes: 12, format: "cycle",
            steps: [
              read("Quatre repères du cycle", "L’ovulation peut changer de jour.", ["Règles", "Phase folliculaire", "Ovulation", "Phase lutéale"], cycle),
              { type: "wheel", title: "Explore ton cycle", text: "Touche une phase." },
              fields("Mes signes personnels", "", { id: "signe", label: "Mon signe" }),
            ],
          },
          {
            id: "4.2", title: "Adapter son alimentation selon les phases", shortTitle: "Adapter selon mes besoins", minutes: 15, format: "cycle",
            steps: [
              read("Adapter à mes besoins", "L’appétit et l’énergie varient.", ["Faim", "Confort", "Énergie"]),
              { type: "wheel", title: "Mes idées de confort", text: "Choisis une phase.", source: cycle },
              quiz("Quand j’ai plus faim", "Quel ajustement essayer ?", [
                ["Attendre la phase suivante", "Tu peux manger dès maintenant.", false, "time"],
                ["Collation ou portion adaptée", "Écoute ta faim.", true, "food"],
              ]),
            ],
          },
          {
            id: "4.3", title: "Journal de bord : ajouter la dimension cyclique", shortTitle: "Mon journal cyclique", minutes: 10, format: "journal",
            steps: [
              read("Relire mon cycle", "Les jours du suivi restent indicatifs.", ["Jour", "Douleur", "Énergie"]),
              { type: "cycle", title: "Mes dernières semaines", text: "" },
              fields("Mon repère cyclique", "", { id: "phase", label: "Jour ou phase" }, { id: "observation", label: "Mon observation" }),
            ],
          },
        ],
      },
    ],
  },
  {
    number: 3, title: "Agir et ajuster", intention: "Je passe à l’action progressivement, à partir de ce qui est faisable dans ma vie.",
    color: "#C96E8A", light: "#F9EBF0", dark: "#78364F",
    weeks: [
      {
        number: 5, title: "Construire mes habitudes dans ma vie réelle", mascot: "celebrate",
        signal: "Prendre soin de toi ne veut pas dire t’isoler de ta vie. Ça veut dire y participer différemment.",
        modules: [
          {
            id: "5.1", title: "Le changement d’habitude : pourquoi c’est difficile", shortTitle: "Une habitude à mon rythme", minutes: 15, format: "plan",
            steps: [
              read("Une petite habitude", "Associe un geste à un moment.", ["Situation", "Action", "Répétition"]),
              fields("Si… alors…", "Si je rentre tard, je réchauffe ma soupe.", { id: "si", label: "Si cette situation arrive…" }, { id: "alors", label: "Alors je peux…" }),
              fields("Version plus simple", "", { id: "alternative", label: "Mon plan allégé" }),
            ],
          },
          {
            id: "5.2", title: "Cuisiner avec l’endométriose : crise, fatigue, budget", shortTitle: "Cuisiner quand l’énergie varie", minutes: 10, format: "cards",
            steps: [
              read("Cuisiner à mon rythme", "Adapte selon ton énergie.", ["Temps", "Budget", "Relais"]),
              cards("Idées du quotidien", "Touche une situation.", [
                { title: "Peu d’énergie", text: "Pain, houmous et un fruit", illustration: "flash" },
                { title: "Un peu d’avance", text: "Congeler une base en portions", illustration: "time" },
                { title: "Budget serré", text: "Œufs, lentilles et légumes surgelés", illustration: "food" },
                { title: "Demander du relais", text: "Liste courte ou repas apporté", illustration: "people" },
              ]),
              fields("Mon repas de secours", "", { id: "secours", label: "À garder sous la main" }),
            ],
          },
          {
            id: "5.3", title: "Ma vie sociale et mon alimentation : profiter sans subir", shortTitle: "Profiter des repas partagés", minutes: 12, format: "plan",
            steps: [
              cards("Profiter des repas partagés", "Touche un repère.", [
                { title: "Avant", text: "Prévoir de l’eau et garder son rythme", illustration: "water" },
                { title: "Pendant", text: "Profiter de la compagnie et choisir sa boisson", illustration: "people", source: alcool },
                { title: "Après", text: "Retrouver ses habitudes, selon sa faim", illustration: "heart" },
                { title: "Chez moi", text: "Un apéro à composer ensemble", illustration: "food" },
              ]),
              duel("À un apéro", "Tu arrives affamée.", [
                { label: "Choisir un plat familier", feedback: "Un repère peut rassurer.", icon: "food", tag: "Confort" },
                { label: "M’installer avec de l’eau", feedback: "Installe-toi pour manger.", icon: "water", tag: "Sérénité" },
              ]),
              fields("Mon prochain repas partagé", "", { id: "avant", label: "Avant, je…" }, { id: "pendant", label: "Pendant, je…" }, { id: "apres", label: "Après, je…" }),
            ],
          },
          {
            id: "5.4", title: "Mon engagement de la semaine", minutes: 5, format: "plan",
            steps: [
              { type: "recap", title: "Mon intention", text: "Reprends une idée." },
              fields("Mon micro-contrat", "", { id: "engagement", label: "Mon engagement" }, { id: "moment", label: "Quand ou avec qui ?" }),
              read("Un engagement flexible", "Allège l’effort si besoin.", ["Alléger", "Déplacer", "Demander"]),
            ],
          },
        ],
      },
      {
        number: 6, title: "Gérer les moments difficiles", mascot: "cozy",
        signal: "Des règles alimentaires trop rigides peuvent ajouter du stress. La souplesse laisse de la place à tes besoins et à ton plaisir.",
        reward: { id: "bloc-3", title: "Coffre du bloc 3", amount: 35, after: "6.3" },
        modules: [
          {
            id: "6.1", title: "Alimentation et douleur : que faire en phase de crise ?", shortTitle: "Ma carte SOS", minutes: 5, format: "cards",
            steps: [
              cards("Mon repère SOS", "En France, appelle le 15 ou le 112 en cas de douleur abdominale brutale et intense.", [
                { title: "Saignement et malaise", text: "Saignement abondant avec malaise : 15 ou 112.", illustration: "alert", source: saignements },
                { title: "Grossesse possible", text: "Douleur pelvienne ou saignement : avis médical urgent.", illustration: "alert", source: grossesse },
                { title: "Douleur qui change", text: "Douleur différente ou aggravée : avis médical.", illustration: "pulse", source: urgence },
              ]),
              { type: "body", title: "Qu’est-ce qui gêne ?", text: "Pour une crise familière, note l’intensité." },
              read("Pour une crise familière", "Suis le plan convenu avec ton équipe de soins.", ["Repos", "Eau à portée", "Demander du relais"]),
              fields("Mon relais", "", { id: "relais", label: "Mon point d’appui" }),
            ],
          },
          {
            id: "6.2", title: "Stress, cortisol et inflammation : la boucle à connaître", shortTitle: "Stress et respiration", minutes: 12, format: "cards",
            steps: [
              cards("Douleur, stress et sommeil", "Explore leurs liens.", [
                { title: "Douleur", text: "Anticiper une crise peut créer du stress.", illustration: "pulse" },
                { title: "Cortisol", text: "Il participe à la réponse au stress.", illustration: "flash" },
                { title: "Récupération", text: "Sommeil, soutien et souplesse", illustration: "moon" },
              ]),
              { type: "breath", title: "Une pause respiration", text: "Respire sans forcer, à ton rythme." },
              fields("Après la pause", "", { id: "respiration", label: "Mon ressenti" }),
            ],
          },
          {
            id: "6.3", title: "Bilan à mi-parcours", minutes: 15, format: "journal",
            steps: [
              { type: "recap", title: "Mon chemin parcouru", text: "Relis ton engagement." },
              fields("Mes repères aujourd’hui", "", { id: "confiance", label: "Confiance", kind: "range", minLabel: "Faible", maxLabel: "Forte" }, { id: "progres", label: "Un changement qui compte" }),
              fields("Un ajustement pour demain", "", { id: "ajustement", label: "Mon ajustement" }),
            ],
          },
        ],
      },
    ],
  },
  {
    number: 4, title: "Consolider et projeter", intention: "Je m’approprie ce que j’ai appris et je construis mon autonomie.",
    color: "#D99B43", light: "#FCF4E4", dark: "#6F4618",
    weeks: [
      {
        number: 7, title: "Mon alimentation, ma façon", mascot: "idea",
        signal: "Le repère des 80/20 : une majorité de repas qui te soutiennent, et toute la place pour le plaisir, sans culpabilité.",
        modules: [
          {
            id: "7.1", title: "Construire mon assiette type : ma synthèse personnalisée", shortTitle: "Mon assiette favorite", minutes: 20, format: "plan",
            steps: [
              { type: "recap", title: "Mes repères repas", text: "Relis ton cahier." },
              { type: "plate", title: "Mon assiette favorite", text: "Touche une famille d’ingrédients." },
              fields("Ma variante facile", "", { id: "variante", label: "Ma variante" }),
            ],
          },
          {
            id: "7.2", title: "« Manger avec plaisir » reste possible avec l’endo", shortTitle: "Garder le plaisir de manger", minutes: 15, format: "journal",
            steps: [
              { type: "balance", title: "Le repère 80/20", text: "Ajuste ce repère librement." },
              fields("Retrouver du plaisir", "", { id: "retrouver", label: "Un repas à réintégrer" }, { id: "garder", label: "Un plaisir à garder" }),
              fields("Ce qui a changé", "", { id: "rapport", label: "Mon rapport à l’alimentation" }),
            ],
          },
          {
            id: "7.3", title: "Naviguer l’information en santé : décoder ce qu’on lit", shortTitle: "Décoder les infos santé", minutes: 15, format: "quiz",
            steps: [
              read("Vérifier une info santé", "Repère l’auteur, ses preuves et ses intérêts.", ["Auteur", "Preuves", "Intérêt"], oms),
              myth("Une promesse de guérison", "Une vidéo virale prouve qu’une cure guérit l’endométriose.", false, "Vérifie preuves et intérêts.", "search", oms),
              myth("Un récit de patiente", "Un témoignage peut ouvrir une question.", true, "Une piste à discuter.", "people"),
            ],
          },
          {
            id: "7.4", title: "Communauté et pair-à-pair", shortTitle: "Écouter d’autres parcours", minutes: 15, format: "cards",
            steps: [
              read("D’autres parcours", "Des récits pour trouver les mots.", ["Écouter", "Partager", "Demander"]),
              cards("Deux voix à écouter", "Touche un témoignage.", [
                { title: "En parler à un proche", text: "Valentine et le soutien de sa mère", illustration: "people", source: { name: "Lire sur EndoFrance", url: "https://www.endofrance.org/la-maladie-endometriose/endo-jeunes/superieur/" } },
                { title: "Vivre avec la fatigue", text: "Répartir son énergie au quotidien", illustration: "moon", source: { name: "Lire sur ENDOmind, page 4", url: "https://www.endomind.org/_files/ugd/ebf679_8b5b4b748a72456fbdaa7f3573d6d029.pdf#page=4" } },
              ]),
              fields("Mon point d’appui", "", { id: "soutien", label: "Personne ou association" }),
            ],
          },
        ],
      },
      {
        number: 8, title: "Vers l’autonomie", mascot: "celebrate",
        signal: "Tu as maintenant des clés pour piloter ton bien-être en confiance.",
        reward: { id: "trophee", title: "Trophée final", amount: 50, after: "8.3", trophy: true },
        modules: [
          {
            id: "8.1", title: "Identifier les signaux qui nécessitent une consultation", shortTitle: "Quand demander de l’aide ?", minutes: 10, format: "quiz",
            steps: [
              cards("Quand demander de l’aide ?", "En France, le 15 ou le 112 en cas d’urgence.", [
                { title: "Douleur brutale et intense", text: "Douleur abdominale soudaine et intense : 15 ou 112.", illustration: "alert", source: urgence },
                { title: "Saignement et malaise", text: "Saignement abondant avec malaise : 15 ou 112.", illustration: "alert", source: saignements },
                { title: "Grossesse possible", text: "Douleur pelvienne ou saignement : avis médical urgent.", illustration: "pulse", source: grossesse },
                { title: "Rendez-vous de suivi", text: "Gêne persistante ou symptômes qui évoluent", illustration: "time" },
              ]),
              quiz("Douleur soudaine et intense", "Une douleur abdominale brutale et intense apparaît.", [
                ["Appeler le 15 ou 112", "C’est une urgence.", true, "alert"],
                ["Attendre le prochain rendez-vous", "Appelle le 15 ou le 112.", false, "time"],
              ]),
              quiz("Saignement avec malaise", "Saignement abondant et forte faiblesse.", [
                ["Attendre que ça passe", "Appelle le 15 ou le 112.", false, "time"],
                ["Appeler le 15 ou 112", "C’est une urgence.", true, "alert"],
              ]),
              quiz("Gêne qui augmente", "Les douleurs gênent davantage tes activités.", [
                ["Attendre la fin du programme", "Consulte dès maintenant.", false, "time"],
                ["Prendre un rendez-vous", "Décris l’évolution au rendez-vous.", true, "journal"],
              ]),
            ],
          },
          {
            id: "8.2", title: "Mon bilan de programme : ce que j’ai appris, ce que je garde", shortTitle: "Mon bilan de programme", minutes: 20, format: "journal",
            steps: [
              { type: "recap", title: "Mon bilan", text: "Relis tes notes à mi-parcours." },
              fields("Ce qui a changé", "", { id: "appris", label: "Ce que j’ai appris" }, { id: "plaisir", label: "La place du plaisir" }),
              fields("Ce que je garde", "", { id: "garder", label: "Une habitude à garder" }, { id: "soutien", label: "Le soutien voulu" }),
            ],
          },
          {
            id: "8.3", title: "La suite : construire son parcours autonome", shortTitle: "Ma carte de route", minutes: 10, format: "plan",
            steps: [
              read("Ma prochaine étape", "Prépare un pas réaliste.", ["Action", "Plan allégé", "Soutien"]),
              fields("Mon prochain pas", "", { id: "action", label: "Mon action" }, { id: "jours-difficiles", label: "Les jours difficiles" }, { id: "appui", label: "Mon point d’appui" }),
              { type: "recap", title: "Ma carte de route", text: "" },
            ],
          },
        ],
      },
    ],
  },
];

export const programWeeks = programBlocks.flatMap((block) => block.weeks);
export const programModules = programWeeks.flatMap((week) => week.modules);
