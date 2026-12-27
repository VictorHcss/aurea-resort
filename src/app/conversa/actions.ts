"use server";

import { z } from "zod";
import { ensureForReservation, findByVisitor, post, startVisitor } from "@/lib/chat";
import { MAX_MESSAGE, type SendResult } from "@/lib/chat-view";
import { keepVisitor, visitorToken } from "@/lib/visitor-session";

const FAILED = "Não conseguimos enviar. Espere um instante e tente de novo.";
const TOO_MANY = "Muitas mensagens em pouco tempo. Espere um minuto e continue.";

const bodySchema = z
  .string()
  .trim()
  .min(1, "Escreva uma mensagem.")
  .max(MAX_MESSAGE, `Use até ${MAX_MESSAGE} caracteres.`);
const nameSchema = z.string().trim().min(2, "Diga como podemos chamar você.").max(120, "Use até 120 caracteres.");

/** Mensagem de quem está no site. A primeira abre a conversa e pede o nome. */
export async function writeAsVisitor(body: string, name?: string): Promise<SendResult> {
  const text = bodySchema.safeParse(body);
  if (!text.success) return { error: text.error.issues[0].message };
  try {
    let token = await visitorToken();
    let id = token && (await findByVisitor(token))?.id;
    if (!id) {
      const person = nameSchema.safeParse(name ?? "");
      if (!person.success) return { error: person.error.issues[0].message };
      const started = await startVisitor({ name: person.data });
      if (!started) return { error: TOO_MANY };
      ({ id, token } = started);
    }
    const message = await post(id, "guest", text.data);
    if (!message) return { error: TOO_MANY };
    await keepVisitor(token!);
    return { message };
  } catch (error) {
    console.error("Falha no chat do site", error);
    return { error: FAILED };
  }
}

export async function writeAsGuest(reservationId: string, body: string): Promise<SendResult> {
  const text = bodySchema.safeParse(body);
  if (!text.success) return { error: text.error.issues[0].message };
  const reservation = z.uuid().safeParse(reservationId);
  if (!reservation.success) return { error: "Reserva não encontrada." };
  try {
    const id = await ensureForReservation(reservation.data);
    if (!id) return { error: "Reserva não encontrada." };
    const message = await post(id, "guest", text.data);
    return message ? { message } : { error: TOO_MANY };
  } catch (error) {
    console.error("Falha no chat da reserva", error);
    return { error: FAILED };
  }
}
