import { nightsBetween } from "./dates";

/**
 * Como uma reserva é apresentada. Fica fora das telas porque o hóspede e a
 * futura área da recepção precisam mostrar o mesmo estado com a mesma cor.
 */
export type Tone = "sucesso" | "aviso" | "erro" | "neutro";

export function reservationStatus({
  status,
  paymentStatus,
}: {
  status: "confirmed" | "cancelled";
  paymentStatus: "approved" | "pending";
}): { label: string; tone: Tone } {
  if (status === "cancelled") return { label: "Reserva cancelada", tone: "erro" };
  if (paymentStatus === "pending") return { label: "Pagamento pendente", tone: "aviso" };
  return { label: "Reserva confirmada", tone: "sucesso" };
}

export type StayPhase = "antes" | "durante" | "depois";

export const stayPhase = (checkIn: string, checkOut: string, today: string): StayPhase =>
  today < checkIn ? "antes" : today <= checkOut ? "durante" : "depois";

export function countdown(checkIn: string, checkOut: string, today: string): string {
  const phase = stayPhase(checkIn, checkOut, today);
  if (phase === "depois") return "Estadia concluída";
  if (today === checkIn) return "É hoje";
  if (phase === "durante") return "Aproveite a estadia";
  const days = nightsBetween(today, checkIn);
  return days === 1 ? "É amanhã" : `Faltam ${days} dias`;
}
