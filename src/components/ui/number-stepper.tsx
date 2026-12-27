"use client";

import { useState } from "react";
import { Icon } from "./icons";

/** Quantidade pequena com botões de menos e mais. Envia um input escondido. */
export function NumberStepper({
  name,
  label,
  min = 1,
  max,
  initial,
  unit,
}: {
  name: string;
  label: string;
  min?: number;
  max: number;
  initial: number;
  unit: readonly [one: string, many: string];
}) {
  const [value, setValue] = useState(Math.min(max, Math.max(min, initial)));
  const button =
    "grid size-11 place-items-center rounded-full border border-linha text-mata transition duration-200 hover:border-mata hover:bg-menta active:scale-95 aria-disabled:cursor-not-allowed aria-disabled:opacity-35";
  const step = (amount: number) => setValue(Math.min(max, Math.max(min, value + amount)));
  return (
    <div role="group" aria-label={label} className="campo flex items-center justify-between gap-3 py-2 pr-2.5 pl-3.5">
      <input type="hidden" name={name} value={value} />
      <div>
        <span className="block text-[0.6875rem] leading-[1.4] font-semibold tracking-[0.1em] text-mata uppercase">{label}</span>
        <span aria-live="polite" className="font-medium">
          <span key={value} className="inline-block animate-surgir tabular-nums [animation-duration:240ms]">{value}</span>{" "}
          {value === 1 ? unit[0] : unit[1]}
        </span>
      </div>
      <div className="flex gap-2">
        {/* aria-disabled mantém o foco no botão quando ele chega ao limite. */}
        <button type="button" className={button} aria-label={`Diminuir ${unit[1]}`} aria-disabled={value === min} onClick={() => step(-1)}>
          <Icon name="minus" />
        </button>
        <button type="button" className={button} aria-label={`Aumentar ${unit[1]}`} aria-disabled={value === max} onClick={() => step(1)}>
          <Icon name="plus" />
        </button>
      </div>
    </div>
  );
}
