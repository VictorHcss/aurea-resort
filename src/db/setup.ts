import "dotenv/config";
import { and, notExists, notInArray, eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { suites } from "@/content/suites";
import { saveStaff } from "@/lib/staff";
import { getDb } from ".";
import { reservations, rooms } from "./schema";

async function main() {
  const db = getDb();
  await migrate(db, { migrationsFolder: "drizzle" });
  // Unidades que saíram do conteúdo e nunca foram reservadas.
  await db.delete(rooms).where(
    and(
      notInArray(rooms.number, suites.flatMap((s) => s.units)),
      notExists(
        db.select().from(reservations).where(eq(reservations.roomId, rooms.id)),
      ),
    ),
  );
  await db
    .insert(rooms)
    .values(
      suites.flatMap((s) => s.units.map((number) => ({ suite: s.slug, number }))),
    )
    .onConflictDoNothing();
  console.log("Banco pronto: migrações aplicadas e unidades cadastradas.");

  const { RECEPCAO_EMAIL: email, RECEPCAO_SENHA: password } = process.env;
  if (email && password) {
    await saveStaff({ name: "Recepção Áurea", email, password });
    console.log("Acesso da recepção pronto em /recepcao.");
  } else {
    console.log("Sem RECEPCAO_EMAIL e RECEPCAO_SENHA no .env: a recepção fica sem acesso.");
  }
  await db.$client.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
