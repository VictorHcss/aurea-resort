import "dotenv/config";
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { conversations, reservations, rooms } from "@/db/schema";
import {
  attachToReservation, ensureForReservation, findByReservation, findByVisitor, getConversation, getInbox,
  MAX_PER_MINUTE, post, readThread, startVisitor, VISITOR_DAYS,
} from "@/lib/chat";
import { addDays, todayAtResort } from "@/lib/dates";
import { receptionIsOpen } from "@/lib/chat-view";

const email = "teste-chat@example.com";
const today = todayAtResort();

const visitor = async () => {
  const started = await startVisitor({ name: "Visitante", email });
  assert.ok(started);
  return started;
};

async function reserve(code: string, from: number) {
  const db = getDb();
  await db.insert(rooms).values({ suite: "teste-chat", number: "TESTE-C" }).onConflictDoNothing();
  const [room] = await db.select().from(rooms).where(eq(rooms.number, "TESTE-C"));
  const [row] = await db
    .insert(reservations)
    .values({
      code, roomId: room.id, checkIn: addDays(today, from), checkOut: addDays(today, from + 2),
      guests: 1, guestName: "Com Reserva", guestEmail: email, totalCents: 1,
    })
    .returning();
  return row.id;
}

after(async () => {
  await getDb().delete(reservations).where(eq(reservations.guestEmail, email));
  await getDb().delete(conversations).where(eq(conversations.email, email));
  await getDb().delete(rooms).where(eq(rooms.suite, "teste-chat"));
  await getDb().$client.end();
});

test("a conversa espera resposta até a recepção responder", async () => {
  const { id, token } = await visitor();
  const waiting = async () => (await getInbox(false)).some((item) => item.id === id);
  assert.equal(await waiting(), false);
  const question = await post(id, "guest", "Tem vaga?");
  assert.equal(await waiting(), true);
  const answer = await post(id, "staff", "Tem sim.");
  assert.equal(await waiting(), false);
  assert.ok(question && answer);
  assert.equal((await getConversation(id))?.preview, "Tem sim.");

  const read = async (options = {}) => readThread(await findByVisitor(token), options);
  assert.deepEqual((await read()).messages.map((m) => m.body), ["Tem vaga?", "Tem sim."]);
  assert.equal((await read()).seen, 0);
  assert.deepEqual((await read({ after: question.id })).messages.map((m) => m.id), [answer.id]);
  // Um `after` inventado não marca como vistas mensagens que ainda virão.
  assert.equal((await read({ after: 2 ** 31 - 1, markSeen: true })).seen, answer.id);
  assert.equal(await findByVisitor("outro-token"), undefined);
});

test("o limite por minuto vale também para envios simultâneos, e não para a equipe", async () => {
  const { id } = await visitor();
  const sent = await Promise.all(Array.from({ length: MAX_PER_MINUTE + 4 }, () => post(id, "guest", "oi")));
  assert.equal(sent.filter(Boolean).length, MAX_PER_MINUTE);
  assert.ok(await post(id, "staff", "Oi!"));
});

test("a conversa do visitante acompanha a primeira reserva, e só ela", async () => {
  const { id, token } = await visitor();
  await post(id, "guest", "Quero reservar");
  const first = await reserve("AR-TESTC1", 1);
  const second = await reserve("AR-TESTC2", 5);
  await attachToReservation(token, first, { name: "Com Reserva", email });
  await attachToReservation(token, second, { name: "Com Reserva", email });
  assert.equal((await findByReservation(first))?.id, id);
  assert.equal(await findByReservation(second), undefined);
  assert.equal(await ensureForReservation(first), id);
  const ids = await Promise.all([ensureForReservation(second), ensureForReservation(second)]);
  assert.ok(ids[0] && ids[0] !== id);
  assert.equal(ids[0], ids[1]);
  assert.equal(await ensureForReservation("11111111-1111-4111-8111-111111111111"), undefined);
});

test("o navegador perde a conversa parada depois do prazo", async () => {
  const { id, token } = await visitor();
  await getDb()
    .update(conversations)
    .set({ lastMessageAt: sql`now() - make_interval(days => ${VISITOR_DAYS + 1})` })
    .where(eq(conversations.id, id));
  assert.equal(await findByVisitor(token), undefined);
});

test("o horário de atendimento é o do resort", () => {
  assert.equal(receptionIsOpen(new Date("2027-05-13T10:59:00Z")), false);
  assert.equal(receptionIsOpen(new Date("2027-05-13T11:00:00Z")), true);
  assert.equal(receptionIsOpen(new Date("2027-05-13T22:59:00Z")), true);
  assert.equal(receptionIsOpen(new Date("2027-05-13T23:00:00Z")), false);
});
