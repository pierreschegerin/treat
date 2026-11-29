import { notFound } from "next/navigation";
import { ProgramLesson } from "@/components/programme/program-lesson";
import { programModules } from "@/data/programData";

export function generateStaticParams() {
  return programModules.map(({ id }) => ({ id: id.replace(".", "-") }));
}

export default async function ProgramModulePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lesson = programModules.find((entry) => entry.id.replace(".", "-") === id);
  if (!lesson) notFound();
  return <ProgramLesson moduleId={lesson.id} />;
}
