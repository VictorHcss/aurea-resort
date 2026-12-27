"use client";

import { useState } from "react";
import type { FormState } from "@/app/actions";
import { Icon } from "./icons";

type Common = {
  name: string;
  label: string;
  /** Erros vindos do servidor ou da validação do formulário. */
  errors?: string[];
  /** Texto para quando o próprio navegador recusa o valor. */
  invalidMessage?: string;
};

type Control = HTMLInputElement | HTMLTextAreaElement;

const complaint = (el: Control, invalidMessage = "Confira este campo.") =>
  el.validity.valid ? undefined : el.validity.valueMissing ? "Preencha este campo." : invalidMessage;

/**
 * Um só comportamento de erro para todos os campos: avisa ao sair do campo ou
 * ao enviar, e some assim que o valor é corrigido.
 */
function useFieldError({ errors, invalidMessage }: Pick<Common, "errors" | "invalidMessage">) {
  const [own, setOwn] = useState<string>();
  const [seen, setSeen] = useState<string[]>();
  return {
    error: own ?? (errors === seen ? undefined : errors?.[0]),
    onBlur(el: Control) {
      if (el.value) setOwn(complaint(el, invalidMessage));
    },
    onChange(el: Control) {
      setSeen(errors);
      if (own) setOwn(complaint(el, invalidMessage));
    },
    onInvalid(event: React.InvalidEvent<Control>) {
      // Troca o balão do navegador pela mensagem do campo.
      event.preventDefault();
      const el = event.currentTarget;
      setOwn(complaint(el, invalidMessage));
      if (el.form?.querySelector(":is(input, textarea, select):invalid") === el) el.focus();
    },
  };
}

export function Field({
  label,
  errors,
  invalidMessage,
  placeholder = " ",
  onChange,
  ...props
}: Common & Omit<React.ComponentProps<"input">, "name">) {
  const field = useFieldError({ errors, invalidMessage });
  const { name } = props;
  return (
    <div>
      <label className="campo">
        <span className="campo-rotulo">{label}</span>
        <input
          {...props}
          placeholder={placeholder}
          aria-invalid={Boolean(field.error)}
          aria-describedby={field.error ? `${name}-erro` : undefined}
          onInvalid={field.onInvalid}
          onBlur={(event) => field.onBlur(event.currentTarget)}
          onChange={(event) => {
            field.onChange(event.currentTarget);
            onChange?.(event);
          }}
        />
        <Icon name="check" className="campo-visto" />
      </label>
      <FieldError name={name} error={field.error} />
    </div>
  );
}

export function TextArea({
  label,
  errors,
  invalidMessage,
  placeholder = " ",
  maxLength,
  onChange,
  ...props
}: Common & Omit<React.ComponentProps<"textarea">, "name">) {
  const field = useFieldError({ errors, invalidMessage });
  const { name } = props;
  const [length, setLength] = useState(String(props.value ?? props.defaultValue ?? "").length);
  return (
    <div>
      <label className="campo">
        <span className="campo-rotulo">{label}</span>
        <textarea
          {...props}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-invalid={Boolean(field.error)}
          aria-describedby={field.error ? `${name}-erro` : undefined}
          onInvalid={field.onInvalid}
          onBlur={(event) => field.onBlur(event.currentTarget)}
          onChange={(event) => {
            field.onChange(event.currentTarget);
            setLength(event.currentTarget.value.length);
            onChange?.(event);
          }}
        />
        <Icon name="check" className="campo-visto" />
      </label>
      <div className="flex justify-between gap-4">
        <FieldError name={name} error={field.error} />
        {maxLength && (
          <p
            aria-hidden="true"
            className={`mt-1.5 ml-auto text-xs tabular-nums transition-colors ${length > maxLength * 0.9 ? "font-semibold text-aviso" : "text-suave"}`}
          >
            {length}/{maxLength}
          </p>
        )}
      </div>
    </div>
  );
}

export function SelectField({
  label,
  options,
  ...props
}: { label: string; options: (readonly [value: string, text: string])[] } & React.ComponentProps<"select">) {
  return (
    <label className="campo group">
      <span className="campo-rotulo">{label}</span>
      <select {...props}>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
      <Icon
        name="chevronDown"
        className="pointer-events-none absolute top-5 right-3 text-mata transition-transform duration-200 group-hover:translate-y-0.5"
      />
    </label>
  );
}

function FieldError({ name, error }: { name: string; error?: string }) {
  return (
    <div className="abre" data-aberto={Boolean(error)}>
      <div aria-live="polite">
        {error && (
          <p id={`${name}-erro`} className="pt-1.5 text-sm font-medium text-erro">{error}</p>
        )}
      </div>
    </div>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  return (
    <p
      role="status"
      className="animate-surgir rounded-controle bg-erro-claro p-3 text-sm font-medium text-erro empty:hidden"
    >
      {state.message}
    </p>
  );
}
