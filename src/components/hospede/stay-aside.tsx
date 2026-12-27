import { Photo } from "@/components/ui/photo";
import type { Suite } from "@/content/suites";
import { formatCompactDate } from "@/lib/dates";
import { formatBRL, quote } from "@/lib/pricing";
import type { Stay } from "@/lib/stay";

export const nightsLabel = (n: number) => (n === 1 ? "1 diária" : `${n} diárias`);
export const guestsLabel = (n: number) => (n === 1 ? "1 hóspede" : `${n} hóspedes`);

/** Resumo da estadia que acompanha cada etapa da reserva. */
export function StayAside({ suite, stay }: { suite: Suite; stay: Stay }) {
  const price = quote(suite.nightlyCents, stay.entrada, stay.saida);
  return (
    <aside aria-label="Sua estadia" className="painel self-start overflow-hidden lg:sticky lg:top-6">
      <div className="relative isolate">
        <Photo name={suite.photo} className="h-44" sizes="(min-width: 1024px) 24rem, 100vw" decorative />
        <div className="absolute inset-0 bg-linear-to-t from-[#14251d]/85 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <p className="rotulo text-[0.6875rem] text-ouro-claro">Sua estadia</p>
          <p className="mt-1.5 font-titulo text-[2.125rem] leading-none">{suite.name}</p>
        </div>
      </div>
      <dl className="grid grid-cols-2 border-b border-linha text-sm">
        {[["Check-in", stay.entrada], ["Check-out", stay.saida]].map(([term, day]) => (
          <div key={term} className="px-5 py-4 first:border-r first:border-linha">
            <dt className="text-suave">{term}</dt>
            <dd className="mt-0.5 font-semibold">{formatCompactDate(day)}</dd>
          </div>
        ))}
      </dl>
      <dl className="grid gap-2.5 p-5 text-sm">
        <Row term="Hóspedes">{guestsLabel(stay.hospedes)}</Row>
        {price.lines.map((line) => (
          <Row key={line.label} term={`${nightsLabel(line.nights)}, ${line.label}`}>{formatBRL(line.cents)}</Row>
        ))}
        <div className="mt-1.5 flex items-end justify-between gap-4 border-t border-linha pt-4">
          <dt>
            <span className="block text-base font-medium">Total, {nightsLabel(price.nights)}</span>
            <span className="text-[0.8125rem] text-suave">Taxas e café da manhã incluídos</span>
          </dt>
          <dd className="font-titulo text-[2rem] leading-none whitespace-nowrap text-mata lining-nums">{formatBRL(price.totalCents)}</dd>
        </div>
      </dl>
    </aside>
  );
}

function Row({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-suave">{term}</dt>
      <dd className="text-right font-semibold">{children}</dd>
    </div>
  );
}
