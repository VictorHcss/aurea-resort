import { and, asc, count, desc, eq, gt, gte, ilike, isNotNull, isNull, lt, lte, ne, notExists, or, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { getDb } from "@/db";
import { conversations, reservations, rooms } from "@/db/schema";
import { addDays, todayAtResort } from "./dates";
import type { Operation } from "./reservation-view";
import { settlePayment } from "./reservations";

const PAGE_SIZE = 12;

const summary = {
  id: reservations.id,
  code: reservations.code,
  unit: rooms.number,
  suite: rooms.suite,
  guestName: reservations.guestName,
  guests: reservations.guests,
  checkIn: reservations.checkIn,
  checkOut: reservations.checkOut,
  status: reservations.status,
  paymentStatus: reservations.paymentStatus,
  arrivedAt: reservations.arrivedAt,
  departedAt: reservations.departedAt,
};

const summaries = () =>
  getDb().select(summary).from(reservations).innerJoin(rooms, eq(rooms.id, reservations.roomId));

export type ReservationSummary = Awaited<ReturnType<typeof summaries>>[number];

const active = eq(reservations.status, "confirmed");
const inHouse = and(active, isNotNull(reservations.arrivedAt), isNull(reservations.departedAt));
const waiting = and(active, isNull(reservations.arrivedAt));

/** Tudo o que a recepção precisa resolver no dia. */
export async function getBoard(today = todayAtResort()) {
  const db = getDb();
  const [arrivals, departures, [occupied], [units], [pending], [unanswered]] = await Promise.all([
    summaries()
      .where(
        and(
          active,
          or(
            eq(reservations.checkIn, today),
            // Quem devia ter chegado antes e ainda tem noites pela frente.
            and(isNull(reservations.arrivedAt), lt(reservations.checkIn, today), gt(reservations.checkOut, today)),
          ),
        ),
      )
      .orderBy(asc(reservations.checkIn), asc(rooms.number)),
    summaries()
      .where(
        and(
          active,
          isNotNull(reservations.arrivedAt),
          or(
            eq(reservations.checkOut, today),
            and(isNull(reservations.departedAt), lt(reservations.checkOut, today)),
          ),
        ),
      )
      .orderBy(asc(reservations.checkOut), asc(rooms.number)),
    db
      .select({ total: count() })
      .from(reservations)
      .where(and(active, isNull(reservations.departedAt), lte(reservations.checkIn, today), gt(reservations.checkOut, today))),
    db.select({ total: count() }).from(rooms),
    db
      .select({ total: count() })
      .from(reservations)
      .where(and(waiting, eq(reservations.paymentStatus, "pending"), gt(reservations.checkOut, today))),
    db.select({ total: count() }).from(conversations).where(eq(conversations.awaitingReply, true)),
  ]);
  return {
    arrivals,
    departures,
    occupied: occupied.total,
    units: units.total,
    pending: pending.total,
    unanswered: unanswered.total,
  };
}

export const reservationFilters = {
  proximas: "Próximas",
  hospedados: "Hospedados",
  pendentes: "Pagamento pendente",
  concluidas: "Concluídas",
  canceladas: "Canceladas",
  todas: "Todas",
} as const;
export type ReservationFilter = keyof typeof reservationFilters;

export async function searchReservations({
  filter,
  text,
  page,
}: {
  filter: ReservationFilter;
  text: string;
  page: number;
}) {
  const today = todayAtResort();
  const conditions: Record<ReservationFilter, SQL | undefined> = {
    proximas: and(waiting, gt(reservations.checkOut, today)),
    hospedados: inHouse,
    pendentes: and(waiting, eq(reservations.paymentStatus, "pending"), gt(reservations.checkOut, today)),
    concluidas: and(active, or(isNotNull(reservations.departedAt), and(isNull(reservations.arrivedAt), lte(reservations.checkOut, today)))),
    canceladas: eq(reservations.status, "cancelled"),
    todas: undefined,
  };
  // % e _ digitados são texto, não curingas.
  const pattern = `%${text.replace(/[\\%_]/g, "\\$&")}%`;
  const where = and(
    conditions[filter],
    text
      ? or(
          ilike(reservations.guestName, pattern),
          ilike(reservations.guestEmail, pattern),
          ilike(reservations.code, pattern),
          ilike(rooms.number, pattern),
        )
      : undefined,
  );
  const past = filter === "concluidas" || filter === "canceladas" || filter === "todas";
  const [items, [found]] = await Promise.all([
    summaries()
      .where(where)
      .orderBy(past ? desc(reservations.checkIn) : asc(reservations.checkIn), asc(reservations.id))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    getDb()
      .select({ total: count() })
      .from(reservations)
      .innerJoin(rooms, eq(rooms.id, reservations.roomId))
      .where(where),
  ]);
  return { items, total: found.total, pages: Math.max(1, Math.ceil(found.total / PAGE_SIZE)) };
}

/** Unidades e suas reservas ativas em uma janela de dias. */
export async function getOccupancy(from: string, days: number) {
  const [units, stays] = await Promise.all([
    getDb().select().from(rooms).orderBy(asc(rooms.id)),
    summaries()
      .where(and(active, lt(reservations.checkIn, addDays(from, days)), gte(reservations.checkOut, from)))
      .orderBy(asc(reservations.checkIn)),
  ]);
  return units.map((unit) => ({ ...unit, stays: stays.filter((stay) => stay.unit === unit.number) }));
}

const changed = async (set: Partial<typeof reservations.$inferInsert>, where: SQL | undefined) =>
  (await getDb().update(reservations).set(set).where(where).returning({ id: reservations.id })).length > 0;

/** Ninguém de outra reserva está na unidade. Vale na troca de hóspedes do dia. */
function unitIsEmpty() {
  const other = alias(reservations, "other");
  return notExists(
    getDb()
      .select({ id: other.id })
      .from(other)
      .where(
        and(
          eq(other.roomId, reservations.roomId),
          ne(other.id, reservations.id),
          eq(other.status, "confirmed"),
          isNotNull(other.arrivedAt),
          isNull(other.departedAt),
        ),
      ),
  );
}

/** Executa uma ação da recepção. As condições ficam no UPDATE, sem corrida. */
export async function operate(id: string, operation: Operation, today = todayAtResort()): Promise<boolean> {
  const target = eq(reservations.id, id);
  const notOver = gt(reservations.checkOut, today);
  switch (operation) {
    case "compensar":
      return settlePayment(id);
    case "checkin":
      return changed(
        { arrivedAt: new Date() },
        and(target, waiting, notOver, eq(reservations.paymentStatus, "approved"), lte(reservations.checkIn, today), unitIsEmpty()),
      );
    case "checkout":
      return changed({ departedAt: new Date() }, and(target, inHouse));
    case "cancelar":
      return changed({ status: "cancelled" }, and(target, waiting, notOver));
    case "desfazer":
      // Desfaz só o último passo: primeiro a saída, depois a entrada.
      return (
        (await changed(
          { departedAt: null },
          and(target, active, isNotNull(reservations.departedAt), gte(reservations.checkOut, today), unitIsEmpty()),
        )) || changed({ arrivedAt: null }, and(target, inHouse))
      );
  }
}
