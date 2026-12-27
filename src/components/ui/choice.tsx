/** Opção de rádio em cartão, com o ponto que cresce ao ser escolhido. */
export function Choice({
  title,
  hint,
  ...props
}: { title: string; hint?: string } & Omit<React.ComponentProps<"input">, "title" | "type">) {
  return (
    <label className="group flex cursor-pointer items-start gap-3 rounded-controle border border-linha bg-white p-3.5 text-sm transition duration-200 hover:border-mata/50 has-checked:border-mata has-checked:bg-menta has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-mata">
      <input type="radio" {...props} className="sr-only" />
      <span
        aria-hidden="true"
        className="mt-px grid size-4.5 shrink-0 place-items-center rounded-full border border-suave bg-white transition-colors duration-200 group-has-checked:border-mata"
      >
        <span className="size-2.5 scale-0 rounded-full bg-mata transition-transform duration-200 ease-suave group-has-checked:scale-100" />
      </span>
      <span>
        <span className="block font-semibold">{title}</span>
        {hint && <span className="mt-1 block text-[0.8125rem] text-suave">{hint}</span>}
      </span>
    </label>
  );
}
