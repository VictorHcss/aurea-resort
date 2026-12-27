import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { and, eq, gt, isNull, lt, or, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { staff, staffSessions } from "@/db/schema";
import { createToken, hashToken } from "./token";

export const SESSION_HOURS = 12;
export const MAX_ATTEMPTS = 5;
export const LOCK_MINUTES = 15;

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, 64, { N: 2 ** 16, r: 8, p: 1, maxmem: 2 ** 27 }, (error, key) =>
      error ? reject(error) : resolve(key),
    ),
  );

async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt)).toString("hex")}`;
}

async function matches(password: string, stored: string) {
  const [salt, key] = stored.split(":").map((part) => Buffer.from(part, "hex"));
  return timingSafeEqual(await derive(password, salt), key);
}

// Conferido quando o e-mail não existe, para a resposta levar o mesmo tempo.
const NOBODY = `${"0".repeat(32)}:${"0".repeat(128)}`;

/** Cria ou atualiza um acesso. Trocar a senha encerra as sessões abertas. */
export async function saveStaff({ name, email, password }: { name: string; email: string; password: string }) {
  const db = getDb();
  const address = email.trim().toLowerCase();
  const [current] = await db.select().from(staff).where(eq(staff.email, address));
  if (current && (await matches(password, current.passwordHash))) return;
  const passwordHash = await hashPassword(password);
  if (!current) {
    await db.insert(staff).values({ name, email: address, passwordHash });
    return;
  }
  await db.update(staff).set({ passwordHash, failedAttempts: 0, lockedUntil: null }).where(eq(staff.id, current.id));
  await db.delete(staffSessions).where(eq(staffSessions.staffId, current.id));
}

/**
 * Abre uma sessão e devolve o token, ou nada se o acesso não vale. A tentativa
 * é contada antes de conferir a senha: assim, muitos pedidos ao mesmo tempo não
 * escapam do limite. Acertar a senha zera a contagem.
 */
export async function signIn(email: string, password: string): Promise<string | undefined> {
  const db = getDb();
  const [person] = await db
    .update(staff)
    .set({
      failedAttempts: sql`${staff.failedAttempts} + 1`,
      lockedUntil: sql`case when ${staff.failedAttempts} + 1 >= ${MAX_ATTEMPTS} then now() + make_interval(mins => ${LOCK_MINUTES}) end`,
    })
    .where(
      and(
        eq(staff.email, email.trim().toLowerCase()),
        or(isNull(staff.lockedUntil), lt(staff.lockedUntil, sql`now()`)),
      ),
    )
    .returning();
  const valid = await matches(password, person?.passwordHash ?? NOBODY);
  if (!person || !valid) return;

  const token = createToken();
  await db.update(staff).set({ failedAttempts: 0, lockedUntil: null }).where(eq(staff.id, person.id));
  await db.delete(staffSessions).where(lt(staffSessions.expiresAt, sql`now()`));
  await db.insert(staffSessions).values({
    tokenHash: hashToken(token),
    staffId: person.id,
    expiresAt: new Date(Date.now() + SESSION_HOURS * 3_600_000),
  });
  return token;
}

export async function findStaff(token: string) {
  const [person] = await getDb()
    .select({ id: staff.id, name: staff.name })
    .from(staffSessions)
    .innerJoin(staff, eq(staff.id, staffSessions.staffId))
    .where(and(eq(staffSessions.tokenHash, hashToken(token)), gt(staffSessions.expiresAt, sql`now()`)));
  return person;
}

export async function signOut(token: string) {
  await getDb().delete(staffSessions).where(eq(staffSessions.tokenHash, hashToken(token)));
}
