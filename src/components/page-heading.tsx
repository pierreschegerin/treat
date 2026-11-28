export function PageHeading({ eyebrow, title, description }: { eyebrow?: string; title: string; description?: string }) {
  return <div className="mb-6 px-5">{eyebrow && <p className="mb-2 text-sm font-bold uppercase tracking-[.14em] text-[#825C51]">{eyebrow}</p>}<h1 className="text-[29px] font-bold leading-tight tracking-[-.035em] text-[#393A37]">{title}</h1>{description && <p className="mt-2 text-base font-semibold leading-relaxed text-[#68645F]">{description}</p>}</div>;
}
