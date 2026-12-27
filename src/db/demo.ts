import "dotenv/config";
import { like } from "drizzle-orm";
import { getSuite } from "@/content/suites";
import { addDays, todayAtResort } from "@/lib/dates";
import { quote } from "@/lib/pricing";
import { createCode } from "@/lib/reservations";
import { getDb } from ".";
import { chatMessages, conversations, reservations, rooms } from "./schema";

/** Só os registros com este domínio são criados e apagados por aqui. */
const DOMAIN = "@demonstracao.example";

type State = "reservada" | "pendente" | "hospedado" | "saiu" | "cancelada";

// [unidade, chegada e saída em dias a partir de hoje, hóspede, pessoas, estado, pedido]
const stays: [string, number, number, string, number, State, string?][] = [
  ["J-105", -6, -2, "Otávio Lemos", 2, "saiu"],
  ["A-401", -5, 1, "Família Arantes", 6, "hospedado", "Duas camas extras no quarto das crianças."],
  ["H-205", -4, 0, "Beatriz Nogueira", 2, "hospedado"],
  ["J-104", -3, 0, "Caio Prado", 1, "hospedado"],
  ["J-101", -2, 2, "Renata Aoki", 2, "hospedado", "Restrição a glúten."],
  ["M-301", -1, 3, "Lívia Tavares", 4, "hospedado"],
  ["M-303", -1, 2, "Jonas Weber", 3, "reservada", "Chega tarde, vem de carro do Rio."],
  ["J-102", 0, 3, "Clara Menezes", 2, "reservada", "Aniversário de casamento."],
  ["J-103", 0, 2, "Davi Rocha", 2, "pendente"],
  ["J-104", 0, 2, "Sofia Barreto", 2, "reservada"],
  ["H-206", 0, 4, "Henrique Sales", 2, "reservada"],
  ["H-207", 1, 5, "Yasmin Duarte", 2, "reservada"],
  ["H-205", 2, 6, "Pedro Antunes", 2, "reservada"],
  ["J-106", 2, 5, "Nina Castro", 1, "cancelada"],
  ["A-402", 3, 8, "Marcos Vidal", 5, "reservada", "Transfer do aeroporto."],
  ["M-302", 5, 9, "Teresa Pires", 4, "pendente"],
];

// [quem, assunto, há quantos minutos começou, falas alternadas a partir do hóspede]
// Um nome igual ao de uma reserva acima vira a conversa daquela reserva.
const chats: [string, string | null, number, string[]][] = [
  ["Isabel Couto", "Reservas", 95, ["Vocês aceitam cachorro de pequeno porte nas villas?"]],
  ["Clara Menezes", null, 60, [
    "Oi! É nosso aniversário de casamento. Dá para deixar algo especial no quarto?",
    "Oi, Clara! Claro. Preparamos flores e um espumante para a chegada de vocês.",
    "Que lindo, obrigada! Vamos chegar por volta das 17h.",
  ]],
  ["Alice Farias", "Experiências", 35, ["A trilha do mirante é tranquila para uma criança de oito anos?"]],
  ["Renata Aoki", null, 180, [
    "Bom dia! O jantar de hoje tem opção sem glúten?",
    "Bom dia, Renata! Tem sim. O chef já sabe da sua restrição, é só avisar na mesa.",
  ]],
  ["Gustavo Reis", "Reservas", 300, [
    "Perdi o código da minha reserva. Podem me ajudar?",
    "Oi, Gustavo! Ele aparece na página da reserva, logo depois da confirmação.",
  ]],
];

const email = (name: string) =>
  name.normalize("NFD").replace(/[^a-zA-Z ]/g, "").toLowerCase().replaceAll(" ", ".") + DOMAIN;

async function main() {
  const db = getDb();
  await db.delete(reservations).where(like(reservations.guestEmail, `%${DOMAIN}`));
  await db.delete(conversations).where(like(conversations.email, `%${DOMAIN}`));

  if (process.argv.includes("--limpar")) {
    console.log("Dados de demonstração apagados.");
  } else {
    const units = new Map((await db.select().from(rooms)).map((room) => [room.number, room]));
    const today = todayAtResort();
    const saved = await db
      .insert(reservations)
      .values(
        stays.map(([number, from, to, guestName, guests, state, request = ""]) => {
          const room = units.get(number)!;
          const checkIn = addDays(today, from);
          const checkOut = addDays(today, to);
          return {
            code: createCode(),
            roomId: room.id,
            checkIn,
            checkOut,
            guests,
            guestName,
            guestEmail: email(guestName),
            notes: request,
            totalCents: quote(getSuite(room.suite)!.nightlyCents, checkIn, checkOut).totalCents,
            status: state === "cancelada" ? ("cancelled" as const) : ("confirmed" as const),
            paymentMethod: guests % 2 ? ("pix" as const) : ("credito" as const),
            paymentStatus: state === "pendente" ? ("pending" as const) : ("approved" as const),
            arrivedAt: state === "hospedado" || state === "saiu" ? new Date(`${checkIn}T15:40:00-03:00`) : null,
            departedAt: state === "saiu" ? new Date(`${checkOut}T11:10:00-03:00`) : null,
          };
        }),
      )
      // Uma unidade já ocupada por uma reserva sua fica como está.
      .onConflictDoNothing()
      .returning({ id: reservations.id, name: reservations.guestName });
    for (const [name, subject, minutes, lines] of chats) {
      const at = lines.map((_, line) => new Date(Date.now() - (minutes - line * 4) * 60_000));
      const [conversation] = await db
        .insert(conversations)
        .values({
          name,
          subject,
          email: email(name),
          reservationId: saved.find((stay) => stay.name === name)?.id,
          awaitingReply: lines.length % 2 === 1,
          createdAt: at[0],
          lastMessageAt: at.at(-1),
        })
        .returning({ id: conversations.id });
      await db.insert(chatMessages).values(
        lines.map((body, line) => ({
          conversationId: conversation.id,
          author: line % 2 ? ("staff" as const) : ("guest" as const),
          body,
          createdAt: at[line],
        })),
      );
    }
    console.log(`Demonstração pronta: ${saved.length} reservas e ${chats.length} conversas.`);
  }
  await db.$client.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
