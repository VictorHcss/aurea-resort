import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const reservationStatus = pgEnum("reservation_status", [
  "confirmed",
  "cancelled",
]);

export const paymentMethod = pgEnum("payment_method", [
  "credito",
  "debito",
  "pix",
]);

export const paymentStatus = pgEnum("payment_status", ["approved", "pending"]);

/** Unidades físicas. O conteúdo editorial de cada suíte vive em src/content. */
export const rooms = pgTable(
  "rooms",
  {
    id: serial("id").primaryKey(),
    suite: text("suite").notNull(),
    number: text("number").notNull().unique(),
  },
  (t) => [index("rooms_suite_idx").on(t.suite)],
);

/**
 * A constraint `reservations_no_overlap` (EXCLUDE USING gist) está na migração
 * 0001, porque o Drizzle ainda não a expressa no schema. É ela que impede duas
 * reservas confirmadas da mesma unidade em noites que se cruzam.
 */
export const reservations = pgTable(
  "reservations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code").notNull().unique(),
    roomId: integer("room_id")
      .notNull()
      .references(() => rooms.id),
    checkIn: date("check_in").notNull(),
    checkOut: date("check_out").notNull(),
    guests: integer("guests").notNull(),
    guestName: text("guest_name").notNull(),
    guestEmail: text("guest_email").notNull(),
    notes: text("notes").notNull().default(""),
    totalCents: integer("total_cents").notNull(),
    status: reservationStatus("status").notNull().default("confirmed"),
    paymentMethod: paymentMethod("payment_method").notNull().default("credito"),
    paymentStatus: paymentStatus("payment_status")
      .notNull()
      .default("approved"),
    /** Check-in e check-out feitos pela recepção. */
    arrivedAt: timestamp("arrived_at", { withTimezone: true }),
    departedAt: timestamp("departed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("reservations_check_in_idx").on(t.checkIn),
    check("reservations_dates_check", sql`${t.checkOut} > ${t.checkIn}`),
    check("reservations_guests_check", sql`${t.guests} > 0`),
  ],
);

/**
 * Uma conversa com a recepção. Antes da reserva, quem escreve é reconhecido por
 * um token guardado em cookie (aqui fica só o hash). Depois, pela reserva.
 */
export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reservationId: uuid("reservation_id")
      .unique()
      .references(() => reservations.id, { onDelete: "cascade" }),
    visitorHash: text("visitor_hash").unique(),
    name: text("name").notNull(),
    email: text("email"),
    subject: text("subject"),
    /** A última palavra foi de quem está de fora e ninguém resolveu ainda. */
    awaitingReply: boolean("awaiting_reply").notNull().default(false),
    /** Última mensagem que o hóspede já viu. */
    guestReadId: integer("guest_read_id").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    lastMessageAt: timestamp("last_message_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("conversations_inbox_idx").on(t.awaitingReply, t.lastMessageAt),
  ],
);

export const chatAuthor = pgEnum("chat_author", ["guest", "staff"]);

export const chatMessages = pgTable(
  "chat_messages",
  {
    id: serial("id").primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    author: chatAuthor("author").notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("chat_messages_conversation_idx").on(t.conversationId, t.id)],
);

/** Quem entra na área da recepção. */
export const staff = pgTable("staff", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  failedAttempts: integer("failed_attempts").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
});

/** Sessões abertas. Só o hash do token fica aqui; o token fica no cookie. */
export const staffSessions = pgTable("staff_sessions", {
  tokenHash: text("token_hash").primaryKey(),
  staffId: uuid("staff_id")
    .notNull()
    .references(() => staff.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});
