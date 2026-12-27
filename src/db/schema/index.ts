import { sql } from "drizzle-orm";
import {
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

export const paymentMethod = pgEnum("payment_method", ["credito", "debito", "pix"]);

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
    paymentStatus: paymentStatus("payment_status").notNull().default("approved"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    check("reservations_dates_check", sql`${t.checkOut} > ${t.checkIn}`),
    check("reservations_guests_check", sql`${t.guests} > 0`),
  ],
);

/** Mensagens enviadas pela página de contato. */
export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
