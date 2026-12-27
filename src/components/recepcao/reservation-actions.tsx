"use client";

import { useActionState, useState } from "react";
import type { FormState } from "@/app/actions";
import { changeReservation } from "@/app/recepcao/actions";
import { Spinner } from "@/components/ui/submit-button";
import type { Operation } from "@/lib/reservation-view";

const labels: Record<Operation, string> = {
  compensar: "Confirmar pagamento",
  checkin: "Fazer check-in",
  checkout: "Fazer check-out",
  desfazer: "Desfazer último registro",
  cancelar: "Cancelar reserva",
};

const empty: FormState = {};

/** Botões do que pode ser feito agora com uma reserva. */
export function ReservationActions({
  id,
  guest,
  operations,
}: {
  id: string;
  guest: string;
  operations: Operation[];
}) {
  const [state, action, pending] = useActionState(changeReservation, empty);
  const [clicked, setClicked] = useState<Operation>();
  const [asking, setAsking] = useState(false);
  const confirming = asking && operations.includes("cancelar");

  const button = (operation: Operation, style: string, text = labels[operation]) => (
    <button
      key={operation}
      type="submit"
      name="operacao"
      value={operation}
      disabled={pending}
      className={`botao ${style}`}
      aria-label={`${text}, ${guest}`}
      onClick={() => setClicked(operation)}
    >
      {pending && clicked === operation && <Spinner />}
      {text}
    </button>
  );

  return (
    <form action={action} className="grid gap-2.5">
      <input type="hidden" name="id" value={id} />
      {confirming ? (
        <div className="grid gap-3 rounded-controle bg-erro-claro p-4">
          <p className="text-sm font-medium">Cancelar a reserva de {guest}? A unidade volta a ficar disponível, e isso não pode ser desfeito.</p>
          <div className="flex flex-wrap gap-2.5">
            {button("cancelar", "border-erro bg-erro hover:bg-[#6f221e]", "Sim, cancelar")}
            <button type="button" autoFocus className="botao botao-claro" onClick={() => setAsking(false)}>Manter reserva</button>
          </div>
        </div>
      ) : (
        operations.length > 0 && (
          <div className="flex flex-wrap gap-2.5">
            {operations.map((operation, i) =>
              operation === "cancelar" ? (
                <button key={operation} type="button" disabled={pending} className="botao botao-claro" aria-label={`${labels.cancelar}, ${guest}`} onClick={() => setAsking(true)}>
                  {labels.cancelar}
                </button>
              ) : (
                button(operation, i || operation === "desfazer" ? "botao-claro" : "")
              ),
            )}
          </div>
        )
      )}
      <p role="status" className={`text-sm font-medium empty:hidden ${state.sent ? "text-mata" : "text-erro"}`}>
        {!pending && state.message}
      </p>
    </form>
  );
}
