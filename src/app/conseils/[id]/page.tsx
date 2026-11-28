import { notFound } from "next/navigation";
import { Topbar } from "@/components/topbar";
import { PageHeading } from "@/components/page-heading";
import { adviceArticles } from "@/lib/mock-data";

export function generateStaticParams() { return adviceArticles.map(({ id }) => ({ id })); }

export default async function AdviceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = adviceArticles.find((item) => item.id === id);
  if (!article) notFound();
  return <div><Topbar title="Un peu de douceur" back="/conseils"/><div className="mx-5 mb-5 grid h-36 place-items-center rounded-[32px] bg-[#e9eee6] text-6xl">{article.emoji}</div><PageHeading eyebrow={`${article.category} · ${article.read}`} title={article.title} description={article.summary}/><article className="mx-5 rounded-3xl bg-white p-5 text-sm leading-[1.9] text-[#68645E]"><p>{article.body}</p><p className="mt-5 rounded-2xl bg-[#f5f7f2] p-4 text-xs leading-relaxed text-[#60675C]">Prends uniquement ce qui te fait du bien. Pour un accompagnement adapté à ta situation, un·e professionnel·le de santé pourra t'aider.</p></article></div>;
}
