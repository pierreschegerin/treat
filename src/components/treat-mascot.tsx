import Image from "next/image";

export function TreatMascot({ expression = 0, size = 84 }: { expression?: number; size?: number }) {
  return <Image src={`/images/mascotte-expression-${(expression % 6) + 1}.png`} alt="Mascotte Treat" width={796} height={896} priority className="h-auto shrink-0 rounded-2xl object-contain" style={{ width: size, maxHeight: size }} />;
}
