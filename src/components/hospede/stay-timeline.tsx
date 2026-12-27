import { Icon } from "@/components/ui/icons";

export type Moment = {
  title: string;
  text: string;
  state: "feito" | "agora" | "depois";
};

/** O que já aconteceu e o que vem a seguir na estadia. */
export function StayTimeline({ moments }: { moments: Moment[] }) {
  return (
    <ol className="grid">
      {moments.map(({ title, text, state }, i) => (
        <li key={title} className="relative grid grid-cols-[2rem_1fr] gap-4 pb-6 last:pb-0">
          {i < moments.length - 1 && (
            <span aria-hidden="true" className={`absolute top-8 bottom-0 left-4 w-px ${state === "feito" ? "bg-mata" : "bg-linha"}`} />
          )}
          <span
            aria-hidden="true"
            className={`grid size-8 place-items-center rounded-full border ${
              state === "feito" ? "border-mata bg-mata text-white" : state === "agora" ? "border-ouro bg-white ring-4 ring-ouro/20" : "border-linha bg-white"
            }`}
          >
            {state === "feito" ? <Icon name="check" className="size-4" /> : <span className={`size-2 rounded-full ${state === "agora" ? "bg-ouro" : "bg-linha"}`} />}
          </span>
          <div className="pt-1">
            <p className={state === "depois" ? "font-medium" : "font-semibold text-mata"}>
              {title}
              <span className="sr-only">{state === "feito" ? ", concluído" : state === "agora" ? ", etapa atual" : ""}</span>
            </p>
            <p className="mt-0.5 text-sm text-suave">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
