import "dotenv/config";
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { reservations, rooms, staff } from "@/db/schema";
import { addDays, todayAtResort } from "@/lib/dates";
import { getBoard, operate, searchReservations } from "@/lib/reception";
import { allowedOperations } from "@/lib/reservation-view";
import { findStaff, saveStaff, signIn, signOut } from "@/lib/staff";

const email = "teste-recepcao@example.com";
const today = todayAtResort();
let id = "";

before(async () => {
  const [room] = await getDb()
    .insert(rooms)
    .values({ suite: "teste-recepcao", number: "TESTE-R" })
    .returning();
  const [row] = await getDb()
    .insert(reservations)
    .values({
      code: "AR-TESTER",
      roomId: room.id,
      checkIn: today,
      checkOut: addDays(today, 2),
      guests: 1,
      guestName: "100% Teste_R",
      guestEmail: email,
      totalCents: 1,
      paymentStatus: "pending",
    })
    .returning();
  id = row.id;
});

after(async () => {
  await getDb().delete(reservations).where(eq(reservations.guestEmail, email));
  await getDb().delete(rooms).where(eq(rooms.suite, "teste-recepcao"));
  await getDb().delete(staff).where(eq(staff.email, email));
  await getDb().$client.end();
});

test("a estadia segue a ordem: pagamento, check-in, check-out", async () => {
  const current = async () =>
    (
      await getDb().select().from(reservations).where(eq(reservations.id, id))
    )[0];
  assert.deepEqual(allowedOperations(await current(), today), [
    "compensar",
    "cancelar",
  ]);
  assert.equal(await operate(id, "checkin"), false);
  assert.equal(await operate(id, "checkout"), false);
  assert.equal(await operate(id, "compensar"), true);
  assert.equal(await operate(id, "checkin", addDays(today, -1)), false);
  // O hóspede anterior ainda está na unidade.
  const [{ roomId }] = [await current()];
  const [previous] = await getDb()
    .insert(reservations)
    .values({
      code: "AR-ANTES",
      roomId,
      checkIn: addDays(today, -2),
      checkOut: today,
      guests: 1,
      guestName: "Anterior",
      guestEmail: email,
      totalCents: 1,
      arrivedAt: new Date(),
    })
    .returning();
  assert.equal(await operate(id, "checkin"), false);
  assert.equal(await operate(previous.id, "checkout"), true);
  assert.equal(await operate(id, "checkin"), true);
  assert.equal(await operate(previous.id, "desfazer"), false);
  assert.equal(await operate(id, "checkin"), false);
  assert.equal(await operate(id, "cancelar"), false);
  assert.equal(await operate(id, "checkout"), true);
  assert.deepEqual(allowedOperations(await current(), today), ["desfazer"]);
  assert.equal(await operate(id, "desfazer"), true);
  assert.deepEqual(allowedOperations(await current(), today), [
    "checkout",
    "desfazer",
  ]);
  assert.equal(await operate(id, "desfazer"), true);
  assert.equal(await operate(id, "desfazer"), false);
  assert.ok((await getBoard()).arrivals.some((stay) => stay.id === id));
  assert.equal(await operate(id, "cancelar"), true);
  assert.deepEqual(allowedOperations(await current(), today), []);
});

test("a busca trata % e _ como texto", async () => {
  const find = async (text: string) =>
    (await searchReservations({ filter: "todas", text, page: 1 })).items.map(
      (item) => item.id,
    );
  assert.deepEqual(await find("100% Teste_R"), [id]);
  assert.deepEqual(await find("100_ Teste%R"), []);
  assert.deepEqual(await find("ar-tester"), [id]);
});

test("acesso: sessão, saída, bloqueio e troca de senha", async () => {
  await saveStaff({ name: "Teste", email, password: "senha-de-teste-1" });
  const token = await signIn(email.toUpperCase(), "senha-de-teste-1");
  assert.ok(token);
  assert.equal((await findStaff(token))?.name, "Teste");
  assert.equal(await findStaff("outro-token"), undefined);
  await signOut(token);
  assert.equal(await findStaff(token), undefined);
  assert.equal(
    await signIn("ninguem@example.com", "senha-de-teste-1"),
    undefined,
  );

  // Cinco erros de uma vez já bloqueiam, mesmo com a senha certa depois.
  await Promise.all(Array.from({ length: 5 }, () => signIn(email, "errada")));
  assert.equal(await signIn(email, "senha-de-teste-1"), undefined);

  await saveStaff({ name: "Teste", email, password: "senha-de-teste-2" });
  assert.equal(await signIn(email, "senha-de-teste-1"), undefined);
  assert.ok(await signIn(email, "senha-de-teste-2"));
});
