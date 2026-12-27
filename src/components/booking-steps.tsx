const steps = ["Datas", "Acomodação", "Resumo", "Seus dados", "Pagamento", "Confirmação"];

/** Etapas da reserva. `current` começa em 1; no celular só aparece a atual. */
export function BookingSteps({ current }: { current: number }) {
  return (
    <ol aria-label="Etapas da reserva" className="mb-5 grid gap-2 md:grid-cols-6">
      {steps.map((step, i) => {
        const state = i + 1 === current ? "bg-mata text-white" : i + 1 < current ? "bg-menta text-mata max-md:hidden" : "bg-white text-suave max-md:hidden";
        return (
          <li
            key={step}
            aria-current={i + 1 === current ? "step" : undefined}
            className={`rotulo flex min-h-9 items-center gap-2 px-2.5 text-[0.6875rem] max-xl:tracking-[0.04em] ${state}`}
          >
            <span>{`0${i + 1}`}</span> {step}
          </li>
        );
      })}
    </ol>
  );
}
