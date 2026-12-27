import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LiveRefresh } from "@/components/recepcao/live-refresh";
import { ReservationActions } from "@/components/recepcao/reservation-actions";
import { PanelLoading, PanelTitle } from "@/components/recepcao/panel";
import { StayList, StayRow } from "@/components/recepcao/stay-row";
import { formatFullDate, todayAtResort } from "@/lib/dates";
import { getBoard, type ReservationSummary } from "@/lib/reception";
import { allowedOperations, type Operation } from "@/lib/reservation-view";
import { requireStaff } from "@/lib/staff-session";

export const metadata: Metadata = { title: "Hoje" };

export default function TodayPage() {
  return (
    <Suspense fallback={<PanelLoading />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  await requireStaff();
  const today = todayAtResort();
  const board = await getBoard(today);
  const toArrive = board.arrivals.filter((stay) => !stay.arrivedAt).length;
  const toLeave = board.departures.filter((stay) => !stay.departedAt).length;
  const date = formatFullDate(today);
  const share = board.units ? Math.round((board.occupied / board.units) * 100) : 0;

  return (
    <>
      <LiveRefresh seconds={30} />
      <PanelTitle title="Hoje" detail={date[0].toUpperCase() + date.slice(1)} />
      <section aria-label="Resumo do dia" className="painel grid overflow-hidden md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="bg-mata p-5.5 text-white md:p-7">
          <p className="text-sm text-white/85">Ocupação desta noite</p>
          <p className="mt-2 flex items-baseline gap-3">
            <span className="font-titulo text-[3.5rem] leading-none lining-nums">{share}%</span>
            <span className="text-sm">{board.occupied} de {board.units} unidades</span>
          </p>
          <div aria-hidden="true" className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/20">
            <div className="h-full rounded-full bg-ouro-claro" style={{ width: `${share}%` }} />
          </div>
        </div>
        <Shortcut href="/recepcao/reservas?filtro=pendentes" total={board.pending} one="pagamento a confirmar" many="pagamentos a confirmar" />
        <Shortcut href="/recepcao/mensagens" total={board.unanswered} one="conversa sem resposta" many="conversas sem resposta" />
      </section>

      <div className="mt-9 grid gap-9 2xl:grid-cols-2 2xl:gap-7">
        <Movements
          title="Chegadas"
          left={toArrive === 0 ? "Ninguém mais para chegar" : toArrive === 1 ? "Falta 1" : `Faltam ${toArrive}`}
          empty="Nenhuma chegada prevista para hoje."
          stays={board.arrivals}
          today={today}
          show={["compensar", "checkin"]}
        />
        <Movements
          title="Saídas"
          left={toLeave === 0 ? "Ninguém mais para sair" : toLeave === 1 ? "Falta 1" : `Faltam ${toLeave}`}
          empty="Nenhuma saída prevista para hoje."
          stays={board.departures}
          today={today}
          show={["checkout"]}
        />
      </div>
    </>
  );
}

function Shortcut({ href, total, one, many }: { href: "/recepcao/reservas?filtro=pendentes" | "/recepcao/mensagens"; total: number; one: string; many: string }) {
  return (
    <Link href={href} className="border-linha p-5.5 transition-colors duration-200 hover:bg-papel focus-visible:-outline-offset-4 max-md:border-t md:border-l md:p-7">
      <span className="block font-titulo text-[3.5rem] leading-none text-mata lining-nums">{total}</span>
      <span className="mt-2 block text-sm text-suave">{total === 1 ? one : many}</span>
    </Link>
  );
}

function Movements({
  title,
  left,
  empty,
  stays,
  today,
  show,
}: {
  title: string;
  left: string;
  empty: string;
  stays: ReservationSummary[];
  today: string;
  show: Operation[];
}) {
  return (
    <section aria-label={title}>
      <div className="mb-3.5 flex items-baseline justify-between gap-4">
        <h2 className="text-[2.125rem]">{title}</h2>
        {stays.length > 0 && <p className="text-sm text-suave">{left}</p>}
      </div>
      {stays.length ? (
        <StayList>
          {stays.map((stay) => (
            <StayRow key={stay.id} stay={stay} today={today}>
              <ReservationActions
                id={stay.id}
                guest={stay.guestName}
                operations={allowedOperations(stay, today).filter((operation) => show.includes(operation))}
              />
            </StayRow>
          ))}
        </StayList>
      ) : (
        <p className="painel p-5.5 text-suave">{empty}</p>
      )}
    </section>
  );
}
