"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/actions";
import { enter } from "@/app/recepcao/actions";
import { Field, FormMessage } from "@/components/ui/fields";
import { emailField } from "@/components/ui/person-fields";
import { SubmitButton } from "@/components/ui/submit-button";

const empty: FormState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(enter, empty);
  return (
    <form action={action} className="grid gap-4">
      <Field {...emailField} name="email" label="E-mail da equipe" autoComplete="username" required defaultValue={state.values?.email} />
      <Field name="senha" label="Senha" type="password" autoComplete="current-password" required />
      <FormMessage state={state} />
      <SubmitButton pending={pending} waiting="Entrando…" icon="chevronRight" className="min-h-12">Entrar</SubmitButton>
    </form>
  );
}
