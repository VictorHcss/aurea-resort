"use client";

import { useState } from "react";
import { Choice } from "@/components/ui/choice";
import { tasting, type Pairing } from "@/content/menu";
import { formatBRL } from "@/lib/pricing";

const pairings = Object.keys(tasting.pairings) as Pairing[];

/** Menu degustação: a harmonização escolhida muda as bebidas e o valor. */
export function TastingMenu() {
  const [pairing, setPairing] = useState<Pairing>("vinhos");
  const total = tasting.priceCents + tasting.pairings[pairing].extraCents;
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:gap-14">
      <ol>
        {tasting.steps.map((step, i) => {
          const drink = pairing === "vinhos" ? step.wine : pairing === "semAlcool" ? step.soft : "";
          return (
            <li key={step.name} className="relative grid grid-cols-[2.5rem_1fr] gap-5 pb-8 last:pb-0">
              {i < tasting.steps.length - 1 && <span aria-hidden="true" className="absolute top-10 bottom-0 left-5 w-px bg-ouro/50" />}
              <span aria-hidden="true" className="grid size-10 place-items-center rounded-full border border-ouro bg-white font-titulo text-xl leading-none text-mata lining-nums">
                {i + 1}
              </span>
              <div className="pt-1">
                <h3 className="text-[1.75rem]">{step.name}</h3>
                <p className="mt-1.5 text-suave">{step.text}</p>
                {drink && (
                  <p key={drink} className="mt-1.5 animate-surgir text-sm font-semibold text-mata">
                    <span className="sr-only">Harmonização: </span>{drink}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <div className="painel self-start p-5.5 md:p-6 lg:sticky lg:top-6">
        <fieldset className="grid gap-2.5">
          <legend className="mb-3 text-sm font-semibold text-mata">Harmonização</legend>
          {pairings.map((key) => (
            <Choice
              key={key}
              name="harmonizacao"
              value={key}
              checked={key === pairing}
              onChange={() => setPairing(key)}
              title={tasting.pairings[key].label}
              hint={tasting.pairings[key].hint}
            />
          ))}
        </fieldset>
        <p className="mt-6 text-sm text-suave">Por pessoa</p>
        <p aria-live="polite" className="font-titulo text-[2.75rem] leading-tight text-mata lining-nums">{formatBRL(total)}</p>
        <p className="mt-3 text-sm text-suave">
          Servido no jantar, para a mesa toda. Leva peixe, leite, ovos e glúten. Avise sobre restrições com um dia de antecedência.
        </p>
      </div>
    </div>
  );
}
