"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { CalendarDays, ChevronRight, ShoppingBasket } from "lucide-react";
import { Topbar } from "@/components/topbar";
import { PageHeading } from "@/components/page-heading";
import { GroceryCheckboxes } from "@/components/interaction-panels";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { mealPlan, groceryList, recipes } from "@/lib/mock-data";
import { usePlannedRecipes } from "@/lib/planned-recipes";

const subscribeToLocation = (onChange: () => void) => {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
};

function getInitialTab() {
  return new URLSearchParams(window.location.search).get("tab") === "courses" ? "courses" : "plan";
}

export default function MealPlanPage() {
  const defaultTab = useSyncExternalStore(subscribeToLocation, getInitialTab, () => "plan");
  const [tab, setTab] = useState<string>();
  const planned = usePlannedRecipes();
  const addedRecipes = recipes.filter(({ id }) => planned.includes(id));
  const groceries = [...new Set([...groceryList, ...addedRecipes.flatMap(({ ingredients }) => ingredients)])];

  return (
    <div>
      <Topbar title="Mon planning" subtitle="Un repère, jamais une obligation" back="/nutrition" />
      <PageHeading eyebrow="Mon organisation" title="Des idées pour la semaine" description="À piocher selon ton énergie et tes envies. Tu peux changer d’avis." />
      <div className="px-5">
        <Tabs value={tab ?? defaultTab} onValueChange={setTab}>
          <TabsList className="mb-5 grid h-11 w-full grid-cols-2 rounded-2xl bg-cream-shade p-1">
            <TabsTrigger value="plan" className="rounded-xl text-xs">Mon plan</TabsTrigger>
            <TabsTrigger value="courses" className="rounded-xl text-xs">Liste de courses</TabsTrigger>
          </TabsList>
          <TabsContent value="plan" className="flex flex-col gap-3">
            {addedRecipes.length > 0 && (
              <section aria-labelledby="planned-recipes-title" className="treat-card flex flex-col gap-2 p-4">
                <h2 id="planned-recipes-title" className="text-sm font-bold">Mes recettes ajoutées</h2>
                {addedRecipes.map(({ id, title }) => (
                  <Link key={id} href={`/recettes/${id}`} className="treat-choice flex min-h-11 items-center justify-between gap-2 px-3 text-sm font-bold">
                    {title}<ChevronRight size={16} aria-hidden="true"/>
                  </Link>
                ))}
              </section>
            )}
            <p className="flex items-center gap-2 text-xs text-muted-foreground"><CalendarDays size={15} aria-hidden="true"/> Idées pour la semaine</p>
            {mealPlan.map(({ day, meals }) => (
              <Card key={day} className="rounded-3xl border-border bg-card">
                <CardContent className="p-4">
                  <h2 className="mb-3 text-sm font-semibold">{day}</h2>
                  <ul className="flex flex-col gap-2">
                    {meals.map((meal, index) => (
                      <li key={meal} className="rounded-xl bg-muted p-3 text-xs text-muted-foreground">
                        <span className="mr-2 font-bold text-foreground">{["Matin", "Midi", "Soir"][index]}</span>{meal}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
          <TabsContent value="courses">
            <p className="mb-4 flex items-center gap-2 text-xs text-muted-foreground"><ShoppingBasket size={15} aria-hidden="true"/> Coche au fil de tes courses</p>
            <GroceryCheckboxes items={groceries} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
