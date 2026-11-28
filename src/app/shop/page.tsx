"use client";

import { useState } from "react";
import { Check, LockKeyhole } from "lucide-react";
import { CoinBalance, DouceurCoin } from "@/components/coin-ui";
import { MascotAccessory, MascotPet } from "@/components/mascot-artwork";
import { useMascotCelebration } from "@/lib/use-mascot-celebration";
import { MascotAvatar } from "@/components/mascot-avatar";
import { TreatTabs } from "@/components/treat-tabs";
import { ACCESSORY_LIMIT, isItemEquipped, useMascot, type LegacyAccessoryId } from "@/lib/mascot-store";
import { shopCatalog, shopCategories, type ShopItem } from "@/lib/shop-catalog";

function ItemArtwork({ item }: { item: ShopItem }) {
  const accessory = shopCatalog.accessory.find(({ id }) => id === item.id);
  const pet = shopCatalog.pet.find(({ id }) => id === item.id);
  return (
    <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#f4ebe4] text-[27px]" aria-hidden="true">
      {accessory ? <MascotAccessory id={accessory.id} className="size-11"/> :
        pet ? <MascotPet id={pet.id} className="size-12"/> :
        item.swatch ? <span className="size-8 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: item.swatch }}/> :
        item.icon}
    </span>
  );
}

const legacyAccessoryNames: Record<LegacyAccessoryId, string> = {
  bouillotte: "Bouillotte cœur",
  plaid: "Plaid douillet",
  tasse: "Tasse de tisane",
  couronne_fleurs: "Couronne de fleurs",
  lunettes_repos: "Lunettes de repos",
};

