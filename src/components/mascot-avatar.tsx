"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { MascotAccessory, MascotPet } from "@/components/mascot-artwork";
import { FloatingSparkles } from "@/components/floating-sparkles";
import { withBasePath } from "@/lib/assets";
import { getMascotIllustration, mascotIllustrations, type MascotIllustration, type MascotMood } from "@/lib/mascot-moods";
import { fitMascotAccessory, mascotAccessoryLayer } from "@/components/mascot-fitting";
import { useMascot, type ColorId, type LegacyAccessoryId } from "@/lib/mascot-store";
import { shopCatalog } from "@/lib/shop-catalog";

const accessoryClassName = "pointer-events-none absolute h-auto drop-shadow-sm";

function LegacyAccessory({ id, style }: { id: LegacyAccessoryId; style: CSSProperties }) {
  if (id === "couronne_fleurs") return <svg viewBox="0 0 120 52" className={accessoryClassName} style={style} aria-hidden="true"><path d="M12 39 Q60 -4 108 37" fill="none" stroke="#78936B" strokeWidth="8" strokeLinecap="round"/>{[19,40,62,84,103].map((x,i)=><g key={x} transform={`translate(${x} ${[30,14,12,17,32][i]})`}><circle r="10" fill={i%2 ? "#F5D6A4" : "#F5B9B1"}/><circle r="4" fill="#FFF8E7"/></g>)}</svg>;
  if (id === "lunettes_repos") return <svg viewBox="0 0 130 54" className={accessoryClassName} style={style} aria-hidden="true"><path d="M6 14 L27 19 M103 19 L124 14 M58 24 Q65 19 72 24" fill="none" stroke="#765D6C" strokeWidth="5" strokeLinecap="round"/><rect x="27" y="15" width="32" height="28" rx="12" fill="#E5C8D9" fillOpacity=".72" stroke="#765D6C" strokeWidth="5"/><rect x="71" y="15" width="32" height="28" rx="12" fill="#E5C8D9" fillOpacity=".72" stroke="#765D6C" strokeWidth="5"/></svg>;
  if (id === "plaid") return <svg viewBox="0 0 140 85" className={accessoryClassName} style={style} aria-hidden="true"><path d="M5 29 Q30 3 69 18 Q112 2 135 29 L125 74 Q71 87 15 74 Z" fill="#B1C6B1" stroke="#718D78" strokeWidth="4"/><path d="M16 38 Q70 58 124 38 M25 28 L17 70 M53 29 L50 79 M82 31 L84 80 M111 27 L124 70" fill="none" stroke="#E5EFE3" strokeWidth="3" strokeOpacity=".8"/></svg>;
  if (id === "bouillotte") return <svg viewBox="0 0 82 110" className={accessoryClassName} style={style} aria-hidden="true"><rect x="29" y="5" width="24" height="15" rx="4" fill="#AC6961"/><rect x="8" y="16" width="66" height="87" rx="21" fill="#D88779" stroke="#A65D55" strokeWidth="5"/><path d="M41 74 C12 55 30 35 41 46 C52 35 70 55 41 74Z" fill="#FFF0E2"/></svg>;
  return <svg viewBox="0 0 90 120" className={accessoryClassName} style={style} aria-hidden="true"><path d="M29 24 Q19 13 28 4 M47 22 Q39 12 48 3 M64 25 Q56 15 65 6" fill="none" stroke="#B1A59B" strokeWidth="4" strokeLinecap="round"/><path d="M12 34 H71 L66 94 Q44 108 18 94 Z" fill="#F5E6CD" stroke="#A98169" strokeWidth="5"/><path d="M70 46 Q91 42 84 66 Q81 79 68 76" fill="none" stroke="#A98169" strokeWidth="6"/><path d="M25 54 Q42 45 58 55" fill="none" stroke="#C89975" strokeWidth="4"/></svg>;
}

const skinFilters: Record<ColorId, string> = {
  default: "",
  peche: "hue-rotate(24deg) saturate(.85)",
  menthe: "hue-rotate(126deg) saturate(.65)",
  lilas: "hue-rotate(-64deg) saturate(.78)",
  cobalt: "hue-rotate(-123deg) saturate(.74)",
  or_metallique: "hue-rotate(58deg) saturate(.88)",
};

