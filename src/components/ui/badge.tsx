import type { Tone } from "@/lib/reservation-view";

const tones: Record<Tone, string> = {
  sucesso: "bg-menta text-mata",
  aviso: "bg-aviso-claro text-aviso",
  erro: "bg-erro-claro text-erro",
  neutro: "bg-areia text-grafite",
};

export function Badge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[0.8125rem] leading-none font-semibold ${tones[tone]}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}
