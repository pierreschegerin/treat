"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { useMascot, type LegacyAccessoryId, type ColorId } from "@/lib/mascot-store";

import { MascotAccessory, MascotPet } from "@/components/mascot-artwork";
import { fitMascotAccessory, getMascotPose, mascotImageSize } from "@/components/mascot-fitting";
import { withBasePath } from "@/lib/assets";
import { shopCatalog } from "@/lib/shop-catalog";

const aura: Record<ColorId, { glow: string; filter: string }> = {
  default: { glow: "#fce9df", filter: "saturate(.77) brightness(1.04)" },
  menthe: { glow: "#d6efdf", filter: "hue-rotate(91deg) saturate(.58) brightness(1.06)" },
  lilas: { glow: "#eadcf6", filter: "hue-rotate(227deg) saturate(.65) brightness(1.09)" },
  cobalt: { glow: "#d9e3fa", filter: "hue-rotate(181deg) saturate(.68) brightness(1.09)" },
  or_metallique: { glow: "#f8ebbf", filter: "sepia(.35) saturate(.74) brightness(1.05)" },
  sauge: { glow: "#e0ecd9", filter: "hue-rotate(60deg) saturate(.55) brightness(1.06)" },
  lavande: { glow: "#eee4f6", filter: "hue-rotate(225deg) saturate(.52) brightness(1.08)" },
  peche: { glow: "#fbe5d8", filter: "sepia(.13) saturate(.68) brightness(1.06)" },
  or_doux: { glow: "#faf0d1", filter: "sepia(.25) saturate(.62) brightness(1.06)" },
};

const accessoryClassName = "pointer-events-none absolute h-auto drop-shadow-sm";

function LegacyAccessory({ id, style }: { id: LegacyAccessoryId; style: CSSProperties }) {
  if (id === "couronne_fleurs") return <svg viewBox="0 0 120 52" className={accessoryClassName} style={style} aria-hidden="true"><path d="M12 39 Q60 -4 108 37" fill="none" stroke="#78936B" strokeWidth="8" strokeLinecap="round"/>{[19,40,62,84,103].map((x,i)=><g key={x} transform={`translate(${x} ${[30,14,12,17,32][i]})`}><circle r="10" fill={i%2 ? "#F5D6A4" : "#F5B9B1"}/><circle r="4" fill="#FFF8E7"/></g>)}</svg>;
  if (id === "lunettes_repos") return <svg viewBox="0 0 130 54" className={accessoryClassName} style={style} aria-hidden="true"><path d="M6 14 L27 19 M103 19 L124 14 M58 24 Q65 19 72 24" fill="none" stroke="#765D6C" strokeWidth="5" strokeLinecap="round"/><rect x="27" y="15" width="32" height="28" rx="12" fill="#E5C8D9" fillOpacity=".72" stroke="#765D6C" strokeWidth="5"/><rect x="71" y="15" width="32" height="28" rx="12" fill="#E5C8D9" fillOpacity=".72" stroke="#765D6C" strokeWidth="5"/></svg>;
  if (id === "plaid") return <svg viewBox="0 0 140 85" className={accessoryClassName} style={style} aria-hidden="true"><path d="M5 29 Q30 3 69 18 Q112 2 135 29 L125 74 Q71 87 15 74 Z" fill="#B1C6B1" stroke="#718D78" strokeWidth="4"/><path d="M16 38 Q70 58 124 38 M25 28 L17 70 M53 29 L50 79 M82 31 L84 80 M111 27 L124 70" fill="none" stroke="#E5EFE3" strokeWidth="3" strokeOpacity=".8"/></svg>;
  if (id === "bouillotte") return <svg viewBox="0 0 82 110" className={accessoryClassName} style={style} aria-hidden="true"><rect x="29" y="5" width="24" height="15" rx="4" fill="#AC6961"/><rect x="8" y="16" width="66" height="87" rx="21" fill="#D88779" stroke="#A65D55" strokeWidth="5"/><path d="M41 74 C12 55 30 35 41 46 C52 35 70 55 41 74Z" fill="#FFF0E2"/></svg>;
  return <svg viewBox="0 0 90 120" className={accessoryClassName} style={style} aria-hidden="true"><path d="M29 24 Q19 13 28 4 M47 22 Q39 12 48 3 M64 25 Q56 15 65 6" fill="none" stroke="#B1A59B" strokeWidth="4" strokeLinecap="round"/><path d="M12 34 H71 L66 94 Q44 108 18 94 Z" fill="#F5E6CD" stroke="#A98169" strokeWidth="5"/><path d="M70 46 Q91 42 84 66 Q81 79 68 76" fill="none" stroke="#A98169" strokeWidth="6"/><path d="M25 54 Q42 45 58 55" fill="none" stroke="#C89975" strokeWidth="4"/></svg>;
}

