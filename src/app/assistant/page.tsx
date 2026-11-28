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

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  async function send(text = input) {
    const value = text.trim();
    if (!value || busy) return;
    const next = [...messages, { role: "user" as const, content: value }];
    setMessages(next); setInput(""); setBusy(true);
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next }) });
      const data = await response.json() as { text?: string; error?: string };
      setMessages([...next, { role: "assistant", content: data.text ?? data.error ?? "Je suis là pour t'écouter. Réessaie dans un instant." }]);
    } catch { setMessages([...next, { role: "assistant", content: "Je suis là pour t'écouter. Ta situation mérite de la douceur, et tu peux en parler à un·e professionnel·le de santé si tu en ressens le besoin. Cette conversation ne remplace pas un avis médical." }]); }
    finally { setBusy(false); }
  }
  return <div className="flex min-h-[calc(100dvh-7rem)] flex-col"><Topbar title="Treat, ton espace soutien" subtitle="Une conversation bienveillante"/><PageHeading eyebrow="Je suis là avec toi" title="Qu'est-ce qui te ferait du bien ?" description="Tu peux déposer une question, une émotion ou simplement commencer par quelques mots."/>
    <div className="mx-5 mb-4 flex items-center gap-3 rounded-3xl bg-[#e7eee6] p-4"><span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white text-[#5D685A]"><Sparkles size={18}/></span><p className="text-sm leading-relaxed text-[#5D6859]">Un espace d'écoute et d'information générale, sans jugement et à ton rythme.</p></div>
    <div className="flex-1 space-y-3 overflow-y-auto px-5 pb-4">{messages.length === 0 ? <Card className="rounded-3xl border-[#eee8df] bg-white"><CardContent className="p-4"><p className="text-sm font-semibold text-[#4C4A45]">Tu peux commencer par…</p><div className="mt-3 space-y-2">{starters.map((item) => <button key={item} onClick={() => void send(item)} className="block w-full rounded-2xl bg-[#faf7f2] px-3 py-2.5 text-left text-xs text-[#69645E]">{item}</button>)}</div></CardContent></Card> : messages.map((message, i) => <div key={`${i}-${message.role}`} className={`flex gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}><div className={`max-w-[88%] rounded-3xl px-4 py-3 text-xs leading-relaxed ${message.role === "user" ? "bg-[#9b6558] text-white" : "bg-white text-[#68645E] shadow-sm"}`}>{message.role === "assistant" && <div className="mb-1 flex items-center gap-1 text-xs font-semibold text-[#73615A]"><Heart size={11}/>Treat</div>}{message.content}</div>{message.role === "user" && <span className="mt-2 text-[#69645E]"><UserRound size={16}/></span>}</div>)}{busy && <div className="w-fit rounded-full bg-white px-4 py-2 text-xs text-[#68645E]">Treat réfléchit…</div>}</div>
    <form onSubmit={(event) => { event.preventDefault(); void send(); }} className="sticky bottom-0 flex items-center gap-2 border-t border-[#eee8df] bg-[#fbf8f3] px-5 py-3"><Input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Écris ce que tu veux…" className="h-12 rounded-full border-[#e9e2d9] bg-white px-4"/><Button aria-label="Envoyer" disabled={!input.trim() || busy} className="size-11 shrink-0 rounded-full bg-[#9b6558] text-white hover:bg-[#89594e]"><ArrowUp size={18}/></Button></form>
    <p className="px-7 pb-3 text-center text-xs leading-relaxed text-[#68645F]">Treat ne remplace pas un avis médical. En cas d'urgence, contacte les services d'urgence locaux.</p>
  </div>;
}
