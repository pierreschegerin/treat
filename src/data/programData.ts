import type { MascotIllustration } from "@/lib/mascot-moods";

export type ModuleId = `${number}.${number}`;
export type LessonField = {
  id: string;
  label: string;
} & ({ kind?: "text" } | { kind: "range"; minLabel: string; maxLabel: string } | { kind: "select"; options: string[] });

type Resource = { name: string; url: string };
export type ContentCard = {
  title: string;
  text: string;
  source?: Resource;
  illustration?: "macros" | "micros" | "microbiote";
};

export type LessonStep =
  | { type: "read"; title: string; text: string; points?: string[]; source?: Resource }
  | { type: "choice"; title: string; text?: string; options: { label: string; feedback: string; correct?: boolean }[] }
  | { type: "cards"; title: string; text: string; cards: ContentCard[] }
  | { type: "comparison"; title: string; text: string; cards: [ContentCard, ContentCard]; source: Resource }
  | { type: "fields"; title: string; text: string; fields: LessonField[] }
  | { type: "body" | "cycle" | "breath" | "plate" | "recap"; title: string; text: string };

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

function read(title: string, text: string, points?: string[], source?: Resource): LessonStep {
  return { type: "read", title, text, points, source };
}

function question(title: string, answers: [string, string, boolean][], text?: string): LessonStep {
  return { type: "choice", title, text, options: answers.map(([label, feedback, correct]) => ({ label, feedback, correct })) };
}

