"use client";

import { useActionState, useRef, useState } from "react";
import { cancelBooking, findBooking, settleBooking, type FormState } from "@/app/actions";
import { Field, FormMessage } from "@/components/ui/fields";
import { SubmitButton } from "@/components/ui/submit-button";
import { emailField } from "@/components/ui/person-fields";

const empty: FormState = {};

export function FindForm() {
  const [state, action, pending] = useActionState(findBooking, empty);
  return (
    <form action={action} className="grid gap-4">
      <Field {...emailField} name="email" label="E-mail da reserva" required defaultValue={state.values?.email} />
      <Field
        name="codigo"
        label="Código da reserva"
        placeholder="AR-7K2M9P"
        invalidMessage="O código tem o formato AR-7K2M9P."
        pattern="\s*[Aa][Rr]-[A-Za-z0-9]{6}\s*"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        className="tracking-wider uppercase placeholder:tracking-wider"
        required
        defaultValue={state.values?.codigo}
      />
      <FormMessage state={state} />
      <SubmitButton pending={pending} waiting="Procurando…" icon="chevronRight" className="min-h-12">
        Abrir minha estadia
      </SubmitButton>
    </form>
  );
}

export function SettleForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(settleBooking, empty);
  return (
    <form action={action} className="grid justify-items-start gap-3">
      <input type="hidden" name="id" value={id} />
      <SubmitButton pending={pending} waiting="Compensando…">Simular compensação</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}

export function CancelForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(cancelBooking, empty);
  const [asking, setAsking] = useState(false);
  const open = useRef<HTMLButtonElement>(null);
  const keep = useRef<HTMLButtonElement>(null);

  return (
    <div>
      <button
        ref={open}
        type="button"
        className="botao botao-claro"
        aria-expanded={asking}
        onClick={() => {
          setAsking(!asking);
          // Espera o painel deixar de ser inerte para poder receber o foco.
          if (!asking) requestAnimationFrame(() => keep.current?.focus({ preventScroll: true }));
        }}
      >
        Cancelar reserva
      </button>
      <div className="abre" data-aberto={asking} inert={!asking}>
        <div>
          <form action={action} className="mt-4 grid gap-3 rounded-controle bg-erro-claro p-4">
            <input type="hidden" name="id" value={id} />
            <p className="text-sm font-medium">Cancelar mesmo? A acomodação volta a ficar disponível para outras pessoas.</p>
            <div className="flex flex-wrap gap-2.5">
              <SubmitButton pending={pending} waiting="Cancelando…" className="border-erro bg-erro hover:bg-[#6f221e]">
                Sim, cancelar
              </SubmitButton>
              <button
                ref={keep}
                type="button"
                className="botao botao-claro"
                onClick={() => {
                  setAsking(false);
                  open.current?.focus();
                }}
              >
                Manter reserva
              </button>
            </div>
            <FormMessage state={state} />
          </form>
        </div>
      </div>
    </div>
  );
}
