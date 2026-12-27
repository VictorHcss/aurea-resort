import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { openConversation } from "@/app/recepcao/actions";
import { guestsLabel, nightsLabel } from "@/components/hospede/stay-aside";
import { StayTimeline, type Moment } from "@/components/hospede/stay-timeline";
import { PanelLoading, PanelTitle } from "@/components/recepcao/panel";
import { ReservationActions } from "@/components/recepcao/reservation-actions";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { getSuite } from "@/content/suites";
import { formatCompactDate, formatDate, formatMoment, nightsBetween, todayAtResort } from "@/lib/dates";
import { formatBRL } from "@/lib/pricing";
import { allowedOperations, receptionStatus } from "@/lib/reservation-view";
import { getReservation } from "@/lib/reservations";
import { requireStaff } from "@/lib/staff-session";
import { paymentMethods } from "@/lib/stay";

export const metadata: Metadata = { title: "Reserva" };

export default function ReservationPage({ params }: PageProps<"/recepcao/reservas/[id]">) {
  return (
    <Suspense fallback={<PanelLoading />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/recepcao/reservas/[id]">, "params">) {
  await requireStaff();
  const { id } = await params;
  const stay = z.uuid().safeParse(id).success ? await getReservation(id) : undefined;
  if (!stay) notFound();

  const today = todayAtResort();
  const status = receptionStatus(stay, today);
  const operations = allowedOperations(stay, today);
  const paid = stay.paymentStatus === "approved";
  const cancelled = stay.status === "cancelled";

  const moments: Moment[] = [
    { title: "Reserva feita", text: formatMoment(stay.createdAt), state: "feito" },
    {
      title: paid ? "Pagamento aprovado" : "Pagamento pendente",
      text: paymentMethods[stay.paymentMethod],
      state: paid ? "feito" : "agora",
    },
    {
      title: "Check-in",
      text: stay.arrivedAt ? formatMoment(stay.arrivedAt) : `Previsto para ${formatDate(stay.checkIn)}, a partir das 15h`,
      state: stay.arrivedAt ? "feito" : paid && stay.checkIn <= today ? "agora" : "depois",
    },
    {
      title: "Check-out",
      text: stay.departedAt ? formatMoment(stay.departedAt) : `Previsto para ${formatDate(stay.checkOut)}, até as 12h`,
      state: stay.departedAt ? "feito" : stay.arrivedAt ? "agora" : "depois",
    },
  ];

  const facts = [
    ["Unidade", stay.unit],
    ["Acomodação", getSuite(stay.suite)?.name],
    ["Chegada", formatCompactDate(stay.checkIn)],
    ["Saída", formatCompactDate(stay.checkOut)],
    ["Estadia", nightsLabel(nightsBetween(stay.checkIn, stay.checkOut))],
    ["Ocupação", guestsLabel(stay.guests)],
  ];

  return (
    <>
      <Link href="/recepcao/reservas" className="mb-4 inline-flex min-h-11 items-center text-sm font-semibold text-mata underline-offset-4 hover:underline">← Reservas</Link>
      <PanelTitle title={stay.guestName} detail={stay.guestEmail}>
        <Badge tone={status.tone}>{status.label}</Badge>
      </PanelTitle>
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="grid content-start gap-6">
          <section aria-label="Dados da estadia" className="painel overflow-hidden">
            <dl className="grid grid-cols-2 gap-px bg-linha md:grid-cols-3">
              {facts.map(([term, value]) => (
                <div key={term} className="bg-white px-4 py-4 md:px-6">
                  <dt className="text-[0.8125rem] text-suave">{term}</dt>
                  <dd className="mt-0.5 font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section aria-labelledby="pedido" className="painel p-5.5 md:p-6">
            <h2 id="pedido" className="font-sans text-sm font-semibold">Pedido do hóspede</h2>
            <p className="mt-2 break-words whitespace-pre-line">{stay.notes || <span className="text-suave">Nenhum pedido.</span>}</p>
          </section>
          {!cancelled && (
            <section aria-labelledby="andamento" className="painel p-5.5 md:p-6">
              <h2 id="andamento" className="mb-5 font-sans text-sm font-semibold">Andamento</h2>
              <StayTimeline moments={moments} />
            </section>
          )}
        </div>
        <div className="grid content-start gap-6 max-xl:order-first">
          <section aria-labelledby="acoes" className="painel p-5.5 md:p-6">
            <h2 id="acoes" className="mb-4 font-sans text-sm font-semibold">O que fazer agora</h2>
            {operations.length === 0 && <p className="mb-2 text-sm text-suave">Esta reserva está encerrada.</p>}
            <ReservationActions id={stay.id} guest={stay.guestName} operations={operations} />
            <form action={openConversation} className="mt-4 border-t border-linha pt-4">
              <input type="hidden" name="reserva" value={stay.id} />
              <button type="submit" className="botao botao-claro w-full">Conversar com o hóspede</button>
            </form>
          </section>
          <section aria-labelledby="valor" className="painel p-5.5 md:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 id="valor" className="font-sans text-sm font-semibold">Total</h2>
              {!cancelled && <Badge tone={paid ? "sucesso" : "aviso"}>{paid ? "Pago" : "Pendente"}</Badge>}
            </div>
            <p className="mt-3 font-titulo text-[2.75rem] leading-none text-mata lining-nums">{formatBRL(stay.totalCents)}</p>
            <p className="mt-2 mb-5 text-sm text-suave">{paymentMethods[stay.paymentMethod]}, simulado</p>
            <p className="mb-3 border-t border-linha pt-4 text-sm">
              Código <strong className="font-semibold tracking-[0.06em]">{stay.code}</strong>
            </p>
            <CopyButton text={stay.code} label="Copiar código" />
          </section>
        </div>
      </div>
    </>
  );
}
