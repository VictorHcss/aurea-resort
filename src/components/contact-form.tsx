"use client";

import { useActionState } from "react";
import { sendMessage, type FormState } from "@/app/actions";
import { Field, FormMessage, SelectField, TextArea } from "./fields";

const empty: FormState = {};

export function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, empty);
  if (state.sent)
    return (
      <div role="status" className="bg-menta p-6">
        <h3 className="text-3xl">Mensagem registrada</h3>
        <p className="mt-3 text-sm">
          Obrigado pelo contato. Como o Áurea é um projeto demonstrativo, a
          mensagem fica guardada no sistema, mas ninguém vai responder.
        </p>
      </div>
    );
  const field = (name: string) => ({
    name,
    defaultValue: state.values?.[name],
    error: state.errors?.[name]?.[0],
  });
  return (
    <form action={action} noValidate className="grid gap-4">
      <Field {...field("nome")} label="Nome" autoComplete="name" required />
      <Field {...field("email")} label="E-mail" type="email" autoComplete="email" required />
      <SelectField
        key={state.values?.assunto}
        name="assunto"
        label="Assunto"
        defaultValue={state.values?.assunto}
        options={["Reservas", "Gastronomia", "Experiências", "Outro assunto"].map((s) => [s, s] as const)}
      />
      <TextArea {...field("mensagem")} label="Mensagem" maxLength={1000} required />
      <FormMessage state={state} />
      <button type="submit" className="botao justify-self-start" disabled={pending}>
        {pending ? "Enviando…" : "Enviar mensagem"}
      </button>
    </form>
  );
}