type AvatarProps = {
  mood?: MascotMood;
  size?: number | string;
  showDecorations?: boolean;
  celebration?: number;
  className?: string;
  plain?: boolean;
  decorative?: boolean;
  eager?: boolean;
  lift?: number;
  paper?: boolean;
};

type PortraitProps = Omit<AvatarProps, "mood" | "plain"> & { illustration: MascotIllustration };

function Portrait({ illustration, color = "default", eager, lift, paper }: {
  illustration: MascotIllustration;
  color?: ColorId;
  eager?: boolean;
  lift?: number;
  paper?: boolean;
}) {
  const { width, height } = mascotIllustrations[illustration];
  const style = { "--mascot-tint": skinFilters[color] || undefined, "--mascot-translation": lift === undefined ? undefined : `0 ${lift}px` } as CSSProperties;

  return (
    <Image className={`mascot-portrait block size-full object-contain ${paper ? "mix-blend-multiply" : ""}`}
      src={withBasePath(`/images/mascot/mascot-${illustration}.${paper ? "jpeg" : "png"}`)}
      width={width} height={height} style={style} loading={eager ? "eager" : undefined} alt="" />
  );
}

function AvatarFrame({ illustration, size, showDecorations, celebration = 0, className, decorative, label, children }: PortraitProps & {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <span className={`relative block aspect-square shrink-0 ${className ?? (size === undefined ? "w-48" : "")}`}
      style={size === undefined ? undefined : { width: size }} data-mood={illustration}
      role={decorative ? undefined : "img"} aria-hidden={decorative || undefined} aria-label={decorative ? undefined : label}>
      {children}
      {celebration > 0
        ? <FloatingSparkles key={celebration} mode="burst" />
        : showDecorations && <FloatingSparkles mode="idle" />}
    </span>
  );
}

export function MascotAvatar({ mood = "happy", plain = false, ...props }: AvatarProps) {
  const illustration = props.celebration ? "celebrate" : getMascotIllustration(mood);
  if (plain) {
    return (
      <AvatarFrame {...props} illustration={illustration} label="Compagnon Treat">
        <Portrait illustration={illustration} eager={props.eager || Boolean(props.celebration)} lift={props.lift} paper={props.paper} />
      </AvatarFrame>
    );
  }

  return <EquippedMascot {...props} illustration={illustration} />;
}

function EquippedMascot(props: PortraitProps) {
  const { illustration } = props;
  const { equippedAccessories, equippedColor, equippedPets } = useMascot();
  const color = shopCatalog.color.find(({ id }) => id === equippedColor) ?? shopCatalog.color[0];
  const accessories = equippedAccessories.toSorted((a, b) => mascotAccessoryLayer(a) - mascotAccessoryLayer(b));
  const pets = shopCatalog.pet.filter(({ id }) => equippedPets.includes(id));
  const label = ["Compagnon Treat", color.name, ...accessories.map((id) => shopCatalog.accessory.find((item) => item.id === id)?.name), ...pets.map(({ name }) => name)]
    .filter(Boolean).join(", ");

  return (
    <AvatarFrame {...props} label={label}>
      <Portrait illustration={illustration} color={equippedColor} eager={props.eager || Boolean(props.celebration)} lift={props.lift} paper={props.paper} />
      {accessories.map((id) => {
        const item = shopCatalog.accessory.find((entry) => entry.id === id);
        const style = fitMascotAccessory(illustration, id, accessories);
        return item
          ? <MascotAccessory key={id} id={item.id} className={accessoryClassName} style={style} />
          : <LegacyAccessory key={id} id={id as LegacyAccessoryId} style={style} />;
      })}
      {pets.length > 0 && (
        <span className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-end">
          {pets.map(({ id }) => (
            <MascotPet key={id} id={id} className="w-1/5 drop-shadow-sm" />
          ))}
        </span>
      )}
    </AvatarFrame>
  );
}