function ShopCard({ item, owned, equipped, points, onApply }: {
  item: ShopItem;
  owned: boolean;
  equipped: boolean;
  points: number;
  onApply: () => void;
}) {
  const canBuy = points >= item.price;
  const isDance = item.category === "dance";
  const equippedLabel = isDance ? "Équipée" : "Équipé";
  const removable = item.category === "accessory" || item.category === "pet";
  const action = equipped ? "Retirer" : owned ? "Équiper" : canBuy ? "Débloquer" : "Solde insuffisant";

  return (
    <article className="treat-card treat-press p-3.5">
      <div className="flex items-center gap-3">
        <ItemArtwork item={item}/>
        <div className="min-w-0">
          <h2 className="text-base leading-tight font-extrabold text-[#45362f]">{item.name}</h2>
          {item.description && <p className="mt-1 text-sm leading-snug text-[#685b53]">{item.description}</p>}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-sm font-extrabold text-[#795121]">
          {equipped && removable ? (
          <span className="inline-flex items-center gap-1 text-[#385b3a]"><Check size={15} aria-hidden="true"/> Équipé</span>
        ) : item.price === 0 ? "Inclus" : owned ? "Débloqué" : <span className="inline-flex items-center gap-1"><DouceurCoin size={22} />{item.price} pts</span>}
        </span>
        {equipped && !removable ? (
          <span className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#e7f0e2] px-3 text-sm font-extrabold text-[#385b3a]">
            {equippedLabel} <Check size={16} strokeWidth={3} aria-hidden="true"/>
          </span>
        ) : (
          <button type="button" disabled={!owned && !canBuy} onClick={onApply} aria-label={`${action} · ${item.name}`}
            data-remove={equipped && removable ? "" : undefined}
            className="shop-item-action inline-flex data-remove:border-[#dfc9bb] data-remove:bg-[#fbf0e8] data-remove:text-[#793e3a] min-h-11 items-center gap-1.5 rounded-xl border-2 border-b-4 border-[#713c39] bg-[#94524d] px-3 text-sm font-extrabold text-white motion-safe:transition-transform motion-safe:active:translate-y-[2px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#894c45] disabled:border-[#e4dcd3] disabled:bg-[#f2ede6] disabled:text-[#62564f]">
            {!owned && !canBuy && <LockKeyhole size={15} aria-hidden="true"/>}{action}
          </button>
        )}
      </div>
    </article>
  );
}

export default function ShopPage() {
  const mascot = useMascot();
  const [message, setMessage] = useState("");
  const { celebration, celebrate } = useMascotCelebration(true);

  function apply(id: ShopItem["id"] | LegacyAccessoryId, name: string, owned: boolean) {
    const result = mascot.applyItem(id, !owned);
    if (!owned && (result === "purchased" || result === "equipped")) celebrate();
    switch (result) {
      case "full": setMessage("Retire un accessoire pour en équiper un autre."); break;
      case "error": setMessage("Impossible de mettre la boutique à jour. Réessaie dans un instant."); break;
      case "removed": setMessage(`${name} retiré.`); break;
      case "purchased": setMessage(`${name} débloqué.`); break;
      case "equipped": setMessage(`${name} équipé.`); break;
    }
  }

  return (
    <div className="px-4 pb-6 pt-[calc(env(safe-area-inset-top)+1.25rem)] min-[380px]:px-5">
      <header className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#45362f]">Boutique</h1>
        <CoinBalance />
      </header>

      <section aria-labelledby="shop-mascot" className="relative isolate overflow-hidden rounded-[28px] border-2 border-b-4 border-[#e7cfc0] bg-[radial-gradient(ellipse_at_55%_32%,#fff7e5_0%,#f8e5dc_67%,#efdadb_100%)] px-3 pt-1 pb-4 text-center">
        <div className="pointer-events-none absolute inset-x-[13%] top-4 aspect-square rounded-full border border-white/70" aria-hidden="true"/>
        <div className="relative flex justify-center"><MascotAvatar size="clamp(190px,66vw,248px)" showDecorations celebration={celebration} eager /></div>
        <h2 id="shop-mascot" className="relative text-xl font-extrabold text-[#45362f]">Compagnon Treat</h2>
        {mascot.equippedDance && (
          <p className="relative mt-1 text-xs leading-snug font-bold text-[#654940]">
            Danse équipée (animation complète bientôt disponible)
          </p>
        )}
      </section>

      <p role="status" className={message ? "mt-3 text-center text-sm font-bold text-[#68554d]" : "sr-only"}>{message}</p>
      <TreatTabs defaultValue="accessory" categories={shopCategories} label="Catégories de la boutique" className="mt-5"
        columnsClassName="grid-cols-[1.17fr_repeat(3,minmax(0,1fr))]">
        {(id) => (
          <div>
            {id === "accessory" && (
              <div className="mb-3 rounded-xl bg-button-surface px-3 py-2 text-sm text-[#65534b]">
                <p className="font-extrabold">{mascot.equippedAccessories.length} / {ACCESSORY_LIMIT} accessoires équipés</p>
                {mascot.equippedAccessories.length >= ACCESSORY_LIMIT && <p className="mt-1 text-xs">Retire un accessoire pour en équiper un autre.</p>}
                {mascot.equippedAccessories.flatMap((accessory) => {
                  if (!(accessory in legacyAccessoryNames)) return [];
                  const legacyId = accessory as LegacyAccessoryId;
                  const name = legacyAccessoryNames[legacyId];
                  return <button key={accessory} type="button" className="block min-h-11 underline" onClick={() => apply(legacyId, name, true)}>Retirer · {name}</button>;
                })}
              </div>
            )}
            <ul className="treat-card-list space-y-2.5">
            {shopCatalog[id].map((entry) => {
              const item = { ...entry, category: id };
              const owned = entry.id === "default" || mascot.unlockedItems.includes(entry.id);
              return (
                <li key={item.id}>
                  <ShopCard item={item} owned={owned} equipped={isItemEquipped(mascot, entry.id, id)}
                    points={mascot.points} onApply={() => apply(item.id, item.name, owned)}/>
                </li>
              );
            })}
            </ul>
          </div>
        )}
      </TreatTabs>
    </div>
  );
}
