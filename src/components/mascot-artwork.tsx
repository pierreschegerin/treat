import type { CSSProperties } from "react";
import type { CatalogId } from "@/lib/shop-catalog";

type AccessoryId = CatalogId<"accessory">;

export function MascotAccessory({ id, className, style }: { id: AccessoryId; className: string; style?: CSSProperties }) {
  const artwork = {
    casque: <><path d="M16 49V40a32 32 0 0 1 64 0v9" fill="none" stroke="#403745" strokeWidth="8"/><path d="M20 36a29 29 0 0 1 56 0" fill="none" stroke="#a58ab9" strokeWidth="3"/><rect x="8" y="40" width="17" height="23" rx="7" fill="#967cb0"/><rect x="71" y="40" width="17" height="23" rx="7" fill="#967cb0"/></>,
    pride: <><path d="M22 83V12" stroke="#604b40" strokeWidth="5"/>{["#e84047", "#f49338", "#f6d34e", "#43a768", "#4678d1", "#8b58a7"].map((color, index) => <path key={color} d={`M24 ${14 + index * 7}q22 -8 52 0v7q-30 -8 -52 0z`} fill={color} stroke="none"/>)}</>,
    lunettes_noires: <><path d="M39 36q9-8 18 0M9 33l-6-4m84 4 6-4" fill="none"/><path d="M9 31q14-5 30 0v10q-2 13-15 13T9 41zm48 0q14-5 30 0v10q-2 13-15 13T57 41z" fill="#29232f"/><path d="m18 42 10-7m39 7 10-7" stroke="#867f93"/></>,
    cafe_glace: <><path d="m52 25 6-17 13-3" fill="none" stroke="#759478" strokeWidth="5"/><path d="M25 29h46l-7 51q-16 6-32 0z" fill="#cb9569"/><path d="m33 34 6 12 11-3-4-10m8 17 3 12 10-5" fill="#f3cb9e" stroke="none"/><path d="M22 24h52v9H22z" fill="#fff7e6"/><path d="M29 53h38l-3 16H32z" fill="#f8e1bf"/></>,
    casquette: <><path d="M19 55V44c1-18 14-26 31-26s30 13 29 36z" fill="#776eb1"/><path d="M22 53q43 4 59-2l11 7q-7 10-29 6l-43-2z" fill="#514579"/><path d="M44 20q-9 11-6 32m21-20 9 6" fill="none" stroke="#ddd0eb"/></>,
    matcha: (
      <>
        <path d="m51 28 6-19 13-4" stroke="#67578b" strokeWidth="5"/>
        <path d="M25 28h46l-6 51q-17 7-34 0z" fill="#add58e"/>
        <path d="M30 58q9-6 18-1t20-1l-3 23q-17 7-34 0z" fill="#f4e7cf" stroke="none"/>
        <path d="m34 37 9-3 4 10-9 4zM56 39l8 4-5 9-8-4z" fill="#e2f3d6" stroke="none"/>
        <rect x="22" y="24" width="52" height="9" rx="3" fill="#fff7e6"/>
        <path d="M31 78q17 7 34 0" stroke="#64814f"/>
      </>
    ),
    couronne_reine: <><path d="m14 31 19 13 15-23 15 23 19-13-9 39H23z" fill="#efbb54"/><path d="M24 61h48" stroke="#fff0ac"/><path d="m48 44 6 7-6 7-6-7z" fill="#b96996"/>{[14, 48, 82].map((x) => <circle key={x} cx={x} cy={x === 48 ? 19 : 30} r="4" fill="#ffe49a"/>)}</>,
  };

  return (
    <svg viewBox="0 0 96 88" className={className} style={style}
      fill="none" stroke="#42323a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {artwork[id]}
    </svg>
  );
}

export function MascotPet({ id, className }: { id: CatalogId<"pet">; className: string }) {
  const artwork = {
    pigeon: <><path d="m21 49-15 5 19 9" fill="#7988a6"/><path d="M17 53c0-13 18-17 29-15-6-17 2-29 16-27 16 1 18 17 10 25 4 21-9 34-33 34q-21 0-22-17z" fill="#8b9bb6"/><path d="M50 36q10 5 23-1l2 9q-16 7-26-2z" fill="#77a49f"/><path d="M26 51q14-10 30-2-8 15-24 12" fill="#71829f"/><path d="m73 24 12 4-12 4" fill="#e9aa65"/><path d="M59 23h10m-29 47-3 7m17-7 3 7"/></>,
    grenouille: <><path d="M29 63v13H16v-7l6-4v-9m45 7v13h13v-7l-6-4v-9" fill="#ebbc55"/><path d="M23 51c-8-16 0-24 10-23-3-16 14-19 16-7 4-12 19-10 17 5 15 1 17 17 9 26-6 11-47 12-52-1z" fill="#80b985"/><path d="M35 44q13 10 27 0" fill="none"/><circle cx="40" cy="30" r="2"/><circle cx="59" cy="30" r="2"/></>,
    raton: <><path d="M33 64q-18 10-28-2-5-8 4-10 12 7 21-2" fill="#9aa1aa"/><path d="m12 55-4 9m14-8-2 12" stroke="#50515b"/><path d="M28 44q-9-17 3-20 7-2 13 7h16q4-10 13-8 12 3 4 19 12 21-24 30-31-7-25-28z" fill="#a6a6b1"/><path d="M29 45q12-15 24 0 13-15 25-1-3 12-15 11l-10 8-12-9q-11 1-12-9z" fill="#555360"/><path d="M39 44h3m22 0h3" stroke="#fff7ea"/><path d="m50 58 3 2 4-2" stroke="#fff7ea"/></>,
    teckel: <><path d="m19 45-11-9m26 21-2 13m32-18 2 17" fill="none" strokeWidth="6"/><path d="M17 43q12-9 38-4 7-4 5-12 2-12 15-11 11 1 10 14l8 6q-4 9-15 7-5 19-39 18-25 1-22-18z" fill="#bd794d"/><path d="M68 27q-6-5-6 8t6 12q8-3 5-17z" fill="#8c503c"/><circle cx="79" cy="27" r="1.5"/></>,
    capybara: <><path d="M21 48q1-19 26-20l10-5q-2-10 5-10 5 0 5 6 15-1 18 16l4 14q-2 16-19 17H34l-4 8h-8v-9q-13-4-1-17z" fill="#c29166"/><path d="M68 39h5m9 8h5m-15 9q8 3 13-1m-30 9v10h9" fill="none"/><path d="M37 33q3-10 14-10-1 8-10 12" fill="#89ae73"/></>,
  };

  return (
    <svg className={className} viewBox="0 0 96 86" stroke="#49383c" strokeWidth="3"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="48" cy="77" rx="32" ry="5" fill="#67463a" opacity=".15" stroke="none"/>
      {artwork[id]}
    </svg>
  );
}
