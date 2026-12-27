import assert from "node:assert/strict";
import { test } from "node:test";
import { addMonths, monthGrid, pickStayDay, sameDayIn } from "@/lib/calendar";
import { addDays, formatDateRange, isIsoDate, nightsBetween, todayAtResort } from "@/lib/dates";
import { quote } from "@/lib/pricing";
import { dishes, drinks, snacks } from "@/content/menu";
import { findDishes, findDrinks } from "@/lib/menu";
import { countdown } from "@/lib/reservation-view";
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

test("calendário: meses, grade e virada de ano", () => {
  assert.equal(addMonths("2026-12", 1), "2027-01");
  assert.equal(addMonths("2027-01", -1), "2026-12");
  assert.equal(sameDayIn("2027-02", "2027-01-31"), "2027-02-28");
  const may = monthGrid("2027-05");
  assert.equal(may.length, 6);
  // 1º de maio de 2027 é sábado.
  assert.deepEqual(may[0], [null, null, null, null, null, null, "2027-05-01"]);
  assert.equal(may.flat().filter(Boolean).length, 31);
});

test("calendário: trocar a entrada só mexe na saída quando precisa", () => {
  const limits = { min: 2, max: 21 };
  const range = { entrada: "2027-05-13", saida: "2027-05-17" };
  const pick = (editing: "entrada" | "saida", day: string) => pickStayDay(range, editing, day, limits);
  assert.deepEqual(pick("entrada", "2027-05-14").range, { entrada: "2027-05-14", saida: "2027-05-17" });
  assert.deepEqual(pick("entrada", "2027-05-16").range, { entrada: "2027-05-16", saida: "2027-05-18" });
  assert.deepEqual(pick("entrada", "2027-04-01").range, { entrada: "2027-04-01", saida: "2027-04-03" });
  assert.deepEqual(pick("saida", "2027-05-20"), { range: { entrada: "2027-05-13", saida: "2027-05-20" }, next: "entrada" });
  // Um dia antes da entrada recomeça a escolha.
  assert.equal(pick("saida", "2027-05-10").next, "saida");
});

test("textos da estadia: período e contagem", () => {
  assert.equal(formatDateRange("2027-05-13", "2027-05-17"), "13 a 17 de maio de 2027");
  assert.equal(formatDateRange("2026-12-30", "2027-01-02"), "30 de dezembro de 2026 a 2 de janeiro de 2027");
  assert.equal(countdown("2027-05-13", "2027-05-17", "2027-05-10"), "Faltam 3 dias");
  assert.equal(countdown("2027-05-13", "2027-05-17", "2027-05-12"), "É amanhã");
  assert.equal(countdown("2027-05-13", "2027-05-17", "2027-05-18"), "Estadia concluída");
});

test("cardápio: dieta e alergênicos não se contradizem", () => {
  for (const { name, diet, allergens } of dishes) {
    if (diet) assert.ok(!allergens.includes("peixe"), name);
    if (diet === "vegano") assert.ok(!allergens.includes("leite") && !allergens.includes("ovos"), name);
  }
  for (const snack of snacks) assert.ok(drinks.some(({ name }) => name === snack.drink), snack.drink);
});

test("cardápio: restrições se somam e vegano também é vegetariano", () => {
  const names = (...diets: Parameters<typeof findDishes>[2]) => findDishes(dishes, "jantar", diets).map(({ name }) => name);
  assert.ok(names("vegetariano").includes("Pinhão na brasa"));
  assert.ok(!names("vegetariano").includes("Truta da serra"));
  assert.deepEqual(names("vegano", "semCastanhas", "semGluten"), ["Pinhão na brasa", "Creme de mandioquinha", "Sorbet de amora"]);
  assert.ok(findDrinks(drinks, "semAlcool").every(({ strength }) => strength === 0));
});
