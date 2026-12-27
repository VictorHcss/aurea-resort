import { addDays, isIsoDate, nightsBetween, weekday } from "./dates";

/** Meses são strings "AAAA-MM", no mesmo espírito das datas em `dates.ts`. */
export const monthOf = (iso: string) => iso.slice(0, 7);

export function addMonths(month: string, amount: number): string {
  const [year, number] = month.split("-").map(Number);
  const total = year * 12 + number - 1 + amount;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`;
}

/** Mesmo dia em outro mês; 31 de janeiro vira 28 de fevereiro. */
export function sameDayIn(month: string, iso: string): string {
  const wanted = `${month}-${iso.slice(8)}`;
  return isIsoDate(wanted) ? wanted : addDays(`${addMonths(month, 1)}-01`, -1);
}

/** Seis semanas de domingo a sábado; `null` são as casas fora do mês. */
export function monthGrid(month: string): (string | null)[][] {
  const first = `${month}-01`;
  const start = addDays(first, -weekday(first));
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => {
      const iso = addDays(start, week * 7 + day);
      return monthOf(iso) === month ? iso : null;
    }),
  );
}

export const formatMonth = (month: string) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", month: "long", year: "numeric" }).format(
    Date.parse(`${month}-01T00:00:00Z`),
  );

export type StayRange = { entrada: string; saida: string };
export type StayEnd = keyof StayRange;

/**
 * Escolha de um dia no calendário da estadia. Trocar a entrada mantém a saída
 * quando ela ainda serve; senão, a saída passa para a estadia mínima.
 */
export function pickStayDay(
  range: StayRange,
  editing: StayEnd,
  day: string,
  { min, max }: { min: number; max: number },
): { range: StayRange; next: StayEnd } {
  if (editing === "saida" && day > range.entrada)
    return { range: { ...range, saida: day }, next: "entrada" };
  const nights = isIsoDate(range.saida) ? nightsBetween(day, range.saida) : 0;
  const saida = nights >= min && nights <= max ? range.saida : addDays(day, min);
  return { range: { entrada: day, saida }, next: "saida" };
}
