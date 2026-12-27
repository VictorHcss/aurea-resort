"use client";

import { useActionState } from "react";
import { sendMessage, type FormState } from "@/app/actions";
import { openSiteChat } from "@/components/chat/site-chat";
import { Field, FormMessage, SelectField, TextArea } from "@/components/ui/fields";
import { Icon } from "@/components/ui/icons";
import { emailField, nameField } from "@/components/ui/person-fields";
import { SubmitButton } from "@/components/ui/submit-button";

const empty: FormState = {};

export function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, empty);
  if (state.sent)
    return (
      <div role="status" className="animate-surgir rounded-painel bg-menta p-6">
        <span className="grid size-11 place-items-center rounded-full bg-mata text-white"><Icon name="check" /></span>
        <h3 className="mt-5 text-3xl">Mensagem enviada</h3>
        <p className="mt-3 text-sm">
          A resposta chega aqui no site, na conversa com o hotel. Ela fica
          guardada neste navegador por 30 dias.
        </p>
        <button type="button" className="botao mt-5" onClick={openSiteChat}>Abrir a conversa</button>
      </div>
    );
  const field = (name: string) => ({
    name,
    defaultValue: state.values?.[name],
    errors: state.errors?.[name],
  });
  return (
    <form action={action} noValidate className="grid gap-4">
      <Field {...nameField} {...field("nome")} label="Nome" required />
      <Field {...emailField} {...field("email")} label="E-mail" required />
      <SelectField
        key={state.values?.assunto}
        name="assunto"
        label="Assunto"
        defaultValue={state.values?.assunto}
        options={["Reservas", "Gastronomia", "Experiências", "Outro assunto"].map((s) => [s, s] as const)}
      />
      <TextArea
        {...field("mensagem")}
        label="Mensagem"
        minLength={10}
        maxLength={1000}
        invalidMessage="Escreva pelo menos 10 caracteres."
        required
      />
      <FormMessage state={state} />
      <SubmitButton pending={pending} waiting="Enviando…" className="justify-self-start">Enviar mensagem</SubmitButton>
    </form>
  );
}
