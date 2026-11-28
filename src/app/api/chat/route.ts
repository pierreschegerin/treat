import { google } from "@ai-sdk/google";
import { convertToModelMessages, generateText, type UIMessage } from "ai";

const systemPrompt = `Tu es Treat, une présence d'écoute chaleureuse et bienveillante pour les personnes vivant avec l'endométriose. Tu écris en français simple, ludique et vulgarisé, avec empathie, sans jugement, sans promesse de guérison ni prescription. Tu proposes des pistes générales de bien-être et de soulagement (repos, respiration, suivi de symptômes, mouvement doux si confortable), en rappelant que chacun·e est différent·e. Tu ne diagnostiques pas, ne recommandes pas de modifier un traitement et ne présentes jamais une alimentation, un exercice ou un complément comme un traitement. Pour les symptômes nouveaux, sévères ou inquiétants, encourage à contacter un·e professionnel·le de santé. En cas de signe d'urgence, recommande les services d'urgence locaux. Termine systématiquement chaque réponse par : « Ces informations ne remplacent pas un avis médical. »`;

function fallbackReply(text: string): string {
  const lowered = text.toLowerCase();
  if (/douleur|mal|crise|crampe/.test(lowered)) return "Je suis désolée que la douleur soit là aujourd'hui 💛 Si ça te convient, tu peux essayer une position confortable, une source de chaleur douce ou quelques respirations lentes. Tu n'as pas à forcer ni à être productive. Si cette douleur est nouvelle, très intense ou inhabituelle, contacte un·e professionnel·le de santé. Ces informations ne remplacent pas un avis médical.";
  if (/fatigue|énergie|épuis/.test(lowered)) return "La fatigue peut prendre beaucoup de place, et tu as le droit d'adapter ta journée 🌿 Peut-être choisir une seule petite priorité, prévoir une pause, ou remettre le reste à plus tard. Ton énergie n'est pas une mesure de ta valeur. Si la fatigue persiste ou t'inquiète, parles-en à un·e professionnel·le. Ces informations ne remplacent pas un avis médical.";
  if (/manger|aliment|culpabil|repas|gluten/.test(lowered)) return "Tu n'as pas besoin de mériter ton repas ni de viser une alimentation parfaite 💛 Le plaisir et la souplesse ont aussi leur place. Les besoins varient d'une personne à l'autre ; évite les restrictions importantes sans accompagnement professionnel. Ces informations ne remplacent pas un avis médical.";
  return "Merci de me confier ça 💛 Ce que tu ressens mérite d'être accueilli avec douceur. Tu peux prendre un petit instant pour te demander de quoi tu aurais besoin maintenant : du repos, de la présence, une pause ou simplement être entendue. Si ta question concerne un symptôme qui t'inquiète, un·e professionnel·le de santé pourra t'accompagner. Ces informations ne remplacent pas un avis médical.";
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as { messages?: UIMessage[] };
    const messages = Array.isArray(body.messages) ? body.messages : [];
    if (!messages.length) return Response.json({ error: "Écris quelques mots pour commencer." }, { status: 400 });
    const latest = messages[messages.length - 1];
    const latestText = latest?.parts?.filter((part) => part.type === "text").map((part) => part.text).join(" ") ?? "";
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) return Response.json({ text: fallbackReply(latestText) });
    const result = await generateText({ model: google("gemini-2.5-flash"), system: systemPrompt, messages: await convertToModelMessages(messages) });
    return Response.json({ text: result.text });
  } catch {
    return Response.json({ text: "Je suis là pour t'écouter. Si quelque chose t'inquiète, un·e professionnel·le de santé pourra t'accompagner. Ces informations ne remplacent pas un avis médical." });
  }
}
