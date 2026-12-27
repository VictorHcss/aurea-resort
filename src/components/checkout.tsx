"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { z } from "zod";
import { book, type FormState } from "@/app/actions";
import type { Suite } from "@/content/suites";
import { formatNumericDate } from "@/lib/dates";
import { guestSchema, paymentMethods, type Payment, type Stay } from "@/lib/stay";
import { BookingSteps } from "./booking-steps";
import { Field, FormMessage, TextArea } from "./fields";
import { guestsLabel, StayAside } from "./stay-aside";

const empty: FormState = {};

const outcomes = [
  ["aprovado", "Aprovado", "A reserva é confirmada na hora."],
  ["pendente", "Pendente", "A unidade fica guardada até a compensação."],
  ["recusado", "Recusado", "Nada é reservado, e você tenta de novo."],
] as const;

/** Etapas 3 a 5. Os dados do hóspede ficam só na memória, nunca no endereço. */
export function Checkout({ suite, stay }: { suite: Suite; stay: Stay }) {
  const [step, setStep] = useState<3 | 4 | 5>(3);
  const [guest, setGuest] = useState({ nome: "", email: "", observacoes: "" });
  const [errors, setErrors] = useState<FormState["errors"]>();
  const [payment, setPayment] = useState<Payment>({ pagamento: "credito", cenario: "aprovado" });
  const [state, action, pending] = useActionState(book, empty);
  const [reviewed, setReviewed] = useState<FormState>();
  const heading = useRef<HTMLHeadingElement>(null);
  const declined = Boolean(state.declined) && reviewed !== state;
  const view = pending ? "processando" : declined ? "recusado" : step;
  const lastView = useRef(view);

  // A cada etapa o foco vai para o título, para leitores de tela e teclado.
  useEffect(() => {
    if (lastView.current === view) return;
    lastView.current = view;
    heading.current?.focus();
    window.scrollTo({ top: 0 });
  }, [view]);

  const title = (text: string) => (
    <h1 ref={heading} tabIndex={-1} className="mt-4 text-[2.6875rem] outline-none lg:text-[3.5rem]">{text}</h1>
  );
  const field = (name: keyof typeof guest) => ({
    name,
    value: guest[name],
    error: errors?.[name]?.[0],
    onChange: (event: { target: { value: string } }) => {
      setGuest({ ...guest, [name]: event.target.value });
      setErrors({ ...errors, [name]: undefined });
    },
  });

  function saveGuest(event: React.FormEvent) {
    event.preventDefault();
    const parsed = guestSchema.safeParse({ ...guest, suite: suite.slug });
    setErrors(parsed.success ? undefined : z.flattenError(parsed.error).fieldErrors);
    if (parsed.success) setStep(5);
  }

  return (
    <>
      <BookingSteps current={step} />
      <div className="grid gap-5 lg:grid-cols-[1fr_24rem]">
        <section className="self-start bg-white p-5.5 md:p-7">
          {view === "processando" ? (
            <div aria-live="polite">
              <p className="rotulo text-mata">Pagamento demonstrativo</p>
              {title("Processando")}
              <p className="mt-4 text-suave">Estamos simulando a resposta do pagamento.</p>
            </div>
          ) : view === "recusado" ? (
            <>
              <p className="rotulo inline-block rounded-sm bg-erro-claro px-3 py-2 text-erro">Não autorizado</p>
              {title("Pagamento recusado")}
              <p className="mt-4 max-w-[46ch] text-suave">
                Este pagamento fictício não foi autorizado, e nada foi reservado.
                Você pode tentar de novo com outro cenário.
              </p>
              <button type="button" className="botao mt-6" onClick={() => setReviewed(state)}>
                Revisar forma de pagamento
              </button>
            </>
          ) : view === 3 ? (
            <>
              <p className="rotulo text-mata">Etapa 03 / Resumo</p>
              {title("Confira antes de continuar")}
              <p className="mt-4 text-suave">Revise a acomodação, as datas e o valor total.</p>
              <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                {[
                  ["Acomodação", suite.name],
                  ["Hóspedes", guestsLabel(stay.hospedes)],
                  ["Check-in", formatNumericDate(stay.entrada)],
                  ["Check-out", formatNumericDate(stay.saida)],
                ].map(([term, value]) => (
                  <div key={term} className="border border-linha px-3.5 py-3">
                    <dt className="rotulo text-[0.6875rem] text-mata">{term}</dt>
                    <dd className="mt-1 font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 bg-areia p-3 text-[0.8125rem] font-medium">
                Cancelamento sem custo até 7 dias antes do check-in.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button type="button" className="botao" onClick={() => setStep(4)}>Continuar para meus dados</button>
                <Link href={{ pathname: "/reservar", query: stay }} className="botao botao-claro">Trocar acomodação</Link>
              </div>
            </>
          ) : view === 4 ? (
            <form onSubmit={saveGuest} noValidate>
              <p className="rotulo text-mata">Etapa 04 / Responsável</p>
              {title("Seus dados para a reserva")}
              <p className="mt-4 text-suave">
                Este é um projeto demonstrativo: use um nome e um e-mail inventados, se preferir.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <Field {...field("nome")} label="Nome completo" autoComplete="name" required />
                <Field {...field("email")} label="E-mail" type="email" autoComplete="email" required />
                <div className="sm:col-span-2">
                  <TextArea {...field("observacoes")} label="Algum pedido? (opcional)" maxLength={500} />
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button type="submit" className="botao">Continuar para pagamento</button>
                <button type="button" className="botao botao-claro" onClick={() => setStep(3)}>Voltar</button>
              </div>
            </form>
          ) : (
            <form action={action}>
              {Object.entries({ ...stay, ...guest, suite: suite.slug }).map(([name, value]) => (
                <input key={name} type="hidden" name={name} value={value} />
              ))}
              <p className="rotulo text-mata">Etapa 05 / Pagamento</p>
              {title("Como prefere pagar?")}
              <p className="mt-4 text-suave">
                Pagamento simulado. Nada é cobrado e nenhum dado de cartão é pedido.
              </p>
              <fieldset className="mt-6">
                <legend className="rotulo text-[0.6875rem] text-mata">Forma de pagamento</legend>
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                  {(Object.keys(paymentMethods) as Payment["pagamento"][]).map((method) => (
                    <Choice key={method} name="pagamento" value={method} checked={payment.pagamento === method} onChange={() => setPayment({ ...payment, pagamento: method })}>
                      {paymentMethods[method]}
                    </Choice>
                  ))}
                </div>
              </fieldset>
              <fieldset className="mt-6">
                <legend className="rotulo text-[0.6875rem] text-mata">Resultado a simular</legend>
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                  {outcomes.map(([value, label, hint]) => (
                    <Choice key={value} name="cenario" value={value} checked={payment.cenario === value} onChange={() => setPayment({ ...payment, cenario: value })}>
                      {label}
                      <span className="mt-1 block text-[0.8125rem] font-normal text-suave">{hint}</span>
                    </Choice>
                  ))}
                </div>
              </fieldset>
              <div className="mt-6 grid gap-4">
                <FormMessage state={state} />
                <div className="flex flex-wrap gap-2.5">
                  <button type="submit" className="botao">Concluir reserva</button>
                  <button type="button" className="botao botao-claro" onClick={() => setStep(4)}>Voltar</button>
                </div>
              </div>
            </form>
          )}
        </section>
        <StayAside suite={suite} stay={stay} />
      </div>
    </>
  );
}

function Choice({ children, ...props }: React.ComponentProps<"input">) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 border border-linha p-3.5 text-sm font-semibold has-checked:border-mata has-checked:bg-menta has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-mata">
      <input type="radio" {...props} className="mt-0.5 size-4 shrink-0 accent-mata outline-none" />
      <span>{children}</span>
    </label>
  );
}