function choice(title: string, answers: [string, string][], text?: string): LessonStep {
  return { type: "choice", title, text, options: answers.map(([label, feedback]) => ({ label, feedback })) };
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
    color: "#F48C8C", light: "#FCE8E8", dark: "#963D49",
    weeks: [
      {
        number: 1, title: "Mon corps, mes symptômes", mascot: "idea",
        signal: "Ce que tu ressens est réel. On commence par t’écouter, pas par te corriger.",
        reward: { id: "semaine-1", title: "Coffre de la semaine\u00a01", amount: 25, after: "1.3" },
        modules: [
          {
            id: "1.1", title: "Cartographie de mes symptômes", shortTitle: "Ma carte des symptômes", minutes: 15, format: "body",
            steps: [
              read("Ton corps, tes repères", "Localiser la douleur et décrire ce que tu ressens peut t’aider à relire tes journées ou à préparer un rendez-vous.", ["Note la zone, le moment et la gêne ressentie.", "Tu peux laisser la carte vide si tu n’as rien à signaler aujourd’hui."]),
              { type: "body", title: "Où est-ce que tu ressens de la douleur ?", text: "Touche une ou plusieurs zones, puis règle l’intensité pour chacune." },
              fields("Le contexte compte", "Ajoute un repère si tu en as envie.", { id: "contexte", label: "Quand la douleur apparaît-elle ? Qu’est-ce qu’elle change dans ta journée ?" }),
            ],
          },
          {
            id: "1.2", title: "Comprendre l’endométriose : inflammation chronique vs aiguë", shortTitle: "Comprendre l’endométriose", minutes: 12, format: "quiz",
            steps: [
              {
                type: "comparison", title: "Deux façons dont l’inflammation évolue",
                text: "Dans l’endométriose, du tissu semblable à la muqueuse utérine se développe ailleurs dans le corps et peut provoquer une réaction inflammatoire.",
                cards: [
                  { title: "Aiguë", text: "Réaction rapide et généralement brève, par exemple après une coupure." },
                  { title: "Chronique", text: "Inflammation qui persiste. Le ressenti peut varier d’un jour à l’autre." },
                ], source: oms,
              },
              question("Quel exemple évoque une inflammation aiguë ?", [
                ["Une rougeur qui apparaît autour d’une coupure récente", "Oui. Une réaction locale peut démarrer rapidement après une blessure.", true],
                ["Une réaction inflammatoire qui persiste plusieurs mois", "Ce deuxième cas évoque une inflammation chronique, parce qu’elle se prolonge.", false],
              ]),
              question("Une douleur peut-elle fluctuer dans une maladie chronique ?", [
                ["Elle garde toujours la même intensité", "Elle peut varier, même quand la maladie dure.", false],
                ["Oui, son intensité peut varier", "Exactement. Une journée plus douce fait partie des variations possibles.", true],
              ]),
              question("Quel repère partager en consultation ?", [
                ["Les moments, les zones et les effets sur mon quotidien", "Ces détails aident à décrire ta situation.", true],
                ["Uniquement un chiffre sur dix", "Le chiffre peut aider. Les effets sur ta vie et le contexte complètent le tableau.", false],
              ]),
            ],
          },
          {
            id: "1.3", title: "Mon journal de bord : premier pas", shortTitle: "Mon premier journal de bord", minutes: 10, format: "journal",
            steps: [
              read("Prendre de tes nouvelles", "Quelques repères suffisent pour commencer. Tu peux refaire ce point en trois minutes les jours où tu en as envie.", ["Douleur et énergie, telles que tu les ressens aujourd’hui.", "Un symptôme ou un mot sur ta journée, si tu en as envie."]),
              fields("Comment va ton corps aujourd’hui ?", "Ajuste les deux curseurs à ton ressenti du moment.", { id: "douleur", label: "Douleur", kind: "range", minLabel: "Aucune", maxLabel: "Très intense" }, { id: "energie", label: "Énergie", kind: "range", minLabel: "À plat", maxLabel: "Pleine d’élan" }),
              fields("Un mot pour ta journée", "Choisis un ressenti ou ajoute une observation. Chaque réponse est facultative.", { id: "ressenti", label: "Ressenti général", kind: "select", options: ["Apaisée", "Fatiguée", "Préoccupée", "De bonne humeur", "Mitigée"] }, { id: "symptome", label: "Un symptôme ou un événement à retenir" }),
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
              question("Que trouve-t-on parmi les macronutriments ?", [
                ["Glucides, lipides et protéines", "Oui. Ils apportent de l’énergie et participent au fonctionnement du corps.", true],
                ["Fer, calcium et vitamine C", "Le corps a aussi besoin de ces nutriments en petites quantités. Ce sont des micronutriments.", false],
              ]),
              cards("Trois repères à ouvrir", "Explore les fiches pour distinguer ces trois notions.", [
                { title: "Macronutriments", illustration: "macros", text: "Les féculents apportent surtout des glucides, l’huile surtout des lipides et les œufs des protéines et des lipides." },
                { title: "Micronutriments", illustration: "micros", text: "Les vitamines et minéraux remplissent des rôles variés. Le fer participe au transport de l’oxygène et le calcium à la solidité des os." },
                { title: "Microbiote intestinal", illustration: "microbiote", text: "C’est l’ensemble des micro-organismes de l’intestin. Certains utilisent les fibres comme substrat. On peut varier les sources de fibres selon sa tolérance." },
              ]),
              fields("Un repère dans mon assiette", "Pense à un repas familier et repère une source de protéines, de glucides, de lipides ou de fibres.", { id: "repere", label: "Mon repas et le repère que j’y retrouve" }),
            ],
          },
          {
            id: "2.2", title: "Idées reçues : gluten, lactose, sucre, café, thé", shortTitle: "Mythe ou réalité ?", minutes: 15, format: "game",
            steps: [
              question("Avec l’endométriose, tout le monde doit arrêter le gluten et le lactose.", [
                ["Mythe", "Oui. Les recommandations ne préconisent pas d’éviction systématique. Une maladie cœliaque, une allergie ou une intolérance demande des conseils adaptés.", true],
                ["Réalité", "Le diagnostic d’endométriose à lui seul ne justifie pas cette éviction. Un inconfort récurrent se discute avec un professionnel.", false],
              ], "Mythe ou réalité ?"),
              question("Un dessert ou une tasse de café ou de thé suffit à ruiner l’équilibre d’une semaine.", [
                ["Mythe", "Oui. Les habitudes se regardent dans leur ensemble. Pour le café et le thé, l’heure, la quantité et ta tolérance à la caféine peuvent t’aider à choisir.", true],
                ["Réalité", "Un moment isolé ne résume pas tes habitudes. Tu peux remarquer ce qui influence ta digestion ou ton sommeil sans tout supprimer.", false],
              ], "Mythe ou réalité ?"),
              read("Le plaisir a sa place", "Le plaisir n’est pas l’ennemi de ta santé. Tu peux apprécier un repas et observer ensuite comment tu te sens. Les données disponibles ne permettent pas de recommander un régime spécifique pour traiter l’endométriose.", undefined, eshre),
              fields("Une idée que j’ai envie de questionner", "Tu peux garder une question à poser, ou une règle que tu souhaites assouplir.", { id: "reflexion", label: "Mon observation" }),
            ],
          },
          {
            id: "2.3", title: "Mon cahier alimentaire : observer sans juger", shortTitle: "Mon cahier alimentaire", minutes: 5, format: "journal",
            steps: [
              read("Un repas, un instantané", "Choisis un repas récent. Décris ce dont tu te souviens, sans note, calories ni objectif de restriction. Tu peux revenir à cet exercice en cinq minutes."),
              fields("Qu’y avait-il autour de ce repas ?", "L’heure, le lieu et la compagnie donnent parfois autant de contexte que le repas lui-même.", { id: "repas", label: "Ce que j’ai mangé et dans quel contexte" }),
              fields("Comment je me sentais", "Un mot suffit : faim, confort, plaisir, fatigue ou une sensation digestive.", { id: "avant", label: "Avant le repas" }, { id: "apres", label: "Après le repas" }),
            ],
          },
        ],
      },
    ],
  },
  {
    number: 2, title: "Comprendre et relier", intention: "Je fais le lien entre ce que je vis et ce sur quoi je peux agir.",
    color: "#7BB395", light: "#E5F3EC", dark: "#315F4A",
    weeks: [
      {
        number: 3, title: "Inflammation et alimentation : construire le lien", mascot: "happy",
        signal: "Comprendre la logique vaut mieux que mémoriser une liste, parce que la vie ne ressemble pas à une liste.",
        reward: { id: "mi-parcours", title: "Coffre mi-parcours", amount: 30, after: "3.2" },
        modules: [
          {
            id: "3.1", title: "Aliments pro et anti-inflammatoires : la logique", shortTitle: "Alimentation et inflammation", minutes: 15, format: "game",
            steps: [
              read("Regarder les habitudes dans leur ensemble", "Parler d’alimentation et d’inflammation revient à regarder des habitudes et des études, pas à attribuer une note à chaque aliment. Les besoins et la tolérance varient.", undefined, eshre),
              question("Classe la carte « lentilles, légumes et huile de colza ».", [
                ["Des sources de fibres et de graisses insaturées", "Oui. Ces aliments peuvent contribuer à une alimentation variée. Adapte les quantités à ta tolérance.", true],
                ["Une combinaison à éviter dans l’endométriose", "L’endométriose à elle seule ne justifie pas d’éviter ces aliments.", false],
              ]),
              question("Classe la carte « charcuterie consommée très régulièrement ».", [
                ["Un interdit pour chaque repas à venir", "Tu peux ajuster une habitude progressivement, en gardant la place pour tes préférences.", false],
                ["Une fréquence que je peux varier", "Oui. C’est la fréquence qui donne du contexte. Tu peux varier les sources de protéines selon tes goûts.", true],
              ]),
              question("Classe la carte « ballonnement après un repas pris vite ».", [
                ["Une observation à mettre en contexte", "Oui. Le rythme du repas, d’autres facteurs et la répétition de la gêne donnent des informations.", true],
                ["Une preuve qu’un aliment provoque l’inflammation", "Un épisode isolé ne permet pas d’en déduire la cause.", false],
              ]),
            ],
          },
          {
            id: "3.2", title: "Construire une assiette équilibrée : This or That", shortTitle: "This or That", minutes: 10, format: "game",
            steps: [
              read("Deux choix, plusieurs raisons", "À chaque situation, choisis ce qui te convient. Le plaisir, le temps et la faim font aussi partie du repas."),
              choice("Tu rends visite à ta mère. Qu’est-ce qui te ferait envie ?", [
                ["Une part de sa tarte maison", "Le souvenir, le plaisir et le temps partagé entrent dans ton choix. Une part peut très bien s’inscrire dans ton alimentation."],
                ["Une salade composée du commerce", "Elle peut être pratique et te faire envie. Selon ta faim, tu peux la compléter avec du pain, des pois chiches ou un autre aliment à disposition."],
              ]),
              choice("Tu rentres épuisée. Qu’est-ce qui est faisable ?", [
                ["Une soupe et une tartine au fromage", "Un repas qui demande peu d’énergie peut te convenir ce soir. Ajuste la portion à ta faim."],
                ["Des légumes surgelés, du riz et un œuf", "Les surgelés et les restes simplifient la préparation. Tu peux aussi choisir une version plus rapide les jours difficiles."],
              ]),
            ],
          },
          {
            id: "3.3", title: "Analyser mon cahier alimentaire : qu’est-ce que je vois ?", shortTitle: "Relire mon cahier", minutes: 15, format: "journal",
            steps: [
              { type: "recap", title: "Relis une observation", text: "Retrouve tes notes du cahier alimentaire. Tu peux aussi partir d’un autre repas dont tu te souviens." },
              fields("Repérer ce qui se répète", "Regarde le contexte, le ressenti et le plaisir. Une coïncidence devient une question à explorer.", { id: "tendance", label: "Une situation ou une sensation qui revient" }, { id: "contexte", label: "Un autre facteur possible (fatigue, cycle, stress, horaire…)" }),
              fields("Une piste à explorer", "Imagine une observation simple à refaire à l’occasion.", { id: "piste", label: "Ce que j’aimerais observer la prochaine fois" }),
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
              read("Le cycle est un repère", "On peut le parcourir en quatre moments. Les règles marquent le début de la phase folliculaire. Le timing et les ressentis varient, et une contraception hormonale peut modifier ces repères.", undefined, cycle),
              cards("Quatre moments à explorer", "Ouvre les cartes dans l’ordre qui t’intéresse.", [
                { title: "1 · Menstruations", text: "Le premier jour des règles marque le début du cycle. Observe éventuellement le flux, la douleur et la fatigue." },
                { title: "2 · Phase folliculaire", text: "Un follicule se développe dans l’ovaire. La durée de cette période varie d’un cycle à l’autre." },
                { title: "3 · Ovulation", text: "L’ovaire libère un ovule lorsqu’il y a ovulation. Le jour 14 est un exemple de calendrier, le moment réel varie." },
                { title: "4 · Phase lutéale", text: "Elle suit l’ovulation. Certaines personnes remarquent des variations de l’appétit, du sommeil ou des seins avant les règles." },
              ]),
              fields("Mes propres repères", "Tu peux noter un signe familier ou choisir de ne rien suivre pour le moment.", { id: "signe", label: "Un changement que j’ai parfois remarqué" }),
            ],
          },
          {
            id: "4.2", title: "Adapter son alimentation selon les phases", shortTitle: "Adapter selon mes besoins", minutes: 15, format: "cycle",
            steps: [
              read("Commence par ton besoin du jour", "Ces pistes sont des idées de confort. L’appétit, l’énergie et les symptômes sont des repères personnels, même sans cycle identifiable."),
              cards("Moment, besoin, idée", "Explore une adaptation possible pour chaque moment.", [
                { title: "Règles · peu d’énergie", text: "Garde un repas simple à portée de main, par exemple soupe, tartine et œuf. En cas de règles abondantes ou de fatigue persistante, parle-en à ton médecin." },
                { title: "Phase folliculaire · envie de cuisiner", text: "Si tu as de l’élan, prépare une base qui te servira un autre jour, comme du riz ou des légumes rôtis." },
                { title: "Ovulation · besoin de confort", text: "Si tu es gênée, choisis des plats familiers que tu tolères et de l’eau à portée de main." },
                { title: "Phase lutéale · faim plus présente", text: "Une collation qui te plaît ou des portions plus généreuses peuvent répondre à la faim." },
              ]),
              question("Si j’ai davantage faim, quel ajustement puis-je essayer ?", [
                ["Attendre la phase suivante pour adapter mes repas", "Tu peux répondre à ta faim aujourd’hui, quel que soit le jour du cycle.", false],
                ["Ajouter une collation ou adapter ma portion", "Oui. Ta faim est un repère concret.", true],
              ]),
            ],
          },
          {
            id: "4.3", title: "Journal de bord : ajouter la dimension cyclique", shortTitle: "Mon journal cyclique", minutes: 10, format: "journal",
            steps: [
              read("Relier avec prudence", "Comparer quelques jours peut faire émerger des questions. Le jour indiqué par le suivi reste un repère de l’app, en particulier si ton cycle est irrégulier ou modifié par un traitement."),
              { type: "cycle", title: "Mes quatre dernières semaines", text: "Les points datés ci-dessous viennent du suivi partagé avec ton profil." },
              fields("Un repère à ajouter à mon journal", "Reprends le jour affiché, indique tes règles ou décris ce que tu remarques aujourd’hui.", { id: "phase", label: "Jour, phase ou repère du cycle" }, { id: "observation", label: "Ce que j’observe (douleur, énergie ou autre)" }),
            ],
          },
        ],
      },
    ],
  },
  {
    number: 3, title: "Agir et ajuster", intention: "Je passe à l’action progressivement, à partir de ce qui est faisable dans ma vie.",
    color: "#F2A65A", light: "#FDF0E1", dark: "#884821",
    weeks: [
      {
        number: 5, title: "Construire mes habitudes dans ma vie réelle", mascot: "celebrate",
        signal: "Prendre soin de toi ne veut pas dire t’isoler de ta vie. Ça veut dire y participer différemment.",
        modules: [
          {
            id: "5.1", title: "Le changement d’habitude : pourquoi c’est difficile", shortTitle: "Une habitude à mon rythme", minutes: 15, format: "plan",
            steps: [
              read("Le contexte donne le départ", "Une action déjà liée à un moment de ta journée demande moins de décisions. Commence par une version assez petite pour être répétée."),
              fields("Si… alors…", "Exemple : si je rentre tard le mardi, alors je sors ma soupe du congélateur.", { id: "si", label: "Si cette situation se présente…" }, { id: "alors", label: "Alors je peux essayer cette petite action…" }),
              fields("Une version pour les jours difficiles", "Une alternative plus simple te laisse de la marge.", { id: "alternative", label: "Si l’action est trop coûteuse ce jour-là, je peux…" }),
            ],
          },
          {
            id: "5.2", title: "Cuisiner avec l’endométriose : crise, fatigue, budget", shortTitle: "Cuisiner quand l’énergie varie", minutes: 10, format: "cards",
            steps: [
              read("Prévoir selon ton énergie", "Il y a des jours pour cuisiner et des jours pour assembler. Les deux font partie de ton quotidien."),
              cards("Mes astuces selon le jour", "Ouvre les cartes qui correspondent à ta situation.", [
                { title: "Peu d’énergie", text: "Associe du pain, du houmous et un fruit, ou prépare une soupe avec des légumes surgelés. Garde des options qui te plaisent." },
                { title: "Un peu de temps devant moi", text: "Prépare une base en plus et congèle-la en portions. Des légumes rôtis peuvent devenir une soupe ou accompagner du riz." },
                { title: "Budget serré", text: "Choisis quelques produits polyvalents : œufs, lentilles en conserve, légumes de saison ou surgelés." },
                { title: "Besoin de relais", text: "Une liste de courses courte, un plat prêt ou une personne qui apporte un repas peuvent alléger la journée." },
              ]),
              fields("Mon repas de secours", "Choisis une option que tu peux rassembler même quand tu as peu de temps.", { id: "secours", label: "Ce que je peux garder à portée de main" }),
            ],
          },
          {
            id: "5.3", title: "Ma vie sociale et mon alimentation : profiter sans subir", shortTitle: "Profiter des repas partagés", minutes: 12, format: "plan",
            steps: [
              cards("Apéro, restaurant ou famille", "Choisis les repères qui te permettent de profiter du moment.", [
                { title: "Avant", text: "Garde ton rythme habituel de repas et prévois de l’eau. Au buffet, tu peux repérer un plat familier ou partager une option que tu aimes." },
                { title: "Pendant", text: "Profite des goûts et de la compagnie. Les risques de l’alcool augmentent avec la quantité consommée au fil du temps. Une boisson sans alcool peut aussi faire partie du plaisir.", source: { name: "Repères sur l’alcool · Santé publique France", url: "https://invs.santepubliquefrance.fr/alcool/comment-reduire-les-risques-de-la-consommation-dalcool" } },
                { title: "Après", text: "Reprends ton rythme habituel et écoute ta faim. Un repas partagé s’inscrit dans une vie entière." },
                { title: "Chez moi", text: "Essaie un apéro à composer : tartinades, pain, légumes, fruits, et une boisson que tu aimes. Chacun peut choisir." },
              ]),
              choice("Tu arrives affamée à un apéro. Que pourrais-tu faire ?", [
                ["Choisir un aliment familier et manger quand j’en ai envie", "Te donner une ancre peut rendre le moment plus confortable."],
                ["Proposer un verre d’eau et m’installer pour manger", "Te mettre à l’aise aide à profiter du repas et de la compagnie."],
              ]),
              fields("Mon prochain repas partagé en trois phrases", "Pense à un événement à venir. Tu peux garder une intention pour chaque moment.", { id: "avant", label: "Avant, je…" }, { id: "pendant", label: "Pendant, je…" }, { id: "apres", label: "Après, je…" }),
            ],
          },
          {
            id: "5.4", title: "Mon engagement de la semaine", minutes: 5, format: "plan",
            steps: [
              { type: "recap", title: "Reprends une idée qui te ressemble", text: "Tu peux partir de ton intention précédente ou en choisir une nouvelle." },
              fields("Mon micro-contrat", "Une action, un moment et une version allégée suffisent. Tu retrouveras cet engagement à ton prochain passage.", { id: "engagement", label: "Cette semaine, mon engagement envers moi-même" }, { id: "moment", label: "Quand ou avec quel appui ?" }),
              read("Un engagement peut évoluer", "Si la semaine change, réduis l’effort, déplace le moment ou demande de l’aide. Tu peux revenir modifier ton engagement."),
            ],
          },
        ],
      },
      {
        number: 6, title: "Gérer les moments difficiles", mascot: "cozy",
        signal: "Des règles alimentaires trop rigides peuvent ajouter du stress. La souplesse laisse de la place à tes besoins et à ton plaisir.",
        reward: { id: "bloc-3", title: "Coffre du bloc 3", amount: 35, after: "6.2" },
        modules: [
          {
            id: "6.1", title: "Alimentation et douleur : que faire en phase de crise ?", shortTitle: "Ma carte SOS", minutes: 5, format: "cards",
            steps: [
              read("S’il s’agit d’une urgence", "En France, appelle le 15 ou le 112 en cas de douleur abdominale brutale et intense ou de saignement abondant avec malaise.", ["Si une grossesse est possible avec douleur pelvienne ou saignement, demande un avis médical en urgence."], urgence),
              read("Pour une crise familière", "Garde ces trois gestes à portée de main.", ["Installe-toi là où tu peux te reposer. Suis le plan de crise établi avec ton équipe de soins.", "Garde de l’eau et, si tu as faim, un aliment facile que tu tolères habituellement.", "Demande un relais si tu peux. Une douleur différente ou qui s’aggrave mérite un avis médical."]),
              fields("Mon relais si j’en ai besoin", "Tu peux garder une idée à portée de main pour la prochaine fois.", { id: "relais", label: "Une personne, une ressource ou une option simple" }),
            ],
          },
          {
            id: "6.2", title: "Stress, cortisol et inflammation : la boucle à connaître", shortTitle: "Stress et respiration", minutes: 12, format: "cards",
            steps: [
              cards("Explorer la boucle", "Douleur, stress et sommeil peuvent s’influencer. Ouvre chaque étape du schéma.", [
                { title: "1 · Douleur et inquiétude", text: "Une douleur ou l’anticipation d’une crise peut activer une réponse de stress." },
                { title: "2 · Réponse du corps", text: "Le cortisol participe à la réponse au stress. La relation avec l’inflammation est complexe et le stress ne cause pas à lui seul l’endométriose." },
                { title: "3 · Récupération", text: "Le sommeil et le soutien peuvent aider à récupérer. Des règles alimentaires trop rigides peuvent ajouter une pression au quotidien." },
              ]),
              { type: "breath", title: "Une pause de respiration", text: "Si tu en as envie, laisse l’air entrer et sortir sans forcer. Tu peux arrêter à tout moment." },
              fields("Ce que je remarque", "Prends un instant pour observer. Tu peux aussi passer cette étape.", { id: "respiration", label: "Mon ressenti après la pause" }),
            ],
          },
          {
            id: "6.3", title: "Bilan à mi-parcours", minutes: 15, format: "journal",
            steps: [
              { type: "recap", title: "Le chemin déjà parcouru", text: "Regarde les modules parcourus et ce que tu as gardé dans ton carnet." },
              fields("Mes repères aujourd’hui", "Donne une valeur à ton sentiment du moment. Ce repère reste personnel.", { id: "confiance", label: "Confiance pour adapter mon quotidien", kind: "range", minLabel: "Faible", maxLabel: "Forte" }, { id: "progres", label: "Un changement qui compte pour moi" }),
              fields("Un ajustement pour la suite", "Choisis une chose que tu souhaites conserver ou alléger.", { id: "ajustement", label: "Ce qui me rendrait la suite plus faisable" }),
            ],
          },
        ],
      },
    ],
  },
  {
    number: 4, title: "Consolider et projeter", intention: "Je m’approprie ce que j’ai appris et je construis mon autonomie.",
    color: "#A98EDA", light: "#F1ECFA", dark: "#604783",
    weeks: [
      {
        number: 7, title: "Mon alimentation, ma façon", mascot: "idea",
        signal: "Le repère des 80/20 : une majorité de repas qui te soutiennent, et toute la place pour le plaisir, sans culpabilité.",
        modules: [
          {
            id: "7.1", title: "Construire mon assiette type : ma synthèse personnalisée", shortTitle: "Mon assiette favorite", minutes: 20, format: "plan",
            steps: [
              { type: "recap", title: "Partir de ce qui me convient", text: "Relis ton cahier et retrouve une idée de repas ou un contexte qui te fait du bien." },
              { type: "plate", title: "Compose ton assiette favorite", text: "Choisis ce qui te plaît dans chaque famille. L’assiette se compose au fil de tes choix." },
              fields("Rendre cette assiette facile à refaire", "Pense à un ingrédient de secours ou à une variante que tu aimes.", { id: "variante", label: "Ma variante ou mon ingrédient de secours" }),
            ],
          },
          {
            id: "7.2", title: "« Manger avec plaisir » reste possible avec l’endo", shortTitle: "Garder le plaisir de manger", minutes: 15, format: "journal",
            steps: [
              read("Le 80/20 comme image", "Ce repère exprime une idée de souplesse. Tu peux le laisser de côté s’il te pousse à compter tes repas. Tu as le droit de choisir le plaisir à chaque repas."),
              fields("Retrouver de la liberté", "Écris ce qui te parle aujourd’hui.", { id: "retrouver", label: "Quel repas que je craignais de perdre puis-je réintégrer à ma façon ?" }, { id: "garder", label: "Quel plaisir alimentaire ai-je envie de garder ?" }),
              fields("Regarder l’évolution", "Reviens sur ta relation à l’alimentation depuis la première semaine.", { id: "rapport", label: "Comment je décrirais mon rapport à l’alimentation aujourd’hui ?" }),
            ],
          },
          {
            id: "7.3", title: "Naviguer l’information en santé : décoder ce qu’on lit", shortTitle: "Décoder les infos santé", minutes: 15, format: "quiz",
            steps: [
              read("Trois repères avant de partager", "Cherche qui parle, quelles données appuient le propos et ce que la personne gagne à te convaincre.", ["Une expérience personnelle décrit un cas.", "La date et la population étudiée aident à lire une recommandation."], oms),
              question("Un compte vend une cure qui promet de guérir l’endométriose. Que vérifier ?", [
                ["La source de la promesse et l’intérêt commercial", "Oui. Une promesse de guérison demande des preuves solides. L’OMS indique qu’il n’existe actuellement aucun traitement curatif connu.", true],
                ["Le nombre de vues de la vidéo", "Les vues mesurent l’audience. La source et le niveau de preuve aident à juger la promesse.", false],
              ]),
              question("Une patiente raconte qu’un changement l’a aidée. Que puis-je en faire ?", [
                ["Suivre ses conseils comme une règle pour toutes", "Son vécu est précieux et peut différer de celui d’autres personnes.", false],
                ["Garder une piste à discuter si elle m’intéresse", "Oui. Le récit peut ouvrir une question utile.", true],
              ]),
            ],
          },
          {
            id: "7.4", title: "Communauté et pair-à-pair", shortTitle: "Écouter d’autres parcours", minutes: 15, format: "cards",
            steps: [
              read("Écouter un autre parcours", "Les récits de patientes peuvent donner des mots pour parler du quotidien ou demander du soutien."),
              cards("Deux témoignages à découvrir", "Ouvre le récit qui te parle. Les liens mènent aux publications des associations.", [
                { title: "Valentine · En parler à un proche", text: "Valentine raconte comment sa mère l’a aidée à comprendre sa maladie et ses symptômes.", source: { name: "Lire sur EndoFrance", url: "https://www.endofrance.org/la-maladie-endometriose/endo-jeunes/superieur/" } },
                { title: "Une patiente d’ENDOmind · Faire avec la fatigue", text: "Une patiente décrit comment elle répartit son énergie entre les soins, les tâches et la vie sociale.", source: { name: "Lire sur ENDOmind, page 4", url: "https://www.endomind.org/_files/ugd/ebf679_8b5b4b748a72456fbdaa7f3573d6d029.pdf#page=4" } },
              ]),
              fields("À qui puis-je en parler ?", "Note une personne, une association ou une question à aborder.", { id: "soutien", label: "Mon point d’appui" }),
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
              cards("Consulter au bon moment", "Ces repères précisent quand demander une aide médicale en France.", [
                { title: "Urgence · douleur brutale et intense", text: "Appelle le 15 ou le 112 si une douleur abdominale brutale et intense apparaît.", source: urgence },
                { title: "Urgence · saignement et malaise", text: "Appelle le 15 ou le 112 en cas de saignement abondant avec malaise ou faiblesse marquée.", source: saignements },
                { title: "Urgence · grossesse possible", text: "Une douleur pelvienne ou un saignement avec une grossesse possible demande un avis médical urgent.", source: grossesse },
                { title: "Rendez-vous de suivi", text: "Des douleurs qui s’aggravent, de nouveaux symptômes ou une gêne persistante méritent un rendez-vous médical." },
              ]),
              question("Une douleur abdominale arrive brutalement et elle est très intense. Que faire ?", [
                ["Appeler le 15 ou le 112", "Oui. Une douleur aussi soudaine et intense mérite une évaluation urgente.", true],
                ["Attendre la prochaine visite de suivi", "Appelle le 15 ou le 112 pour obtenir une évaluation urgente.", false],
              ]),
              question("Je saigne abondamment et je me sens très faible. Que faire ?", [
                ["Me reposer et attendre que ça passe", "Un saignement très abondant avec faiblesse demande une évaluation urgente. Appelle le 15 ou le 112.", false],
                ["Appeler le 15 ou le 112", "Oui. Un saignement abondant avec faiblesse ou malaise mérite une aide urgente.", true],
              ]),
              question("Les douleurs habituelles gênent de plus en plus mes activités. Que faire ?", [
                ["Attendre d’avoir terminé le programme", "Tu peux demander un rendez-vous dès maintenant. Une douleur nouvelle, brutale et intense demande une aide urgente.", false],
                ["Prendre un rendez-vous médical et décrire l’évolution", "Oui. Ton journal peut aider à décrire la gêne et les changements.", true],
              ]),
            ],
          },
          {
            id: "8.2", title: "Mon bilan de programme : ce que j’ai appris, ce que je garde", shortTitle: "Mon bilan de programme", minutes: 20, format: "journal",
            steps: [
              { type: "recap", title: "Relire le chemin parcouru", text: "Retrouve tes repères et ce que tu avais envie d’ajuster à mi-parcours." },
              fields("Ce qui a évolué", "Tu peux revenir sur tes symptômes, tes repas, la souplesse et le plaisir.", { id: "appris", label: "Ce que j’ai appris sur mon corps ou mes besoins" }, { id: "plaisir", label: "La place que je donne au plaisir aujourd’hui" }),
              fields("Ce que je garde", "Choisis un repère et un appui pour la suite.", { id: "garder", label: "Une habitude ou un outil que je veux garder" }, { id: "soutien", label: "Un soutien dont j’ai besoin" }),
            ],
          },
          {
            id: "8.3", title: "La suite : construire son parcours autonome", shortTitle: "Ma carte de route", minutes: 10, format: "plan",
            steps: [
              read("Une suite qui te ressemble", "Choisis un prochain pas, une version allégée et un point d’appui. Ta carte reprend aussi des repères déjà notés dans le programme."),
              fields("Mon prochain pas", "Écris uniquement ce qui te serait utile.", { id: "action", label: "Une action réaliste à essayer" }, { id: "jours-difficiles", label: "Ma version pour les jours difficiles" }, { id: "appui", label: "Mon point d’appui ou mon prochain rendez-vous" }),
              { type: "recap", title: "Ma carte de route", text: "Voici tes repères pour la suite. Tu pourras les retrouver ou les mettre à jour en rouvrant ce module." },
            ],
          },
        ],
      },
    ],
  },
];

export const programWeeks = programBlocks.flatMap((block) => block.weeks);
export const programModules = programWeeks.flatMap((week) => week.modules);
