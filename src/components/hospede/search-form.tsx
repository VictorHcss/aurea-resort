"use client";

import Form from "next/form";
import { useState, useSyncExternalStore } from "react";
import { useFormStatus } from "react-dom";
import { NumberStepper } from "@/components/ui/number-stepper";
import { SubmitButton } from "@/components/ui/submit-button";
import type { StayRange } from "@/lib/calendar";
import { addDays, isIsoDate, todayAtResort } from "@/lib/dates";
import { MAX_GUESTS, MIN_NIGHTS } from "@/lib/stay";
import { StayDates } from "./stay-dates";

const subscribe = () => () => {};

function Submit() {
  const { pending } = useFormStatus();
  return (
    <SubmitButton pending={pending} waiting="Consultando…" icon="chevronRight" className="sm:justify-self-start">
      Consultar disponibilidade
    </SubmitButton>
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
  const [chosen, setChosen] = useState<StayRange>();

  const asked = (value?: string) => (value && isIsoDate(value) ? value : undefined);
  const entrada = asked(initial.entrada) ?? (today && addDays(today, 21));
  const saida = asked(initial.saida) ?? (entrada && addDays(entrada, MIN_NIGHTS + 1));

  return (
    <Form action="/reservar" className="grid gap-4">
      {suite && <input type="hidden" name="suite" value={suite} />}
      <StayDates range={chosen ?? { entrada, saida }} onChange={setChosen} today={today} />
      <NumberStepper
        name="hospedes"
        label="Hóspedes"
        max={maxGuests}
        initial={Number(initial.hospedes) || 2}
        unit={["hóspede", "hóspedes"]}
      />
      <p className="text-[0.8125rem] text-suave">
        Check-in a partir das 15h · Check-out até as 12h.
      </p>
      <Submit />
    </Form>
  );
}
