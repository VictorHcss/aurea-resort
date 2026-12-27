import { randomInt } from "node:crypto";
import { and, asc, count, eq, gt, lt, notExists, sql } from "drizzle-orm";
import { getSuite, type SuiteSlug } from "@/content/suites";
import { getDb } from "@/db";
import { reservations, rooms } from "@/db/schema";
import { addDays, todayAtResort } from "./dates";
import { quote } from "./pricing";
import type { Guest, Payment, Stay } from "./stay";

export const FREE_CANCELLATION_DAYS = 7;

/** Condição "esta unidade está livre em todas as noites da estadia". */
function roomIsFree({ entrada, saida }: Pick<Stay, "entrada" | "saida">) {
  return notExists(
    getDb()
      .select({ id: reservations.id })
      .from(reservations)
      .where(
        and(
          eq(reservations.roomId, rooms.id),
          eq(reservations.status, "confirmed"),
          lt(reservations.checkIn, saida),
          gt(reservations.checkOut, entrada),
        ),
      ),
  );
}

/** Quantas unidades livres cada suíte tem no período. */
export async function getAvailability(
  stay: Pick<Stay, "entrada" | "saida">,
): Promise<Map<string, number>> {
  const rows = await getDb()
    .select({ suite: rooms.suite, free: count() })
    .from(rooms)
    .where(roomIsFree(stay))
    .groupBy(rooms.suite);
  return new Map(rows.map((row) => [row.suite, row.free]));
}

// Sem 0/O e 1/I, para o código poder ser ditado por telefone.
const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const createCode = () =>
  "AR-" +
  Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(32)]).join("");

export type BookingResult =
  | { ok: true; id: string; code: string }
  | { ok: false; reason: "sold-out" | "too-many-guests" | "declined" };

export async function createReservation(
  stay: Stay,
  guest: Guest,
  payment: Payment = { pagamento: "credito", cenario: "aprovado" },
): Promise<BookingResult> {
  const suite = getSuite(guest.suite)!;
  if (stay.hospedes > suite.maxGuests)
    return { ok: false, reason: "too-many-guests" };

  if (payment.cenario === "recusado") return { ok: false, reason: "declined" };

  const { totalCents } = quote(suite.nightlyCents, stay.entrada, stay.saida);

  return getDb().transaction(async (tx) => {
    // Uma reserva por vez em cada suíte. Só com a constraint, pedidos
    // simultâneos podiam se recusar mutuamente e deixar um quarto vazio.
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtext(${`suite:${suite.slug}`}))`,
    );
    const [room] = await tx
      .select({ id: rooms.id })
      .from(rooms)
      .where(and(eq(rooms.suite, suite.slug), roomIsFree(stay)))
      .orderBy(asc(rooms.id))
      .limit(1);
    if (!room) return { ok: false, reason: "sold-out" } as const;

    const [row] = await tx
      .insert(reservations)
      .values({
        code: createCode(),
        roomId: room.id,
        checkIn: stay.entrada,
        checkOut: stay.saida,
        guests: stay.hospedes,
        guestName: guest.nome,
        guestEmail: guest.email,
        notes: guest.observacoes,
        totalCents,
        paymentMethod: payment.pagamento,
        paymentStatus: payment.cenario === "pendente" ? "pending" : "approved",
      })
      .returning({ id: reservations.id, code: reservations.code });
    return { ok: true, ...row } as const;
  });
}

export async function getReservation(id: string) {
  const [row] = await getDb()
    .select({
      id: reservations.id,
      code: reservations.code,
      suite: rooms.suite,
      unit: rooms.number,
      checkIn: reservations.checkIn,
      checkOut: reservations.checkOut,
      guests: reservations.guests,
      guestName: reservations.guestName,
      guestEmail: reservations.guestEmail,
      notes: reservations.notes,
      totalCents: reservations.totalCents,
      status: reservations.status,
      paymentMethod: reservations.paymentMethod,
      paymentStatus: reservations.paymentStatus,
      arrivedAt: reservations.arrivedAt,
      departedAt: reservations.departedAt,
      createdAt: reservations.createdAt,
    })
    .from(reservations)
    .innerJoin(rooms, eq(rooms.id, reservations.roomId))
    .where(eq(reservations.id, id));
  return row && { ...row, suite: row.suite as SuiteSlug };
}

export async function findReservationId(code: string, email: string) {
  const [row] = await getDb()
    .select({ id: reservations.id })
    .from(reservations)
    .where(and(eq(reservations.code, code), eq(reservations.guestEmail, email)));
  return row?.id;
}

/** Cancela se ainda estiver no prazo. O prazo é conferido no próprio UPDATE. */
export async function cancelReservation(id: string): Promise<boolean> {
  const rows = await getDb()
    .update(reservations)
    .set({ status: "cancelled" })
    .where(
      and(
        eq(reservations.id, id),
        eq(reservations.status, "confirmed"),
        gt(
          reservations.checkIn,
          addDays(todayAtResort(), FREE_CANCELLATION_DAYS - 1),
        ),
      ),
    )
    .returning({ id: reservations.id });
  return rows.length > 0;
}

/** Simula a compensação de um pagamento pendente. */
export async function settlePayment(id: string): Promise<boolean> {
  const rows = await getDb()
    .update(reservations)
    .set({ paymentStatus: "approved" })
    .where(
      and(
        eq(reservations.id, id),
        eq(reservations.status, "confirmed"),
        eq(reservations.paymentStatus, "pending"),
      ),
    )
    .returning({ id: reservations.id });
  return rows.length > 0;
}
