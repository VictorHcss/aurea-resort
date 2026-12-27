import { Icon } from "@/components/ui/icons";

const steps = ["Datas", "Acomodação", "Resumo", "Seus dados", "Pagamento", "Confirmação"];

/** Etapas da reserva. `current` começa em 1; no celular vira uma barra. */
export function BookingSteps({ current }: { current: number }) {
  return (
    <div className="mb-7 md:mb-9">
      <div className="md:hidden">
        <p className="flex justify-between gap-4 text-sm">
          <strong className="font-semibold text-mata">{steps[current - 1]}</strong>
          <span className="text-suave">Etapa {current} de {steps.length}</span>
        </p>
        <div aria-hidden="true" className="mt-2.5 h-1 overflow-hidden rounded-full bg-areia">
          <div
            className="h-full origin-left rounded-full bg-ouro transition-transform duration-500 ease-suave"
            style={{ transform: `scaleX(${current / steps.length})` }}
          />
        </div>
      </div>
      <ol aria-label="Etapas da reserva" className="grid grid-cols-6 max-md:hidden">
        {steps.map((step, i) => {
          const number = i + 1;
          const done = number < current;
          const active = number === current;
          return (
            <li key={step} aria-current={active ? "step" : undefined} className="relative flex flex-col items-center gap-2.5 text-center">
              {i > 0 && (
                <span aria-hidden="true" className="absolute top-4 right-[calc(50%+1.5rem)] left-[calc(-50%+1.5rem)] h-px bg-linha">
                  <span className={`block h-full origin-left bg-mata transition-transform duration-500 ease-suave ${done || active ? "" : "scale-x-0"}`} />
                </span>
              )}
              <span
                className={`grid size-8 place-items-center rounded-full border text-[0.8125rem] font-semibold transition-colors duration-300 ${
                  active ? "border-mata bg-mata text-white ring-4 ring-mata/10" : done ? "border-mata bg-menta text-mata" : "border-linha bg-white text-suave"
                }`}
              >
                {done ? <Icon name="check" className="size-4" /> : number}
              </span>
              <span className={`text-[0.8125rem] ${active ? "font-semibold text-mata" : "text-suave"}`}>
                {step}
                {done && <span className="sr-only">, concluída</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
