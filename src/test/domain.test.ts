import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, isIsoDate, nightsBetween, todayAtResort } from "@/lib/dates";
import { quote } from "@/lib/pricing";
import { staySchema } from "@/lib/stay";

test("datas: valida o calendário e atravessa meses", () => {
  assert.equal(isIsoDate("2027-02-29"), false);
  assert.equal(isIsoDate("2028-02-29"), true);
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(nightsBetween("2027-02-27", "2027-03-02"), 3);
});

test("preço: separa dia de semana e fim de semana", () => {
  // Quinta 11/03/2027 a domingo 14/03/2027: 1 noite comum e 2 de fim de semana.
  const q = quote(100_000, "2027-03-11", "2027-03-14");
  assert.equal(q.nights, 3);
  assert.equal(q.totalCents, 100_000 + 2 * 115_000);
  assert.equal(q.lines.reduce((sum, l) => sum + l.cents, 0), q.totalCents);
});

test("preço: alta temporada não acumula com fim de semana", () => {
  // 9 e 10/01 na alta temporada; 11/01/2027 é segunda-feira comum.
  const q = quote(100_000, "2027-01-09", "2027-01-12");
  assert.equal(q.totalCents, 2 * 140_000 + 100_000);
});

test("estadia: aplica mínimo de noites e recusa o passado", () => {
  const today = todayAtResort();
  const parse = (entrada: string, saida: string) =>
    staySchema.safeParse({ entrada, saida, hospedes: "2" }).success;
  assert.equal(parse(today, addDays(today, 2)), true);
  assert.equal(parse(today, addDays(today, 1)), false);
  assert.equal(parse(addDays(today, -1), addDays(today, 3)), false);
  assert.equal(parse("", ""), false);
});