export function MascotAvatar({ expression = 0, className = "w-48" }: { expression?: number; className?: string }) {
  const { equippedAccessories, equippedColor, equippedPets } = useMascot();
  const theme = aura[equippedColor];
  const { pose, index } = getMascotPose(expression, equippedAccessories);
  const { width, height } = mascotImageSize;
  const imageStyle = { left: `${50 - pose.center / width * 100}%`, top: `${12 - pose.top / width * 100}%`, filter: theme.filter };
  const imageProps = {
    src: withBasePath(`/images/mascotte-expression-${index + 1}.png`),
    width,
    height,
    sizes: "(max-width: 400px) 62vw, 250px",
    className: "pointer-events-none absolute h-auto w-full",
  };
  // Let hats sit above the headband, regardless of equip order.
  const orderedAccessories = equippedAccessories.toSorted((a, b) => Number(b === "casque") - Number(a === "casque"));
  const accessories = orderedAccessories.map((id) => ({
    id,
    item: shopCatalog.accessory.find((entry) => entry.id === id),
    ...fitMascotAccessory(pose, id, equippedAccessories.filter((other) => other !== id)),
  }));
  const color = shopCatalog.color.find(({ id }) => id === equippedColor);
  const pets = shopCatalog.pet.filter(({ id }) => equippedPets.includes(id));
  const label = ["Compagnon Treat", color?.name, ...accessories.map(({ item }) => item?.name), ...pets.map(({ name }) => name)]
    .filter(Boolean).join(", ");

  return (
    <div className={`relative isolate aspect-square shrink-0 ${className}`} role="img" aria-label={label}>
      <span
        className="absolute inset-[12%] rounded-full blur-2xl"
        style={{ backgroundColor: theme.glow, opacity: equippedColor === "default" ? .8 : .08 }}
        aria-hidden="true"
      />
      <div className="absolute inset-0">
        <Image {...imageProps} alt="" style={imageStyle}/>
        {accessories.map(({ id, item, style }) => item
          ? <MascotAccessory key={id} id={item.id} className={accessoryClassName} style={style}/>
          : <LegacyAccessory key={id} id={id as LegacyAccessoryId} style={style}/>)}
        {accessories.map(({ id, grip }) => grip && (
          <Image
            key={id}
            {...imageProps}
            alt=""
            aria-hidden="true"
            style={{
              ...imageStyle,
              // Draw the fingers in front of the handle or pole.
              clipPath: `ellipse(${15 / width * 100}% ${13 / height * 100}% at ${grip[0] / width * 100}% ${grip[1] / height * 100}%)`,
            }}
          />
        ))}
      </div>
      {pets.length > 0 && (
        <div className={`pointer-events-none absolute inset-x-[-10%] bottom-0 flex items-end ${pets.length === 1 ? "justify-end" : "justify-between"}`}>
          {pets.map(({ id }) => (
            <MascotPet key={id} id={id} className="w-full min-w-0 max-w-[30%] drop-shadow-sm"/>
          ))}
        </div>
      )}
    </div>
  );
}
