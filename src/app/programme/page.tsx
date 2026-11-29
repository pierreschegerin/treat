import { ProgramPath } from "@/components/programme/program-path";
import { programBlocks } from "@/data/programData";

export default function ProgrammePage() {
  return <ProgramPath blocks={programBlocks.map(({ weeks, ...block }) => ({
    ...block,
    weeks: weeks.map(({ modules, ...week }) => ({
      ...week,
      modules: modules.map(({ id, title, shortTitle, minutes, format }) => ({ id, title, shortTitle, minutes, format })),
    })),
  }))} />;
}
