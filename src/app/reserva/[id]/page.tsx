import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { ReservationChat } from "@/components/chat/reservation-chat";
import { CancelForm, SettleForm } from "@/components/hospede/booking-forms";
import { GuestLoading, GuestShell } from "@/components/hospede/guest-shell";
import { guestsLabel, nightsLabel } from "@/components/hospede/stay-aside";
import { StayTimeline, type Moment } from "@/components/hospede/stay-timeline";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { Photo } from "@/components/ui/photo";
import { getSuite } from "@/content/suites";
import { findByReservation, readThread } from "@/lib/chat";
import {
  addDays,
  formatCompactDate,
  formatDate,
  formatDateRange,
  nightsBetween,
  todayAtResort,
} from "@/lib/dates";
import { formatBRL } from "@/lib/pricing";
import {
  countdown,
  reservationStatus,
  stayPhase,
} from "@/lib/reservation-view";
import { FREE_CANCELLATION_DAYS, getReservation } from "@/lib/reservations";
import { paymentMethods } from "@/lib/stay";

// O endereço dá acesso à reserva: fora dos buscadores e do cabeçalho Referer.
export const metadata: Metadata = {
  title: "Sua reserva",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function ReservationPage({
  params,
}: PageProps<"/reserva/[id]">) {
  return (
    <GuestShell label="Área do hóspede" action={["/area-do-hospede", "Sair"]}>
      <Suspense fallback={<GuestLoading>Abrindo sua reserva…</GuestLoading>}>
        <Content params={params} />
      </Suspense>
    </GuestShell>
  );
}

const suggestions = [
  ["/gastronomia", "restaurante", "À mesa", "Raiz Restaurante e Bruma Bar"],
  ["/experiencias", "experiencia", "Ao ar livre", "Trilhas, spa e rituais"],
] as const;

async function Content({ params }: Pick<PageProps<"/reserva/[id]">, "params">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const reservation = await getReservation(id);
  const suite = reservation && getSuite(reservation.suite);
  if (!reservation || !suite) notFound();

  const thread = await readThread(await findByReservation(id));
  const { checkIn, checkOut } = reservation;
  const today = todayAtResort();
  const active = reservation.status === "confirmed";
  const pending = active && reservation.paymentStatus === "pending";
  const phase = stayPhase(checkIn, checkOut, today);
  const status = reservationStatus(reservation);
  const nights = nightsBetween(checkIn, checkOut);
  const deadline = addDays(checkIn, -FREE_CANCELLATION_DAYS);
  const firstName = reservation.guestName.split(" ")[0];

  const greeting = !active
    ? `${firstName}, sua reserva foi cancelada.`
    : phase === "antes"
      ? `${firstName}, esperamos você na Mantiqueira.`
      : phase === "durante"
        ? `${firstName}, boas-vindas ao Áurea.`
        : `${firstName}, obrigado pela visita.`;

  const moments: Moment[] = [
    {
      title: "Reserva feita",
      text: `Unidade ${reservation.unit} guardada para você`,
      state: "feito",
    },
    pending
      ? {
          title: "Pagamento em compensação",
          text: "Falta só simular a compensação",
          state: "agora",
        }
      : {
          title: "Pagamento aprovado",
          text: `${paymentMethods[reservation.paymentMethod]}, simulado`,
          state: "feito",
        },
    {
      title: "Cancelamento sem custo",
      text:
        today <= deadline
          ? `Até ${formatDate(deadline)}`
          : `O prazo terminou em ${formatDate(deadline)}`,
      state: today > deadline ? "feito" : pending ? "depois" : "agora",
    },
    {
      title: "Check-in",
      text: `${formatDate(checkIn)}, a partir das 15h`,
      state:
        today > checkIn
          ? "feito"
          : today > deadline && !pending
            ? "agora"
            : "depois",
    },
    {
      title: "Check-out",
      text: `${formatDate(checkOut)}, até as 12h`,
      state:
        phase === "depois"
          ? "feito"
          : today > checkIn && !pending
            ? "agora"
            : "depois",
    },
  ];

  return (
    <>
      <section className="escuro painel relative isolate animate-surgir overflow-hidden border-0 bg-mata text-white">
        <Photo
          name={suite.photo}
          className={`absolute! inset-0 -z-20 ${active ? "" : "grayscale"}`}
          sizes="(min-width: 1280px) 80rem, 100vw"
          preload
          decorative
          reveal
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-noite/95 via-noite/60 to-noite/25" />
        <div className="flex min-h-88 flex-col justify-between gap-12 p-5.5 pb-12 md:min-h-104 md:p-9 md:pb-14">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge tone={status.tone}>{status.label}</Badge>
            {active && (
              <p className="rounded-full bg-noite/70 px-3.5 py-1.5 text-sm font-semibold">
                {countdown(checkIn, checkOut, today)}
              </p>
            )}
          </div>
          <div>
            <h1 className="max-w-[18ch] text-[2.6875rem] text-white lg:text-[4rem]">
              {greeting}
            </h1>
            <p className="mt-4 text-white/90 md:text-lg">
              {suite.name} · {formatDateRange(checkIn, checkOut)}
            </p>
            <a href="#conversa" className="botao botao-ouro mt-6">
              Falar com a recepção
            </a>
          </div>
        </div>
      </section>

      <section
        aria-label="Dados da estadia"
        className="painel relative z-10 mx-3 -mt-6 grid animate-surgir grid-cols-2 gap-px overflow-hidden bg-linha [animation-delay:90ms] md:mx-9 md:grid-cols-4"
      >
        {[
          ["Check-in", formatCompactDate(checkIn), "a partir das 15h"],
          ["Check-out", formatCompactDate(checkOut), "até as 12h"],
          ["Estadia", nightsLabel(nights), guestsLabel(reservation.guests)],
          ["Acomodação", suite.name, `Unidade ${reservation.unit}`],
        ].map(([label, value, detail]) => (
          <div key={label} className="bg-white px-3.5 py-4 md:px-6 md:py-5">
            <p className="text-[0.8125rem] text-suave">{label}</p>
            <p className="mt-1 font-semibold text-mata max-sm:text-[0.9375rem] max-sm:tracking-tight md:text-lg">
              {value}
            </p>
            <p className="text-[0.8125rem] text-suave">{detail}</p>
          </div>
        ))}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="grid content-start gap-6">
          {active ? (
            <section
              aria-labelledby="passos"
              className="painel animate-surgir p-5.5 [animation-delay:160ms] md:p-8"
            >
              <h2 id="passos" className="mb-6 text-[2.125rem]">
                Sua estadia, passo a passo
              </h2>
              <StayTimeline moments={moments} />
            </section>
          ) : (
            <section className="painel animate-surgir p-5.5 [animation-delay:160ms] md:p-8">
              <h2 className="text-[2.125rem]">A mata continua aqui.</h2>
              <p className="mt-3 mb-6 max-w-[52ch] text-suave">
                A acomodação já voltou a ficar disponível, e nada foi cobrado.
                Quando quiser, escolha novas datas.
              </p>
              <Link href="/reservar" className="botao">
                Planejar nova estadia
              </Link>
            </section>
          )}
          <ReservationChat id={reservation.id} initial={thread} />
          {reservation.notes && (
            <section
              aria-labelledby="pedido"
              className="painel animate-surgir p-5.5 [animation-delay:200ms] md:p-8"
            >
              <h2 id="pedido" className="text-[1.75rem]">
                Seu pedido
              </h2>
              <p className="mt-3 break-words whitespace-pre-line">
                {reservation.notes}
              </p>
            </section>
          )}
        </div>

        <div className="grid content-start gap-6">
          <section
            aria-labelledby="codigo"
            className="painel animate-surgir bg-areia/70 p-5.5 [animation-delay:200ms] md:p-6"
          >
            <h2 id="codigo" className="font-sans text-sm font-semibold">
              Código da reserva
            </h2>
            <p className="mt-2.5 text-[1.75rem] leading-none font-semibold tracking-[0.08em] text-mata">
              {reservation.code}
            </p>
            <p className="mt-3 mb-4 text-sm break-words text-suave">
              Para voltar a esta página, use o código e o e-mail{" "}
              {reservation.guestEmail}.
            </p>
            <CopyButton text={reservation.code} label="Copiar código" />
          </section>

          <section
            aria-labelledby="pagamento"
            className="painel animate-surgir p-5.5 [animation-delay:240ms] md:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="pagamento" className="font-sans text-sm font-semibold">
                Pagamento simulado
              </h2>
              {active && (
                <Badge tone={pending ? "aviso" : "sucesso"}>
                  {pending ? "Pendente" : "Aprovado"}
                </Badge>
              )}
            </div>
            <p className="mt-4 font-titulo text-[2.75rem] leading-none text-mata lining-nums">
              {formatBRL(reservation.totalCents)}
            </p>
            <p className="mt-2.5 text-sm text-suave">
              {paymentMethods[reservation.paymentMethod]}, sem cobrança real
            </p>
            {pending && (
              <div className="mt-5">
                <SettleForm id={reservation.id} />
              </div>
            )}
          </section>

          {active && (
            <section
              aria-labelledby="gerenciar"
              className="painel animate-surgir p-5.5 [animation-delay:280ms] md:p-6"
            >
              <h2 id="gerenciar" className="font-sans text-sm font-semibold">
                Mudou de planos?
              </h2>
              {today <= deadline ? (
                <>
                  <p className="mt-2.5 mb-4 text-sm text-suave">
                    O cancelamento é sem custo até {formatDate(deadline)}.
                  </p>
                  <CancelForm id={reservation.id} />
                </>
              ) : (
                <p className="mt-2.5 text-sm text-suave">
                  O prazo de cancelamento pelo site terminou em{" "}
                  {formatDate(deadline)}.{" "}
                  <a
                    href="#conversa"
                    className="font-semibold text-mata underline underline-offset-4"
                  >
                    Fale com a recepção
                  </a>
                </p>
              )}
            </section>
          )}
        </div>
      </div>

      {active && phase !== "depois" && (
        <section aria-labelledby="antes" className="mt-12">
          <h2 id="antes" className="text-[2.125rem] lg:text-[2.6875rem]">
            {phase === "antes"
              ? "Enquanto o dia não chega"
              : "Para aproveitar hoje"}
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {suggestions.map(([href, photo, title, text]) => (
              <Link
                key={href}
                href={href}
                className="escuro group relative isolate flex min-h-60 flex-col justify-end overflow-hidden rounded-painel p-6 text-white"
              >
                <Photo
                  name={photo}
                  className="absolute! inset-0 -z-20"
                  decorative
                  zoom
                />
                <span className="absolute inset-0 -z-10 bg-linear-to-t from-noite/90 to-noite/10" />
                <span className="font-titulo text-[2rem] leading-none">
                  {title}
                </span>
                <span className="mt-2 text-sm underline-offset-4 group-hover:underline">
                  {text}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
