import { and, asc, count, desc, eq, exists, gt, isNull, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { chatMessages, conversations, reservations, rooms } from "@/db/schema";
import { receptionIsOpen, type ChatMessage, type Thread } from "./chat-view";
import { createToken, hashToken } from "./token";

/** Dias sem escrever até o navegador de quem não reservou perder a conversa. */
export const VISITOR_DAYS = 30;
/** Mensagens que um hóspede ou visitante pode enviar por minuto. */
export const MAX_PER_MINUTE = 8;
/** Conversas novas de visitantes por minuto, somando o site inteiro. */
export const MAX_NEW_PER_MINUTE = 20;
const PAGE = 200;

type Conversation = typeof conversations.$inferSelect;

const lastMinute = sql`now() - interval '1 minute'`;

const present = ({ id, author, body, createdAt }: typeof chatMessages.$inferSelect): ChatMessage => ({
  id,
  author,
  body,
  at: createdAt.toISOString(),
});

export async function findByVisitor(token: string): Promise<Conversation | undefined> {
  const [row] = await getDb()
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.visitorHash, hashToken(token)),
        gt(conversations.lastMessageAt, sql`now() - make_interval(days => ${VISITOR_DAYS})`),
      ),
    );
  return row;
}

export async function findByReservation(reservationId: string): Promise<Conversation | undefined> {
  const [row] = await getDb().select().from(conversations).where(eq(conversations.reservationId, reservationId));
  return row;
}

/** Abre a conversa de um visitante. Devolve nada se o site passou do limite. */
export async function startVisitor(person: { name: string; email?: string; subject?: string }) {
  return getDb().transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('conversas-novas'))`);
    const [recent] = await tx
      .select({ total: count() })
      .from(conversations)
      .where(and(isNull(conversations.reservationId), gt(conversations.createdAt, lastMinute)));
    if (recent.total >= MAX_NEW_PER_MINUTE) return;
    const token = createToken();
    const [row] = await tx
      .insert(conversations)
      .values({ ...person, visitorHash: hashToken(token) })
      .returning({ id: conversations.id });
    return { id: row.id, token };
  });
}

/** A conversa de uma reserva, criada no primeiro uso. */
export async function ensureForReservation(reservationId: string): Promise<string | undefined> {
  const db = getDb();
  const [reservation] = await db
    .select({ name: reservations.guestName, email: reservations.guestEmail })
    .from(reservations)
    .where(eq(reservations.id, reservationId));
  if (!reservation) return;
  await db
    .insert(conversations)
    .values({ reservationId, ...reservation })
    .onConflictDoNothing({ target: conversations.reservationId });
  return (await findByReservation(reservationId))?.id;
}

/** Leva para a reserva a conversa que a pessoa começou antes de reservar. */
export async function attachToReservation(
  token: string,
  reservationId: string,
  guest: { name: string; email: string },
) {
  const current = await findByVisitor(token);
  if (!current) return;
  await getDb()
    .update(conversations)
    .set({ reservationId, ...guest })
    .where(and(eq(conversations.id, current.id), isNull(conversations.reservationId)));
}

/** Guarda uma mensagem. Devolve nada se quem escreve passou do limite. */
export async function post(
  conversationId: string,
  author: ChatMessage["author"],
  body: string,
): Promise<ChatMessage | undefined> {
  return getDb().transaction(async (tx) => {
    // Uma mensagem por vez em cada conversa: os ids seguem a ordem de chegada
    // e envios simultâneos não escapam do limite.
    const [locked] = await tx
      .select({ id: conversations.id })
      .from(conversations)
      .where(eq(conversations.id, conversationId))
      .for("update");
    if (!locked) return;
    if (author === "guest") {
      const [recent] = await tx
        .select({ total: count() })
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.conversationId, conversationId),
            eq(chatMessages.author, "guest"),
            gt(chatMessages.createdAt, lastMinute),
          ),
        );
      if (recent.total >= MAX_PER_MINUTE) return;
    }
    const [row] = await tx.insert(chatMessages).values({ conversationId, author, body }).returning();
    await tx
      .update(conversations)
      .set({ awaitingReply: author === "guest", lastMessageAt: row.createdAt })
      .where(eq(conversations.id, conversationId));
    return present(row);
  });
}

/** Mensagens depois de `after`. Com `markSeen`, conta como lidas pelo hóspede. */
export async function readThread(
  conversation: Pick<Conversation, "id" | "guestReadId"> | undefined,
  { after = 0, markSeen = false } = {},
): Promise<Thread> {
  const open = receptionIsOpen();
  if (!conversation) return { exists: false, messages: [], seen: 0, open };
  const rows = await getDb()
    .select()
    .from(chatMessages)
    .where(and(eq(chatMessages.conversationId, conversation.id), gt(chatMessages.id, after)))
    .orderBy(desc(chatMessages.id))
    .limit(PAGE);
  let seen = conversation.guestReadId;
  const last = Math.max(rows[0]?.id ?? 0, after);
  if (markSeen && last > seen) {
    // O navegador informa `after`; o limite é a última mensagem que existe.
    const [updated] = await getDb()
      .update(conversations)
      .set({
        guestReadId: sql`greatest(${conversations.guestReadId}, least(${last}::int, (select coalesce(max(m.id), 0) from chat_messages m where m.conversation_id = ${conversation.id})))`,
      })
      .where(eq(conversations.id, conversation.id))
      .returning({ seen: conversations.guestReadId });
    seen = updated?.seen ?? seen;
  }
  return { exists: true, messages: rows.reverse().map(present), seen, open };
}

const inboxRow = {
  id: conversations.id,
  name: conversations.name,
  email: conversations.email,
  subject: conversations.subject,
  awaitingReply: conversations.awaitingReply,
  guestReadId: conversations.guestReadId,
  lastMessageAt: conversations.lastMessageAt,
  reservationId: conversations.reservationId,
  unit: rooms.number,
  checkIn: reservations.checkIn,
  checkOut: reservations.checkOut,
};

const inbox = () =>
  getDb()
    .select({
      ...inboxRow,
      preview: sql<string>`(select left(m.body, 140) from chat_messages m where m.conversation_id = ${conversations.id} order by m.id desc limit 1)`,
    })
    .from(conversations)
    .leftJoin(reservations, eq(reservations.id, conversations.reservationId))
    .leftJoin(rooms, eq(rooms.id, reservations.roomId))
    .$dynamic();

/** Conversas da recepção. As que esperam resposta vêm da mais antiga para a mais nova. */
export async function getInbox(all: boolean) {
  const started = exists(
    getDb()
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(eq(chatMessages.conversationId, conversations.id)),
  );
  return inbox()
    .where(all ? started : eq(conversations.awaitingReply, true))
    .orderBy(all ? desc(conversations.lastMessageAt) : asc(conversations.lastMessageAt))
    .limit(60);
}

export async function getConversation(id: string) {
  const [row] = await inbox().where(eq(conversations.id, id));
  return row;
}

export async function setAwaiting(id: string, awaitingReply: boolean) {
  await getDb().update(conversations).set({ awaitingReply }).where(eq(conversations.id, id));
}
