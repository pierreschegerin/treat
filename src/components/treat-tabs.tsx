"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type Category<Id extends string> = { id: Id; label: string; icon: string };

export function TreatTabs<Id extends string>({
  label,
  categories,
  defaultValue,
  children,
  className,
  columnsClassName = "grid-cols-2",
}: {
  label: string;
  categories: readonly Category<Id>[];
  defaultValue: Id;
  children: (id: Id) => ReactNode;
  className?: string;
  columnsClassName?: string;
}) {
  const [selection, setSelection] = useState({ id: defaultValue, direction: 0 });

  function changeCategory(value: unknown) {
    const index = categories.findIndex(({ id }) => id === value);
    if (index < 0) return;
    setSelection((previous) => {
      if (previous.id === value) return previous;
      const previousIndex = categories.findIndex(({ id }) => id === previous.id);
      return { id: categories[index].id, direction: Math.sign(index - previousIndex) };
    });
  }

  return (
    <Tabs value={selection.id} onValueChange={changeCategory} className={className}>
      <TabsList aria-label={label} className={cn("treat-menu grid w-full items-stretch gap-1 rounded-2xl border-2 border-b-4 border-[#e4d6ca] bg-button-surface p-1.5", columnsClassName)}>
        {categories.map(({ id, label, icon }) => (
          <TabsTrigger key={id} value={id} className="treat-menu-tab treat-press h-auto min-h-16 flex-col gap-1 rounded-xl border-2 border-b-4 bg-button-surface px-0 py-1.5 text-center text-[#65534b] after:hidden data-active:border-[#e0b8aa] data-active:bg-button-surface data-active:text-[#793e3a]">
            <span className="text-lg leading-5" aria-hidden="true">{icon}</span>
            <span className="max-w-full whitespace-normal">{label}</span>
          </TabsTrigger>
        ))}
      </TabsList>
      {categories.map(({ id }) => (
        <TabsContent key={id} value={id} className="treat-panel pt-2">
          <div className={id === selection.id && selection.direction ? "treat-panel-enter" : undefined} style={{ "--treat-slide": `${selection.direction * 18}px` } as CSSProperties}>
            {children(id)}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
