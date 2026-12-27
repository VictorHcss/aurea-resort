import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { PanelLoading, PanelTitle, pill } from "@/components/recepcao/panel";
import { StayList, StayRow } from "@/components/recepcao/stay-row";
import { Field } from "@/components/ui/fields";
import { todayAtResort } from "@/lib/dates";
import { reservationFilters, searchReservations, type ReservationFilter } from "@/lib/reception";
import { requireStaff } from "@/lib/staff-session";

export const metadata: Metadata = { title: "Reservas" };

const filters = Object.keys(reservationFilters) as ReservationFilter[];

export default function ReservationsPage({ searchParams }: PageProps<"/recepcao/reservas">) {
  return (
    <Suspense fallback={<PanelLoading />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/recepcao/reservas">, "searchParams">) {
  await requireStaff();
  const query = await searchParams;
  const filter = filters.find((key) => key === query.filtro) ?? "proximas";
  const text = typeof query.busca === "string" ? query.busca.trim().slice(0, 100) : "";
  const page = Math.min(9999, Math.max(1, Math.trunc(Number(query.pagina)) || 1));
  const { items, total, pages } = await searchReservations({ filter, text, page });
  const today = todayAtResort();
  const to = (change: { filtro?: ReservationFilter; pagina?: number }) => ({
    pathname: "/recepcao/reservas" as const,
    query: { filtro: filter, ...(text && { busca: text }), ...change },
  });

  return (
    <>
      <PanelTitle title="Reservas" />
      <Form key={filter + text} action="/recepcao/reservas" className="grid items-start gap-3 sm:grid-cols-[1fr_auto]">
        <input type="hidden" name="filtro" value={filter} />
        <Field name="busca" label="Nome, e-mail, código ou unidade" defaultValue={text} autoComplete="off" maxLength={100} />
        <button type="submit" className="botao sm:min-h-15">Buscar</button>
      </Form>
      <nav aria-label="Filtrar reservas" className="mt-4 flex flex-wrap gap-2">
        {filters.map((key) => (
          <Link key={key} href={to({ filtro: key })} aria-current={key === filter ? "page" : undefined} className={pill}>
            {reservationFilters[key]}
          </Link>
        ))}
      </nav>
      <p role="status" className="rotulo my-5 text-mata">{total === 1 ? "1 reserva" : `${total} reservas`}</p>
      {items.length ? (
        <StayList>{items.map((stay) => <StayRow key={stay.id} stay={stay} today={today} />)}</StayList>
      ) : (
        <p className="painel p-5.5 text-suave">
          {text ? `Nada encontrado para “${text}” neste filtro.` : "Nenhuma reserva neste filtro."}{" "}
          {filter !== "todas" && <Link href={to({ filtro: "todas" })} className="font-semibold text-mata underline underline-offset-4">Procurar em todas</Link>}
        </p>
      )}
      {pages > 1 && (
        <nav aria-label="Páginas" className="mt-5 flex items-center justify-between gap-4 text-sm">
          {page > 1 ? <Link href={to({ pagina: page - 1 })} className="botao botao-claro">← Anterior</Link> : <span />}
          <span>Página {page} de {pages}</span>
          {page < pages ? <Link href={to({ pagina: page + 1 })} className="botao botao-claro">Próxima →</Link> : <span />}
        </nav>
      )}
    </>
  );
}
