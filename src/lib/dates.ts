/**
 * Datas de estadia são sempre strings "AAAA-MM-DD", sem hora nem fuso. O
 * cálculo passa por UTC só para não esbarrar em horário de verão.
 */
export const RESORT_TIME_ZONE = "America/Sao_Paulo";
const DAY_MS = 86_400_000;

const toMs = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = toMs(value);
  return !Number.isNaN(ms) && toIso(ms) === value;
}

export const addDays = (iso: string, days: number) =>
  toIso(toMs(iso) + days * DAY_MS);

export const nightsBetween = (checkIn: string, checkOut: string) =>
  Math.round((toMs(checkOut) - toMs(checkIn)) / DAY_MS);

/** 0 = domingo … 6 = sábado. */
export const weekday = (iso: string) => new Date(toMs(iso)).getUTCDay();

/** A data de hoje no resort, seja qual for o fuso de quem acessa. */
export const todayAtResort = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: RESORT_TIME_ZONE }).format(
    new Date(),
  );

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(toMs(iso));

export const formatShortDate = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
  }).format(toMs(iso));

/** 14/05/2027 */
export const formatNumericDate = (iso: string) => iso.split("-").reverse().join("/");
