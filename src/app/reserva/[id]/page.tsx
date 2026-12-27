import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { CancelForm, SettleForm } from "@/components/booking-forms";
import { Photo } from "@/components/photo";
import { AppPage } from "@/components/site-chrome";
import { guestsLabel } from "@/components/stay-aside";
import { getSuite } from "@/content/suites";
import { addDays, formatDate, formatNumericDate, nightsBetween, todayAtResort } from "@/lib/dates";
import { formatBRL } from "@/lib/pricing";
import { FREE_CANCELLATION_DAYS, getReservation } from "@/lib/reservations";
import { paymentMethods } from "@/lib/stay";

// O endereço dá acesso à reserva: fora dos buscadores e do cabeçalho Referer.
export const metadata: Metadata = {
  title: "Sua reserva",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function ReservationPage({ params }: PageProps<"/reserva/[id]">) {
  return (
    <AppPage label="Área do hóspede" action={["/area-do-hospede", "Sair"]}>
      <Suspense fallback={<p role="status">Abrindo sua reserva…</p>}>
        <Content params={params} />
      </Suspense>
    </AppPage>
  );
}

const status = {
  approved: { title: "Reserva confirmada", badge: "Pagamento aprovado", color: "bg-menta text-mata" },
  pending: { title: "Pagamento pendente", badge: "Aguardando compensação", color: "bg-[#f6e8cf] text-[#6b4a14]" },
  cancelled: { title: "Reserva cancelada", badge: "Cancelada", color: "bg-erro-claro text-erro" },
};

async function Content({ params }: Pick<PageProps<"/reserva/[id]">, "params">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const reservation = await getReservation(id);
  const suite = reservation && getSuite(reservation.suite);
  if (!reservation || !suite) notFound();

  const active = reservation.status === "confirmed";
  const view = status[active ? reservation.paymentStatus : "cancelled"];
  const nights = nightsBetween(reservation.checkIn, reservation.checkOut);
  const deadline = addDays(reservation.checkIn, -FREE_CANCELLATION_DAYS);
  const firstName = reservation.guestName.split(" ")[0];

  return (
    <>
      <p className="rotulo text-mata">Detalhe da reserva</p>
      <h1 className="mt-4 text-[2.6875rem] lg:text-[3.5rem]">{view.title}</h1>
      <p className="mt-4 max-w-[62ch] text-suave">
        {!active
          ? "A acomodação já voltou a ficar disponível."
          : reservation.paymentStatus === "pending"
            ? `${firstName}, a unidade está guardada para você enquanto o pagamento simulado não é compensado.`
            : `${firstName}, esperamos você na Mantiqueira. Para voltar a esta página, use o código e o e-mail ${reservation.guestEmail}.`}
      </p>

      <section className="mt-6 grid bg-white md:grid-cols-[22rem_1fr]">
        <Photo name={suite.photo} className="h-58 md:h-full" sizes="(min-width: 768px) 22rem, 100vw" />
        <div className="p-5.5 md:p-7">
          <p className="rotulo text-mata">Código {reservation.code}</p>
          <h2 className="mt-3 text-[2.625rem]">{suite.name}</h2>
          <p className="mt-3">{formatNumericDate(reservation.checkIn)} a {formatNumericDate(reservation.checkOut)}</p>
          <p className="mt-1 text-sm text-suave">
            {nights} diárias · {guestsLabel(reservation.guests)} · Unidade {reservation.unit}
          </p>
          <p className={`mt-4 inline-block px-3 py-1.5 text-[0.8125rem] font-semibold ${view.color}`}>{view.badge}</p>
          {reservation.notes && (
            <p className="mt-4 text-sm break-words"><strong className="font-semibold">Seu pedido:</strong> {reservation.notes}</p>
          )}
        </div>
      </section>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <section className="bg-white p-5.5 md:p-6">
          <h2 className="rotulo font-sans text-xs">Pagamento simulado</h2>
          <p className="mt-4 font-titulo text-4xl leading-none text-mata">{formatBRL(reservation.totalCents)}</p>
          <p className="mt-3 mb-4 text-sm text-suave">{paymentMethods[reservation.paymentMethod]}, sem cobrança real</p>
          {active && reservation.paymentStatus === "pending" && <SettleForm id={reservation.id} />}
        </section>
        <section className="bg-white p-5.5 md:p-6">
          <h2 className="rotulo font-sans text-xs">Gerenciar reserva</h2>
          <p className="mt-4 mb-4">Check-in às 15h · Check-out às 12h</p>
          {!active ? (
            <Link href="/reservar" className="botao">Planejar nova estadia</Link>
          ) : todayAtResort() <= deadline ? (
            <>
              <p className="mb-4 text-sm text-suave">Cancelamento sem custo até {formatDate(deadline)}.</p>
              <CancelForm id={reservation.id} />
            </>
          ) : (
            <p className="text-sm text-suave">O prazo de cancelamento pelo site terminou em {formatDate(deadline)}.</p>
          )}
        </section>
      </div>
    </>
  );
}
