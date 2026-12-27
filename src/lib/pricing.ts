import { addDays, nightsBetween, weekday } from "./dates";

const WEEKEND_PERCENT = 115;
const HIGH_SEASON_PERCENT = 140;

/** Alta temporada: de 20 de dezembro a 10 de janeiro. */
export function isHighSeason(night: string): boolean {
  const monthDay = night.slice(5);
  return monthDay >= "12-20" || monthDay <= "01-10";
}

/** Noites de sexta e de sábado. */
export const isWeekend = (night: string) => [5, 6].includes(weekday(night));

export function nightRate(baseCents: number, night: string): number {
  // As taxas não se acumulam: na alta temporada o fim de semana custa igual.
  const percent = isHighSeason(night)
    ? HIGH_SEASON_PERCENT
    : isWeekend(night)
      ? WEEKEND_PERCENT
      : 100;
  return Math.round((baseCents * percent) / 100);
}

export type QuoteLine = { label: string; nights: number; cents: number };
export type Quote = { nights: number; totalCents: number; lines: QuoteLine[] };

export function quote(
  baseCents: number,
  checkIn: string,
  checkOut: string,
): Quote {
  const nights = nightsBetween(checkIn, checkOut);
  const lines = new Map<string, QuoteLine>();
  let totalCents = 0;

  for (let i = 0; i < nights; i++) {
    const night = addDays(checkIn, i);
    const cents = nightRate(baseCents, night);
    const label = isHighSeason(night)
      ? "alta temporada"
      : isWeekend(night)
        ? "fim de semana"
        : "dia de semana";
    const line = lines.get(label) ?? { label, nights: 0, cents: 0 };
    line.nights += 1;
    line.cents += cents;
    lines.set(label, line);
    totalCents += cents;
  }

  return { nights, totalCents, lines: [...lines.values()] };
}

export const formatBRL = (cents: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
