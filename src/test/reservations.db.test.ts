import "dotenv/config";
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { eq } from "drizzle-orm";
import { getSuite } from "@/content/suites";
import { getDb } from "@/db";
import { reservations, rooms } from "@/db/schema";
import { addDays, todayAtResort } from "@/lib/dates";
import {
  cancelReservation,
  createReservation,
  findReservationId,
  getAvailability,
  getReservation,
  settlePayment,
} from "@/lib/reservations";

const email = "teste-automatizado@example.com";
const suite = getSuite("suite-horizonte")!;
const guest = { suite: suite.slug, nome: "Teste", email, observacoes: "" };
// Além do limite de reservas do site, para nunca cruzar com dados reais.
const entrada = addDays(todayAtResort(), 900);
const stay = { entrada, saida: addDays(entrada, 3), hospedes: 2 };

after(async () => {
  await getDb().delete(reservations).where(eq(reservations.guestEmail, email));
  await getDb().delete(rooms).where(eq(rooms.suite, "teste"));
  await getDb().$client.end();
});

test("12 pedidos simultâneos nunca vendem mais do que as unidades", async () => {
  const results = await Promise.all(
    Array.from({ length: 12 }, () => createReservation(stay, guest)),
  );
  const booked = results.filter((r) => r.ok);
  assert.equal(booked.length, suite.units.length);
  assert.equal((await getAvailability(stay)).get(suite.slug) ?? 0, 0);

  // Quem chega no dia da saída encontra o quarto livre.
  const next = { entrada: stay.saida, saida: addDays(stay.saida, 2) };
  assert.equal((await getAvailability(next)).get(suite.slug), suite.units.length);

  // Cancelar devolve a unidade e só funciona uma vez.
  assert.equal(await cancelReservation(booked[0].id), true);
  assert.equal(await cancelReservation(booked[0].id), false);
  assert.equal((await getAvailability(stay)).get(suite.slug), 1);

  assert.equal(await findReservationId(booked[0].code, email), booked[0].id);
  assert.equal(await findReservationId(booked[0].code, "x@example.com"), undefined);
});

test("respeita a lotação e o prazo de cancelamento", async () => {
  const crowded = await createReservation({ ...stay, hospedes: 3 }, guest);
  assert.deepEqual(crowded, { ok: false, reason: "too-many-guests" });

  // Unidade só deste teste, para não esbarrar em reservas próximas de verdade.
  const [room] = await getDb()
    .insert(rooms)
    .values({ suite: "teste", number: "TESTE" })
    .returning();
  const [row] = await getDb()
    .insert(reservations)
    .values({
      code: "AR-TESTE",
      roomId: room.id,
      checkIn: entrada,
      checkOut: stay.saida,
      guests: 1,
      guestName: "Teste",
      guestEmail: email,
      totalCents: 1,
    })
    .returning();
  const today = todayAtResort();
  const setCheckIn = (days: number) =>
    getDb()
      .update(reservations)
      .set({
        status: "confirmed",
        checkIn: addDays(today, days),
        checkOut: addDays(today, days + 1),
      })
      .where(eq(reservations.id, row.id));
  await setCheckIn(6);
  assert.equal(await cancelReservation(row.id), false);
  await setCheckIn(7);
  assert.equal(await cancelReservation(row.id), true);
});

test("pagamento: recusado não reserva, pendente segura a unidade e compensa uma vez", async () => {
  const later = { entrada: addDays(entrada, 30), saida: addDays(entrada, 32), hospedes: 2 };
  const free = async () => (await getAvailability(later)).get(suite.slug);

  const declined = await createReservation(later, guest, { pagamento: "credito", cenario: "recusado" });
  assert.deepEqual(declined, { ok: false, reason: "declined" });
  assert.equal(await free(), suite.units.length);

  const pending = await createReservation(later, guest, { pagamento: "pix", cenario: "pendente" });
  assert.ok(pending.ok);
  assert.equal(await free(), suite.units.length - 1);
  assert.equal((await getReservation(pending.id))?.paymentStatus, "pending");
  assert.equal(await settlePayment(pending.id), true);
  assert.equal(await settlePayment(pending.id), false);
  assert.equal((await getReservation(pending.id))?.paymentStatus, "approved");
});
