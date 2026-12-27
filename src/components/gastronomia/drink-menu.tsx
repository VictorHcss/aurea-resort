"use client";

import { useState } from "react";
import { Chip } from "@/components/ui/chip";
import { Rating } from "@/components/ui/rating";
import { drinks, flavors, glasses, strengths, type Drink, type Flavor } from "@/content/menu";
import { findDrinks, isFavorite, type Taste } from "@/lib/menu";
import { formatBRL } from "@/lib/pricing";
import { Glass } from "./glass";

const tastes: [Taste, string][] = [
  ["todos", "Todos"],
  ...(Object.keys(flavors) as Flavor[]).map((key): [Taste, string] => [key, flavors[key]]),
  ["semAlcool", "Sem álcool"],
];

/** Carta do Bruma, escolhida pelo sabor. */
export function DrinkMenu() {
  const [taste, setTaste] = useState<Taste>("todos");
  const found = findDrinks(drinks, taste);
  return (
    <>
      <div role="group" aria-label="Sabores" className="flex flex-wrap gap-2">
        {tastes.map(([key, label]) => (
          <Chip key={key} pressed={key === taste} onClick={() => setTaste(key)}>{label}</Chip>
        ))}
      </div>
      <p role="status" className="rotulo mt-6 text-ouro-claro">{found.length} drinks</p>
      <ul key={taste} className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {found.map((drink, i) => <DrinkCard key={drink.name} drink={drink} delay={i * 45} />)}
      </ul>
    </>
  );
}

function DrinkCard({ drink, delay }: { drink: Drink; delay: number }) {
  return (
    <li
      style={{ animationDelay: `${delay}ms` }}
      className="group flex animate-surgir flex-col rounded-painel border border-white/15 bg-white/5 p-5 transition-colors duration-300 hover:border-ouro-claro/60 md:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <Glass shape={drink.glass} tint={drink.tint} />
        <p className="font-semibold whitespace-nowrap text-ouro-claro">{formatBRL(drink.priceCents)}</p>
      </div>
      <h3 className="mt-5 text-[1.875rem] text-white">{drink.name}</h3>
      <p className="mt-2 mb-4 text-sm text-white/80">{drink.text}</p>
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2">
        <Rating rating={drink.rating} reviews={drink.reviews} />
        {isFavorite(drink) && (
          <span className="rounded-full border border-ouro-claro/60 px-2.5 py-1 text-xs font-semibold text-ouro-claro">Favorito</span>
        )}
      </div>
      <dl className="mt-4 grid gap-2 border-t border-white/15 pt-4 text-[0.8125rem]">
        <Fact term="Intensidade">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="flex gap-1">
              {[1, 2, 3].map((level) => (
                <span key={level} className={`h-1 w-4 rounded-full ${level <= drink.strength ? "bg-ouro-claro" : "bg-white/20"}`} />
              ))}
            </span>
            {strengths[drink.strength]}
          </span>
        </Fact>
        <Fact term="Serviço">{glasses[drink.glass]}</Fact>
        <Fact term="Botânicos">{drink.botanicals}</Fact>
      </dl>
    </li>
  );
}

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-white/70">{term}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}
