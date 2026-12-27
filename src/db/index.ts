import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

function createDb() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Defina DATABASE_URL (veja .env.example).");
  // prepare: false mantém compatibilidade com poolers como o do Supabase/Neon.
  const client = postgres(url, { connect_timeout: 5, prepare: false, onnotice: () => {} });
  return drizzle(client, { schema });
}

// Em desenvolvimento o módulo recarrega; o global evita vazar conexões.
const globalForDb = globalThis as { aureaDb?: ReturnType<typeof createDb> };

/** Conecta só no primeiro uso, para o build não depender do banco. */
export function getDb() {
  return (globalForDb.aureaDb ??= createDb());
}
