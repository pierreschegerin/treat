"use client";

import { useEffect, useRef, useState } from "react";

const ITEM_HEIGHT = 44;

type DateParts = { day: number; month: number; year: number };

function daysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

function formatDate({ day, month, year }: DateParts) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function WheelColumn({
  label,
  values,
  value,
  maxValue,
  onChange,
}: {
  label: string;
  values: number[];
  value: number;
  maxValue: number;
  onChange: (value: number) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const engagedRef = useRef(false);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    const index = values.indexOf(value);
    if (index >= 0 && Math.round(element.scrollTop / ITEM_HEIGHT) !== index) {
      element.scrollTop = index * ITEM_HEIGHT;
    }
  }, [value, values]);

  function select(index: number) {
    const selected = values[Math.max(0, Math.min(index, values.length - 1))];
    if (selected === undefined || selected > maxValue) return;
    engagedRef.current = true;
    scrollRef.current?.scrollTo({ top: values.indexOf(selected) * ITEM_HEIGHT, behavior: "smooth" });
    onChange(selected);
  }

  return (
    <div className="min-w-0 flex-1">
      <p className="mb-2 text-center text-sm font-semibold text-[#6B635D]">{label}</p>
      <div
        ref={scrollRef}
        role="listbox"
        tabIndex={0}
        aria-label={label}
        aria-activedescendant={`${label.toLowerCase()}-${value}`}
        onPointerDown={() => { engagedRef.current = true; }}
        onWheel={() => { engagedRef.current = true; }}
        onTouchStart={() => { engagedRef.current = true; }}
        onScroll={(event) => {
          if (!engagedRef.current) return;
          const index = Math.max(0, Math.min(Math.round(event.currentTarget.scrollTop / ITEM_HEIGHT), values.length - 1));
          const selected = values[index];
          if (selected !== undefined && selected <= maxValue && selected !== value) onChange(selected);
        }}
        onKeyDown={(event) => {
          const index = values.indexOf(value);
          if (event.key === "ArrowDown") select(index + 1);
          else if (event.key === "ArrowUp") select(index - 1);
          else if (event.key === "Home") select(0);
          else if (event.key === "End") select(values.indexOf(maxValue));
          else return;
          event.preventDefault();
        }}
        className="hide-scrollbar relative h-[132px] snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-xl text-center outline-none focus-visible:ring-2 focus-visible:ring-[#ae7b6d] focus-visible:ring-offset-2"
        style={{ touchAction: "pan-y" }}
      >
        <div className="py-[44px]">
          {values.map((option) => (
            <div
              key={option}
              id={`${label.toLowerCase()}-${option}`}
              role="option"
              aria-selected={option === value}
              aria-disabled={option > maxValue}
              onClick={() => select(values.indexOf(option))}
              className={`flex h-[44px] items-center justify-center rounded-lg tabular-nums transition-colors ${option > maxValue ? "text-lg text-[#d5cec8]" : option === value ? "snap-center cursor-pointer text-2xl font-bold text-[#87594E]" : "snap-center cursor-pointer text-lg font-semibold text-[#69635F]"}`}
            >
              {String(option).padStart(2, "0")}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PeriodDatePicker({ value, onChange }: { value?: string; onChange: (date: string) => void }) {
  const [today] = useState(() => new Date());
  const [parts, setParts] = useState<DateParts>(() => {
    const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return match
      ? { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) }
      : { year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() };
  });
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  const years = Array.from({ length: currentYear - 1898 }, (_, index) => 1900 + index);
  const months = Array.from({ length: 12 }, (_, index) => index + 1);
  const lastDay = parts.year === currentYear && parts.month === currentMonth
    ? today.getDate()
    : daysInMonth(parts.year, parts.month);
  const days = Array.from({ length: daysInMonth(parts.year, parts.month) }, (_, index) => index + 1);

  function change(next: DateParts) {
    const month = Math.min(next.month, next.year === currentYear ? currentMonth : 12);
    const maxDay = next.year === currentYear && month === currentMonth
      ? today.getDate()
      : daysInMonth(next.year, month);
    const normalized = { year: next.year, month, day: Math.min(next.day, maxDay) };
    setParts(normalized);
    onChange(formatDate(normalized));
  }

  return (
    <div>
      <p className="mb-2 text-base font-bold text-[#5E554E]">Premier jour des dernières règles</p>
      <div className="treat-card relative rounded-3xl px-2.5 py-3 shadow-sm">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-[calc(50%+12px)] h-[44px] -translate-y-1/2 rounded-xl border-y border-border bg-[var(--onboarding-selected,var(--accent))]" />
        <div className="relative flex gap-1">
          <WheelColumn label="Jour" values={days} value={parts.day} maxValue={lastDay} onChange={(day) => change({ ...parts, day })} />
          <WheelColumn label="Mois" values={months} value={parts.month} maxValue={parts.year === currentYear ? currentMonth : 12} onChange={(month) => change({ ...parts, month })} />
          <WheelColumn label="Année" values={years} value={parts.year} maxValue={currentYear} onChange={(year) => change({ ...parts, year })} />
        </div>
      </div>
      <p className="mt-2 text-center text-sm text-[#6B635D]">Fais glisser les nombres vers le haut ou le bas.</p>
    </div>
  );
}
