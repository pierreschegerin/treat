import { ProgrammeAccessGate } from "@/components/programme/programme-access-gate";
import { programBlocks } from "@/data/programData";

export default function ProgrammePage() {
  const blocks = programBlocks.map(({ weeks, ...block }) => ({
    ...block,
    weeks: weeks.map(({ modules, ...week }) => ({
      ...week,
      modules: modules.map(({ id, title, shortTitle, minutes, format }) => ({ id, title, shortTitle, minutes, format })),
    })),
  }));

  return <ProgrammeAccessGate blocks={blocks} />;
}
