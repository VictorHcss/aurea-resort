import "dotenv/config";
import { and, notExists, notInArray, eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { suites } from "@/content/suites";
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
  await db.$client.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
