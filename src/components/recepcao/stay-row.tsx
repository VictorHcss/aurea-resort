import Link from "next/link";
import { guestsLabel } from "@/components/hospede/stay-aside";
import { Badge } from "@/components/ui/badge";
import { getSuite } from "@/content/suites";
import { formatCompactDate, nightsBetween } from "@/lib/dates";
import type { ReservationSummary } from "@/lib/reception";
import { receptionStatus } from "@/lib/reservation-view";

/** Uma reserva em lista. `children` recebe as ações, quando houver. */
export function StayRow({
  stay,
  today,
  children,
}: {
  stay: ReservationSummary;
  today: string;
  children?: React.ReactNode;
}) {
  const status = receptionStatus(stay, today);
  const nights = nightsBetween(stay.checkIn, stay.checkOut);
  return (
    <li className="relative grid gap-3 border-t border-linha px-4 py-4 transition-colors duration-200 first:border-0 hover:bg-papel md:px-6 @3xl:grid-cols-[4.5rem_minmax(0,1.3fr)_minmax(0,1fr)_11.5rem] @3xl:items-center @3xl:gap-5">
      <p className="font-semibold text-mata tabular-nums">{stay.unit}</p>
      <div className="min-w-0">
        <Link
          href={`/recepcao/reservas/${stay.id}`}
          className="font-semibold break-words after:absolute after:inset-0 hover:underline hover:underline-offset-4"
        >
          {stay.guestName}
        </Link>
        <p className="text-[0.8125rem] text-suave">{getSuite(stay.suite)?.name} · {guestsLabel(stay.guests)} · {stay.code}</p>
      </div>
      <p className="text-sm">
        {formatCompactDate(stay.checkIn).slice(0, -5)} a {formatCompactDate(stay.checkOut)}
        <span className="block text-[0.8125rem] text-suave">{nights === 1 ? "1 noite" : `${nights} noites`}</span>
      </p>
      <div className="@3xl:text-right"><Badge tone={status.tone}>{status.label}</Badge></div>
      {/* Fica acima do link que cobre a linha inteira. */}
      {children && <div className="relative z-10 empty:hidden @3xl:col-span-3 @3xl:col-start-2">{children}</div>}
    </li>
  );
}

export function StayList({ children }: { children: React.ReactNode }) {
  return <ul className="painel @container overflow-hidden">{children}</ul>;
}
