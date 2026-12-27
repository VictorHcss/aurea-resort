import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PanelLoading, PanelTitle } from "@/components/recepcao/panel";
import { suites } from "@/content/suites";
import { addDays, formatDateRange, formatShortDate, isIsoDate, nightsBetween, todayAtResort, weekday } from "@/lib/dates";
import { getOccupancy, type ReservationSummary } from "@/lib/reception";
import { receptionStatus, type Tone } from "@/lib/reservation-view";
import { requireStaff } from "@/lib/staff-session";

export const metadata: Metadata = { title: "Ocupação" };

const DAYS = 14;
const initials = ["D", "S", "T", "Q", "Q", "S", "S"];

// Cada dia vale duas colunas: a estadia começa à tarde e termina de manhã.
const columns = { gridTemplateColumns: `5.5rem repeat(${DAYS * 2}, minmax(1.5rem, 1fr))` };

const tones: Record<Tone, string> = {
  sucesso: "bg-mata text-white",
  aviso: "bg-aviso-claro text-aviso ring-1 ring-aviso/30 ring-inset",
  neutro: "bg-areia text-grafite ring-1 ring-suave/30 ring-inset",
  erro: "bg-erro-claro text-erro",
};

export default function MapPage({ searchParams }: PageProps<"/recepcao/mapa">) {
  return (
    <Suspense fallback={<PanelLoading />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/recepcao/mapa">, "searchParams">) {
  await requireStaff();
  const { inicio } = await searchParams;
  const today = todayAtResort();
  const from = typeof inicio === "string" && isIsoDate(inicio) ? inicio : addDays(today, -2);
  const days = Array.from({ length: DAYS }, (_, i) => addDays(from, i));
  const units = await getOccupancy(from, DAYS);
  const to = (day: string) => ({ pathname: "/recepcao/mapa" as const, query: { inicio: day } });

  return (
    <>
      <PanelTitle title="Ocupação" detail={formatDateRange(from, days[DAYS - 1])}>
        <nav aria-label="Período" className="flex flex-wrap gap-2">
          <Link href={to(addDays(from, -7))} className="botao botao-claro">← Semana anterior</Link>
          <Link href="/recepcao/mapa" className="botao botao-claro">Hoje</Link>
          <Link href={to(addDays(from, 7))} className="botao botao-claro">Próxima semana →</Link>
        </nav>
      </PanelTitle>
      <ul aria-label="Legenda" className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {[["sucesso", "Confirmada ou hospedado"], ["aviso", "Pede atenção"], ["neutro", "Chega hoje ou concluída"]].map(([tone, label]) => (
          <li key={tone} className="flex items-center gap-2">
            <span aria-hidden="true" className={`h-3.5 w-6 rounded-full ${tones[tone as Tone]}`} />{label}
          </li>
        ))}
      </ul>
      <div className="painel overflow-x-auto">
        <div className="min-w-[58rem]">
          <div aria-hidden="true" className="grid border-b border-linha" style={columns}>
            <span className="sticky left-0 z-20 bg-white" />
            {days.map((day) => (
              <span
                key={day}
                className={`col-span-2 py-2.5 text-center text-xs text-suave ${day === today ? "bg-menta font-semibold text-mata" : ""}`}
              >
                {initials[weekday(day)]}
                <span className="block text-base leading-tight font-semibold text-grafite tabular-nums">{Number(day.slice(8))}</span>
              </span>
            ))}
          </div>
          {suites.map((suite) => (
            <section key={suite.slug} aria-label={suite.name}>
              <h2 className="border-b border-linha bg-papel font-sans text-[0.8125rem] font-semibold">
                <span className="sticky left-0 inline-block px-4 py-2">{suite.name}</span>
              </h2>
              <ul>
                {units.filter((unit) => unit.suite === suite.slug).map((unit) => (
                  <li key={unit.id} className="relative grid h-12 items-center border-b border-linha/60" style={columns}>
                    {days.map((day, i) => (
                      <span
                        key={day}
                        aria-hidden="true"
                        style={{ gridColumn: `${i * 2 + 2} / span 2`, gridRow: 1 }}
                        className={`h-full border-l border-linha/60 ${day === today ? "bg-menta/60" : [0, 6].includes(weekday(day)) ? "bg-papel" : ""}`}
                      />
                    ))}
                    <span style={{ gridColumn: 1, gridRow: 1 }} className="sticky left-0 z-20 flex h-full items-center bg-white px-4 text-sm font-semibold tabular-nums">
                      {unit.number}
                    </span>
                    {unit.stays.map((stay) => <Bar key={stay.id} stay={stay} from={from} today={today} />)}
                    {unit.stays.length === 0 && <span className="sr-only">Livre no período</span>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <p className="mt-3 text-sm text-suave lg:hidden">Arraste a tabela para o lado para ver os outros dias.</p>
    </>
  );
}

function Bar({ stay, from, today }: { stay: ReservationSummary; from: string; today: string }) {
  const status = receptionStatus(stay, today);
  const start = nightsBetween(from, stay.checkIn);
  const end = nightsBetween(from, stay.checkOut);
  const cutLeft = start < 0;
  const cutRight = end >= DAYS;
  return (
    <Link
      href={`/recepcao/reservas/${stay.id}`}
      title={`${stay.guestName}, ${status.label.toLowerCase()}`}
      aria-label={`${stay.guestName}, de ${formatShortDate(stay.checkIn)} a ${formatShortDate(stay.checkOut)}, ${status.label.toLowerCase()}`}
      // A coluna 1 é a da unidade; as metades do dia começam na 2.
      style={{ gridColumn: `${cutLeft ? 2 : start * 2 + 3} / ${cutRight ? DAYS * 2 + 2 : end * 2 + 3}`, gridRow: 1 }}
      className={`z-10 mx-0.5 flex h-8 min-w-0 items-center px-3 text-[0.8125rem] font-medium transition duration-200 hover:brightness-95 focus-visible:outline-offset-1 ${cutLeft ? "" : "rounded-l-full"} ${cutRight ? "" : "rounded-r-full"} ${tones[status.tone]}`}
    >
      <span className="truncate">{stay.guestName}</span>
    </Link>
  );
}
