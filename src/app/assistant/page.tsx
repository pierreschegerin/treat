"use client";

import { useState } from "react";
import { ArrowUp, Heart, Sparkles, UserRound } from "lucide-react";
import { Topbar } from "@/components/topbar";
import { PageHeading } from "@/components/page-heading";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type Message = { role: "user" | "assistant"; content: string };
const starters = ["J'ai mal aujourd'hui", "Comment mieux gérer ma fatigue ?", "Je culpabilise sur mon alimentation"];

function fallbackReply(text: string): string {
  const lowered = text.toLowerCase();
  if (/douleur|mal|crise|crampe/.test(lowered)) return "Je suis désolée que la douleur soit là aujourd'hui 💛 Si ça te convient, tu peux essayer une position confortable, une source de chaleur douce ou quelques respirations lentes. Tu n'as pas à forcer ni à être productive. Si cette douleur est nouvelle, très intense ou inhabituelle, contacte un·e professionnel·le de santé. Ces informations ne remplacent pas un avis médical.";
  if (/fatigue|énergie|épuis/.test(lowered)) return "La fatigue peut prendre beaucoup de place, et tu as le droit d'adapter ta journée 🌿 Peut-être choisir une seule petite priorité, prévoir une pause, ou remettre le reste à plus tard. Ton énergie n'est pas une mesure de ta valeur. Si la fatigue persiste ou t'inquiète, parles-en à un·e professionnel·le. Ces informations ne remplacent pas un avis médical.";
  if (/manger|aliment|culpabil|repas|gluten/.test(lowered)) return "Tu n'as pas besoin de mériter ton repas ni de viser une alimentation parfaite 💛 Le plaisir et la souplesse ont aussi leur place. Les besoins varient d'une personne à l'autre ; évite les restrictions importantes sans accompagnement professionnel. Ces informations ne remplacent pas un avis médical.";
  return "Merci de me confier ça 💛 Ce que tu ressens mérite d'être accueilli avec douceur. Tu peux prendre un petit instant pour te demander de quoi tu aurais besoin maintenant : du repos, de la présence, une pause ou simplement être entendue. Si ta question concerne un symptôme qui t'inquiète, un·e professionnel·le de santé pourra t'accompagner. Ces informations ne remplacent pas un avis médical.";
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  function send(text = input) {
    const value = text.trim();
    if (!value) return;
    const next = [...messages, { role: "user" as const, content: value }];
    setMessages([...next, { role: "assistant", content: fallbackReply(value) }]);
    setInput("");
  }
  return <div className="flex min-h-[calc(100dvh-7rem)] flex-col"><Topbar title="Treat, ton espace soutien" subtitle="Une conversation bienveillante"/><PageHeading eyebrow="Je suis là avec toi" title="Qu'est-ce qui te ferait du bien ?" description="Tu peux déposer une question, une émotion ou simplement commencer par quelques mots."/>
    <div className="mx-5 mb-4 flex items-center gap-3 rounded-3xl bg-[#e7eee6] p-4"><span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white text-[#5D685A]"><Sparkles size={18}/></span><p className="text-sm leading-relaxed text-[#5D6859]">Un espace d'écoute et d'information générale, sans jugement et à ton rythme.</p></div>
    <div className="flex-1 space-y-3 overflow-y-auto px-5 pb-4">{messages.length === 0 ? <Card className="rounded-3xl border-[#eee8df] bg-white"><CardContent className="p-4"><p className="text-sm font-semibold text-[#4C4A45]">Tu peux commencer par…</p><div className="mt-3 space-y-2">{starters.map((item) => <button key={item} onClick={() => send(item)} className="block w-full rounded-2xl bg-[#faf7f2] px-3 py-2.5 text-left text-xs text-[#69645E]">{item}</button>)}</div></CardContent></Card> : messages.map((message, i) => <div key={`${i}-${message.role}`} className={`flex gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}><div className={`max-w-[88%] rounded-3xl px-4 py-3 text-xs leading-relaxed ${message.role === "user" ? "bg-[#9b6558] text-white" : "bg-white text-[#68645E] shadow-sm"}`}>{message.role === "assistant" && <div className="mb-1 flex items-center gap-1 text-xs font-semibold text-[#73615A]"><Heart size={11}/>Treat</div>}{message.content}</div>{message.role === "user" && <span className="mt-2 text-[#69645E]"><UserRound size={16}/></span>}</div>)}</div>
    <form onSubmit={(event) => { event.preventDefault(); send(); }} className="sticky bottom-0 flex items-center gap-2 border-t border-[#eee8df] bg-[#fbf8f3] px-5 py-3"><Input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Écris ce que tu veux…" className="h-12 rounded-full border-[#e9e2d9] bg-white px-4"/><Button aria-label="Envoyer" disabled={!input.trim()} className="size-11 shrink-0 rounded-full bg-[#9b6558] text-white hover:bg-[#89594e]"><ArrowUp size={18}/></Button></form>
    <p className="px-7 pb-3 text-center text-xs leading-relaxed text-[#68645F]">Treat ne remplace pas un avis médical. En cas d'urgence, contacte les services d'urgence locaux.</p>
  </div>;
}
