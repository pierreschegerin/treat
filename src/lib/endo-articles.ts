export type EndoTopic = "actus" | "comprendre" | "droits";

export type EndoArticle = {
  id: string;
  topic: EndoTopic;
  badge: string;
  minutes: 2 | 3;
  title: string;
  summary: string;
  body: string[];
  sources: { label: string; href: string }[];
};

export const endoArticles: EndoArticle[] = [
  {
    id: "endotest",
    topic: "actus",
    badge: "Actu Santé",
    minutes: 2,
    title: "Dépistage précoce : où en est le test salivaire en France ?",
    summary: "L’Endotest est pris en charge dans certains établissements pour les cas où les symptômes sont très évocateurs et l’imagerie reste difficile à interpréter ou normale.",
    body: [
      "Le test recherche des marqueurs dans la salive. Il intervient après le bilan initial, sur orientation médicale, lorsque des symptômes invalidants évoquent fortement l’endométriose malgré une imagerie normale ou incertaine.",
      "En novembre 2026, la prise en charge relève du forfait innovation, qui finance le test dans des établissements désignés et permet d’évaluer son utilité. Le ministère estime le délai moyen du diagnostic à sept ans. Le test pourrait aider à raccourcir certaines de ces attentes. L’étude doit préciser le bénéfice dans le parcours de soins.",
    ],
    sources: [
      { label: "Assurance Maladie — le parcours diagnostique", href: "https://www.ameli.fr/assure/sante/themes/endometriose/symptomes-diagnostic-evolution" },
      { label: "Légifrance — l’arrêté sur l’Endotest", href: "https://www.legifrance.gouv.fr/loda/id/JORFTEXT000051151869" },
      { label: "Ministère de la Santé — le délai diagnostique", href: "https://sante.gouv.fr/actualites-presse/actualites-du-ministere/article/demeler-le-vrai-du-faux-sur-l-endometriose" },
    ],
  },
  {
    id: "douleur",
    topic: "comprendre",
    badge: "Idée reçue",
    minutes: 2,
    title: "Non, avoir mal au point de s’évanouir n’est pas « normal »",
    summary: "Une douleur qui t’empêche de vivre tes activités mérite d’être prise au sérieux. L’inflammation et la sensibilité des nerfs peuvent toutes deux l’amplifier.",
    body: [
      "L’inflammation autour des lésions peut stimuler les nerfs du bassin. Chez certaines personnes, à force de signaux douloureux répétés, le système nerveux devient plus sensible. Cela peut contribuer à des douleurs entre les règles, même quand l’imagerie montre peu de lésions.",
      "Si la douleur revient et perturbe ton quotidien, parle-en à un professionnel de santé. Une douleur abdominale soudaine et intense accompagnée d’un malaise justifie d’appeler le 15 ou le 112.",
    ],
    sources: [
      { label: "Inserm — comprendre la douleur", href: "https://www.inserm.fr/dossier/endometriose/" },
      { label: "Étude sur la sensibilisation à la douleur", href: "https://pubmed.ncbi.nlm.nih.gov/36848090/" },
      { label: "Assurance Maladie — quand consulter pour un mal de ventre", href: "https://www.ameli.fr/assure/sante/themes/mal-ventre/que-faire-cas-faut-consulter" },
    ],
  },
  {
    id: "ald-31",
    topic: "droits",
    badge: "Démarches",
    minutes: 3,
    title: "L’ALD 31 (Affection longue durée) : comment ça marche ?",
    summary: "Une endométriose sévère ou invalidante peut ouvrir droit à une ALD hors liste. Ton médecin traitant peut déposer une demande auprès de l’Assurance Maladie.",
    body: [
      "L’Assurance Maladie examine notamment la durée prévisible des soins, supérieure à six mois, et le coût du traitement. Ton médecin traitant prépare un protocole de soins qui décrit les besoins liés à la maladie.",
      "En cas d’accord, les soins remboursables prévus au protocole sont pris en charge à 100 % du tarif de la Sécurité sociale. Cela peut inclure des actes de kinésithérapie prescrits. Pour une séance d’ostéopathie ou un dépassement d’honoraires, vérifie ce que couvre ta complémentaire santé.",
    ],
    sources: [
      { label: "Ministère de la Santé — endométriose et ALD 31", href: "https://sante.gouv.fr/fichiers/bo/2023/2023.18.sante.pdf" },
      { label: "Assurance Maladie — soins couverts en ALD", href: "https://www.ameli.fr/assure/droits-demarches/maladie-accident-hospitalisation/affection-longue-duree-ald/prise-en-charge-ald-exonerante" },
      { label: "Assurance Maladie — règles de remboursement", href: "https://www.ameli.fr/assure/remboursements/rembourse/les-regles-de-remboursement-de-l-assurance-maladie" },
    ],
  },
  {
    id: "microbiote",
    topic: "actus",
    badge: "Recherche",
    minutes: 3,
    title: "Microbiote et inflammation pelvienne : que disent les études ?",
    summary: "La recherche explore un lien entre les bactéries intestinales et l’endométriose. Les résultats divergent et le rôle du microbiote dans l’inflammation pelvienne reste à établir.",
    body: [
      "Certaines études retrouvent des différences entre les bactéries intestinales de personnes avec et sans endométriose. Une étude publiée en 2026, qui s’appuie sur des données génétiques, suggère quelques associations à confirmer.",
      "Une étude de 1 000 participantes publiée en 2024 n’a pas observé de différence significative de diversité du microbiote entre les groupes. Les méthodes et les populations étudiées varient. À ce stade, ces pistes restent du domaine de la recherche.",
    ],
    sources: [
      { label: "Étude de 2026 — associations fondées sur des données génétiques", href: "https://pubmed.ncbi.nlm.nih.gov/42384549/" },
      { label: "BMC Medicine — étude du microbiote de 1 000 participantes", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11256574/" },
    ],
  },
  {
    id: "fatigue",
    topic: "comprendre",
    badge: "Symptômes",
    minutes: 2,
    title: "Pourquoi la fatigue chronique n’est pas « dans ta tête »",
    summary: "La fatigue peut durer même en dehors des règles. L’inflammation, les douleurs répétées et un sommeil perturbé peuvent s’additionner.",
    body: [
      "La fatigue liée à l’endométriose peut rendre les tâches ordinaires plus coûteuses en énergie et gêner la concentration. Les études l’associent notamment à la douleur et à l’insomnie. Son intensité peut varier d’une journée à l’autre.",
      "Si elle pèse sur tes journées, tu peux noter son rythme et la qualité de ton sommeil avant une consultation. Ton médecin pourra aussi rechercher d’autres causes, comme une anémie en cas de règles abondantes.",
    ],
    sources: [
      { label: "Assurance Maladie — fatigue et symptômes", href: "https://www.ameli.fr/assure/sante/themes/endometriose/symptomes-diagnostic-evolution" },
      { label: "Human Reproduction — étude sur la fatigue", href: "https://academic.oup.com/humrep/article/33/8/1459/5040620" },
    ],
  },
  {
    id: "amenagements",
    topic: "droits",
    badge: "Vie pro",
    minutes: 2,
    title: "Aménager ses études ou son travail (RQTH et télétravail)",
    summary: "Horaires adaptés, pauses, télétravail quand le poste le permet ou aménagements d’examen peuvent t’aider à traverser les jours de crise.",
    body: [
      "Au travail, le médecin du travail peut évaluer tes besoins et proposer des adaptations. La reconnaissance de la qualité de travailleur handicapé (RQTH), à demander auprès de la MDPH, peut faciliter certains aménagements. Le télétravail se discute selon le poste et les règles de l’employeur.",
      "Dans le supérieur, la mission handicap de ton établissement peut t’aider à demander des ajustements pour les cours ou les examens. Décris les situations difficiles et les adaptations qui te permettraient de suivre ton rythme.",
    ],
    sources: [
      { label: "Service Public — faire une demande de RQTH", href: "https://www.service-public.gouv.fr/particuliers/vosdroits/F1650" },
      { label: "Service Public — aménagements au travail", href: "https://www.service-public.gouv.fr/particuliers/vosdroits/F15926" },
      { label: "Étudiant.gouv — aménagements dans le supérieur", href: "https://www.etudiant.gouv.fr/fr/droits-des-etudiants-en-situation-de-handicap-3343" },
    ],
  },
  {
    id: "parcours-has",
    topic: "actus",
    badge: "Parcours de soin",
    minutes: 2,
    title: "La prise en charge pluridisciplinaire recommandée par la HAS",
    summary: "La HAS recommande un parcours adapté à tes symptômes. La gynécologie, la kinésithérapie pelvienne et l’accompagnement alimentaire peuvent y contribuer selon tes besoins.",
    body: [
      "Une équipe peut coordonner le bilan et le traitement avec ton médecin traitant. Selon ce qui te gêne, un spécialiste de la douleur ou un kinésithérapeute formé à la rééducation pelvienne peut compléter le suivi gynécologique.",
      "Si les troubles digestifs prennent de la place, un professionnel peut t’aider à explorer des ajustements alimentaires adaptés. Le choix des soins se discute selon leur effet sur ta qualité de vie et tes priorités.",
    ],
    sources: [
      { label: "HAS — recommandations de prise en charge", href: "https://www.has-sante.fr/jcms/c_2819733/fr/endometriose" },
      { label: "Assurance Maladie — traitement et approches complémentaires", href: "https://www.ameli.fr/assure/sante/themes/endometriose/traitement" },
    ],
  },
  {
    id: "endo-belly",
    topic: "comprendre",
    badge: "Digestion",
    minutes: 2,
    title: "Décrypter l’« endo-belly » (ballonnements soudains)",
    summary: "« Endo-belly » décrit un ventre qui gonfle parfois rapidement. Un intestin plus sensible peut rendre les ballonnements et les sensations digestives plus douloureux.",
    body: [
      "On parle d’hypersensibilité viscérale quand des sensations ordinaires, comme la distension de l’intestin, deviennent inconfortables ou douloureuses. Un syndrome de l’intestin irritable peut aussi coexister avec l’endométriose.",
      "Tu peux essayer de manger tranquillement ou de marcher doucement si cela te convient. Si les épisodes reviennent, noter leur durée et les symptômes associés peut aider à en parler en consultation. Un accompagnement individualisé permet d’explorer des ajustements alimentaires progressifs.",
    ],
    sources: [
      { label: "Étude sur l’hypersensibilité viscérale", href: "https://pubmed.ncbi.nlm.nih.gov/21868492/" },
      { label: "Assurance Maladie — suivi médical et vie quotidienne", href: "https://www.ameli.fr/assure/sante/themes/endometriose/suivi-medical-vie-quotidienne" },
    ],
  },
  {
    id: "associations-filieres",
    topic: "droits",
    badge: "Soutien",
    minutes: 2,
    title: "Les associations et filières régionales Endo",
    summary: "Les filières régionales aident à repérer des professionnels formés. EndoFrance et ENDOmind proposent des ressources et des espaces d’échange entre personnes concernées.",
    body: [
      "La carte du ministère te permet de retrouver la filière de ta région. Consulte son site pour repérer les structures partenaires et les modalités d’orientation. Ton médecin ou ta sage-femme peut aussi t’aider à trouver un interlocuteur près de chez toi.",
      "Les associations relaient des informations, des rencontres et des témoignages. Tu peux consulter leurs ressources pour préparer un rendez-vous ou trouver un espace où échanger sur ce que tu vis.",
    ],
    sources: [
      { label: "Ministère de la Santé — filières régionales", href: "https://sante.gouv.fr/soins-et-maladies/prises-en-charge-specialisees/endometriose/article/les-filieres-regionales-endometriose" },
      { label: "EndoFrance", href: "https://www.endofrance.org/qui-est-endofrance/" },
      { label: "ENDOmind", href: "https://www.endomind.org/" },
    ],
  },
];
