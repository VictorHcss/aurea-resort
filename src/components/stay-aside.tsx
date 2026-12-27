import type { Suite } from "@/content/suites";
import { formatNumericDate } from "@/lib/dates";
import { formatBRL, quote } from "@/lib/pricing";
import type { Stay } from "@/lib/stay";
import { Photo } from "./photo";

const nightsLabel = (n: number) => (n === 1 ? "1 diária" : `${n} diárias`);
export const guestsLabel = (n: number) => (n === 1 ? "1 hóspede" : `${n} hóspedes`);

/** Cartão cor de areia com o resumo da estadia, ao lado de cada etapa. */
export function StayAside({ suite, stay }: { suite: Suite; stay: Stay }) {
  const price = quote(suite.nightlyCents, stay.entrada, stay.saida);
  const rows = [
    ["Check-in", formatNumericDate(stay.entrada)],
    ["Check-out", formatNumericDate(stay.saida)],
    ["Hóspedes", guestsLabel(stay.hospedes)],
    ...price.lines.map((line) => [`${nightsLabel(line.nights)}, ${line.label}`, formatBRL(line.cents)]),
  ];
  return (
    <aside aria-label="Sua estadia" className="self-start bg-areia">
      <Photo name={suite.photo} className="h-35" sizes="(min-width: 1024px) 24rem, 100vw" decorative />
      <div className="p-6">
        <p className="rotulo text-mata">Sua estadia</p>
        <p className="mt-4 font-titulo text-[2.125rem] leading-none text-mata">{suite.name}</p>
        <dl className="mt-5 grid gap-2.5 text-sm">
          {rows.map(([term, value]) => (
            <div key={term} className="flex justify-between gap-4">
              <dt className="text-suave">{term}</dt>
              <dd className="text-right font-semibold">{value}</dd>
            </div>
          ))}
          <div className="mt-1 flex justify-between gap-4 border-t border-mata/20 pt-4 text-base">
            <dt>Total, {nightsLabel(price.nights)}</dt>
            <dd className="font-semibold">{formatBRL(price.totalCents)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-[0.8125rem] text-suave">Taxas e café da manhã incluídos</p>
      </div>
    </aside>
  );
}
