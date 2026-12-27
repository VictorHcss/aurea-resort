"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/app/actions";
import { ensureForReservation, post, setAwaiting } from "@/lib/chat";
import { MAX_MESSAGE, type SendResult } from "@/lib/chat-view";
import { operate } from "@/lib/reception";
import { operations, type Operation } from "@/lib/reservation-view";
import { closeSession, openSession, requireStaff, sessionToken } from "@/lib/staff-session";
import { LOCK_MINUTES, MAX_ATTEMPTS, signIn, signOut } from "@/lib/staff";

const OFFLINE = "O sistema não respondeu. Espere um instante e tente de novo.";

export async function enter(_: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").slice(0, 200);
  const password = String(formData.get("senha") ?? "").slice(0, 200);
  let token: string | undefined;
  try {
    token = await signIn(email, password);
  } catch (error) {
    console.error("Falha ao entrar na recepção", error);
    return { values: { email }, message: OFFLINE };
  }
  if (!token)
    return {
      values: { email },
      message: `E-mail ou senha incorretos. Depois de ${MAX_ATTEMPTS} erros, o acesso pausa por ${LOCK_MINUTES} minutos.`,
    };
  await openSession(token);
  redirect("/recepcao");
}

export async function leave() {
  const token = await sessionToken();
  if (token) await signOut(token);
  await closeSession();
  redirect("/recepcao/entrar");
}

const done: Record<Operation, string> = {
  compensar: "Pagamento confirmado.",
  checkin: "Check-in registrado.",
  checkout: "Check-out registrado.",
  desfazer: "Último registro desfeito.",
  cancelar: "Reserva cancelada.",
};

const refused: Record<Operation, string> = {
  compensar: "Este pagamento já não está pendente.",
  checkin: "Não foi possível fazer o check-in. Confira se o hóspede anterior já saiu da unidade.",
  checkout: "Este hóspede não está mais na casa.",
  desfazer: "Não dá para desfazer: a unidade ou a reserva mudou.",
  cancelar: "Esta reserva não pode mais ser cancelada.",
};

const operationSchema = z.object({ id: z.uuid(), operacao: z.enum(operations) });

export async function changeReservation(_: FormState, formData: FormData): Promise<FormState> {
  await requireStaff();
  const parsed = operationSchema.safeParse({ id: formData.get("id"), operacao: formData.get("operacao") });
  if (!parsed.success) return { message: "Reserva não encontrada." };
  const { id, operacao } = parsed.data;
  let ok: boolean;
  try {
    ok = await operate(id, operacao);
  } catch (error) {
    console.error("Falha na operação da recepção", error);
    return { message: OFFLINE };
  }
  refresh();
  return ok ? { sent: true, message: done[operacao] } : { message: refused[operacao] };
}

export async function reply(conversationId: string, body: string): Promise<SendResult> {
  await requireStaff();
  const parsed = z
    .object({ id: z.uuid(), body: z.string().trim().min(1).max(MAX_MESSAGE) })
    .safeParse({ id: conversationId, body });
  if (!parsed.success) return { error: `Escreva uma resposta de até ${MAX_MESSAGE} caracteres.` };
  let message;
  try {
    message = await post(parsed.data.id, "staff", parsed.data.body);
  } catch (error) {
    console.error("Falha ao responder", error);
    return { error: OFFLINE };
  }
  if (!message) return { error: "Esta conversa não existe mais." };
  refresh();
  return { message };
}

export async function changeConversation(formData: FormData) {
  await requireStaff();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  await setAwaiting(id.data, formData.get("espera") === "sim");
  refresh();
}

/** Abre a conversa de uma reserva, mesmo que o hóspede nunca tenha escrito. */
export async function openConversation(formData: FormData) {
  await requireStaff();
  const reservation = z.uuid().safeParse(formData.get("reserva"));
  const id = reservation.success && (await ensureForReservation(reservation.data));
  redirect(id ? `/recepcao/mensagens?conversa=${id}` : "/recepcao/mensagens");
}
