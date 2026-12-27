import { nightsBetween } from "./dates";

/**
 * Como uma reserva é apresentada. Fica fora das telas porque o hóspede e a
 * recepção precisam mostrar o mesmo estado com a mesma cor.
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

/** O que a recepção precisa saber para mostrar e mover uma reserva. */
export type Movement = {
  status: "confirmed" | "cancelled";
  paymentStatus: "approved" | "pending";
  checkIn: string;
  checkOut: string;
  arrivedAt: Date | null;
  departedAt: Date | null;
};

export function receptionStatus(stay: Movement, today: string): { label: string; tone: Tone } {
  if (stay.status === "cancelled") return { label: "Cancelada", tone: "erro" };
  if (stay.departedAt) return { label: "Concluída", tone: "neutro" };
  if (stay.arrivedAt)
    return stay.checkOut < today ? { label: "Saída atrasada", tone: "aviso" } : { label: "Hospedado", tone: "sucesso" };
  if (stay.checkOut <= today) return { label: "Não compareceu", tone: "neutro" };
  if (stay.paymentStatus === "pending") return { label: "Pagamento pendente", tone: "aviso" };
  if (stay.checkIn < today) return { label: "Chegada atrasada", tone: "aviso" };
  if (stay.checkIn === today) return { label: "Chega hoje", tone: "neutro" };
  return { label: "Confirmada", tone: "sucesso" };
}

export const operations = ["compensar", "checkin", "checkout", "desfazer", "cancelar"] as const;
export type Operation = (typeof operations)[number];

/** Ações que fazem sentido agora. O banco confere a mesma regra ao gravar. */
export function allowedOperations(stay: Movement, today: string): Operation[] {
  if (stay.status === "cancelled") return [];
  if (stay.departedAt) return stay.checkOut >= today ? ["desfazer"] : [];
  if (stay.arrivedAt) return ["checkout", "desfazer"];
  if (stay.checkOut <= today) return [];
  if (stay.paymentStatus === "pending") return ["compensar", "cancelar"];
  return stay.checkIn <= today ? ["checkin", "cancelar"] : ["cancelar"];
}
