import type { FormState } from "@/app/actions";

const labelClass = "rotulo block text-[0.6875rem] text-mata";

export function Field({
  name,
  label,
  error,
  ...props
}: { name: string; label: string; error?: string } & Omit<React.ComponentProps<"input">, "name">) {
  return (
    <div>
      <label className="campo">
        <span className={labelClass}>{label}</span>
        <input {...props} name={name} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-erro` : undefined} />
      </label>
      <FieldError name={name} error={error} />
    </div>
  );
}

export function TextArea({
  name,
  label,
  error,
  ...props
}: { name: string; label: string; error?: string } & Omit<React.ComponentProps<"textarea">, "name">) {
  return (
    <div>
      <label className="campo">
        <span className={labelClass}>{label}</span>
        <textarea rows={3} {...props} name={name} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-erro` : undefined} />
      </label>
      <FieldError name={name} error={error} />
    </div>
  );
}

export function SelectField({
  label,
  options,
  ...props
}: { label: string; options: (readonly [value: string, text: string])[] } & React.ComponentProps<"select">) {
  return (
    <label className="campo">
      <span className={labelClass}>{label}</span>
      <select {...props}>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>
  );
}

function FieldError({ name, error }: { name: string; error?: string }) {
  if (!error) return null;
  return <p id={`${name}-erro`} className="mt-1.5 text-sm font-medium text-erro">{error}</p>;
}

export function FormMessage({ state }: { state: FormState }) {
  return (
    <p role="status" className="bg-erro-claro p-3 text-sm font-medium text-erro empty:hidden">
      {state.message}
    </p>
  );
}
