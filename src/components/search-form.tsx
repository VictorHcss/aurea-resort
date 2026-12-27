"use client";

import Form from "next/form";
import { useState, useSyncExternalStore } from "react";
import { useFormStatus } from "react-dom";
import { addDays, isIsoDate, todayAtResort } from "@/lib/dates";
import { MAX_GUESTS, MIN_NIGHTS } from "@/lib/stay";
import { Field, SelectField } from "./fields";

const subscribe = () => () => {};

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="botao justify-self-start" disabled={pending}>
      {pending ? "Consultando…" : "Consultar disponibilidade"}
    </button>
  );
}

export function SearchForm({
  suite,
  maxGuests = MAX_GUESTS,
  initial = {},
}: {
  suite?: string;
  maxGuests?: number;
  initial?: { entrada?: string; saida?: string; hospedes?: string };
}) {
  // A data de hoje só existe no navegador; o HTML estático sai sem ela.
  const today = useSyncExternalStore(subscribe, todayAtResort, () => "");
  const [chosenIn, setIn] = useState(initial.entrada);
  const [chosenOut, setOut] = useState(initial.saida);

  const entrada = chosenIn ?? (today && addDays(today, 21));
  const minOut = isIsoDate(entrada) ? addDays(entrada, MIN_NIGHTS) : "";
  const saida = chosenOut ?? (minOut && addDays(minOut, 1));

  return (
    <Form action="/reservar" className="grid gap-4">
      {suite && <input type="hidden" name="suite" value={suite} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          type="date"
          name="entrada"
          label="Check-in"
          required
          min={today}
          value={entrada}
          onChange={(event) => {
            const next = event.target.value;
            setIn(next);
            if (isIsoDate(next) && saida < addDays(next, MIN_NIGHTS))
              setOut(addDays(next, MIN_NIGHTS));
          }}
        />
        <Field
          type="date"
          name="saida"
          label="Check-out"
          required
          min={minOut}
          value={saida}
          onChange={(event) => setOut(event.target.value)}
        />
      </div>
      <SelectField
        name="hospedes"
        label="Hóspedes"
        defaultValue={initial.hospedes ?? "2"}
        options={Array.from({ length: maxGuests }, (_, i) => [
          String(i + 1),
          i === 0 ? "1 hóspede" : `${i + 1} hóspedes`,
        ] as const)}
      />
      <p className="bg-areia p-3 text-[0.8125rem] font-medium">
        Check-in a partir das 15h · Check-out até as 12h.
      </p>
      <Submit />
    </Form>
  );
}
