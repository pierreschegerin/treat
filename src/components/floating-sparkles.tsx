import Image from "next/image";
import { withBasePath } from "@/lib/assets";

const starOrange = { name: "star-orange", width: 106, height: 144 };
const starCoral = { name: "star-coral", width: 96, height: 112 };
const idle = [starOrange, starCoral];
const burst = [...idle, { name: "heart-burst", width: 160, height: 181 }];

export function FloatingSparkles({ mode }: { mode: "idle" | "burst" }) {
  return (
    <span className={`mascot-sparkles mascot-sparkles-${mode} pointer-events-none absolute inset-0`} aria-hidden="true">
      {(mode === "idle" ? idle : burst).map(({ name, width, height }) => (
        <Image key={name} src={withBasePath(`/images/mascot/deco-${name}.jpeg`)}
          width={width} height={height} alt="" className="mascot-sparkle absolute mix-blend-multiply" />
      ))}
    </span>
  );
}
