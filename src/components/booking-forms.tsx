"use client";

import { useActionState, useState } from "react";
import { cancelBooking, findBooking, settleBooking, type FormState } from "@/app/actions";
import { Field, FormMessage } from "./fields";

const empty: FormState = {};

export function FindForm() {
  const [state, action, pending] = useActionState(findBooking, empty);
  return (
    <form action={action} className="grid gap-4">
      <Field name="email" label="E-mail da reserva" type="email" autoComplete="email" required defaultValue={state.values?.email} />
      <Field name="codigo" label="Código da reserva" placeholder="AR-7K2M9P" autoComplete="off" required defaultValue={state.values?.codigo} />
      <FormMessage state={state} />
      <button type="submit" className="botao justify-self-start" disabled={pending}>
        {pending ? "Procurando…" : "Abrir minha estadia"}
      </button>
    </form>
  );
}

export function SettleForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(settleBooking, empty);
  return (
    <form action={action} className="grid justify-items-start gap-3">
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="botao" disabled={pending}>
        {pending ? "Compensando…" : "Simular compensação"}
      </button>
      <FormMessage state={state} />
    </form>
  );
}

export function CancelForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(cancelBooking, empty);
  const [asking, setAsking] = useState(false);

  if (!asking)
    return (
      <button type="button" className="botao botao-claro" onClick={() => setAsking(true)}>
        Cancelar reserva
      </button>
    );
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="id" value={id} />
      <p className="text-sm font-medium">Cancelar mesmo? A acomodação volta a ficar disponível para outras pessoas.</p>
      <div className="flex flex-wrap gap-2.5">
        <button type="submit" disabled={pending} className="botao border-erro bg-erro hover:bg-[#6f221e]">
          {pending ? "Cancelando…" : "Sim, cancelar"}
        </button>
        <button type="button" className="botao botao-claro" onClick={() => setAsking(false)}>
          Manter reserva
        </button>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
