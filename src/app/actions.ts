"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { attachToReservation, findByVisitor, post, startVisitor } from "@/lib/chat";
import {
  cancelReservation,
  createReservation,
  findReservationId,
  settlePayment,
  type BookingResult,
} from "@/lib/reservations";
import { guestSchema, messageSchema, paymentSchema, staySchema } from "@/lib/stay";
import { keepVisitor, visitorToken } from "@/lib/visitor-session";

export type FormState = {
  message?: string;
  errors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
  declined?: boolean;
  sent?: boolean;
};

const OFFLINE =
  "Não conseguimos falar com o sistema de reservas. Espere um instante e tente de novo.";

const textFields = (formData: FormData) =>
  Object.fromEntries(
    [...formData].filter((entry): entry is [string, string] => typeof entry[1] === "string"),
  );

export async function book(_: FormState, formData: FormData): Promise<FormState> {
  const fields = textFields(formData);

  const stay = staySchema.safeParse(fields);
  if (!stay.success) return { message: stay.error.issues[0].message };
  const guest = guestSchema.safeParse(fields);
  if (!guest.success)
    return {
      message: "Confira os seus dados.",
      errors: z.flattenError(guest.error).fieldErrors,
    };
  const payment = paymentSchema.safeParse(fields);
  if (!payment.success) return { message: payment.error.issues[0].message };

  let result: BookingResult;
  try {
    result = await createReservation(stay.data, guest.data, payment.data);
  } catch (error) {
    console.error("Falha ao reservar", error);
    return { message: OFFLINE };
  }
  if (!result.ok && result.reason === "declined") return { declined: true };
  if (!result.ok)
    return {
      message:
        result.reason === "sold-out"
          ? "A última unidade acabou de ser reservada para essas datas. Troque as datas ou escolha outra acomodação."
          : "Essa acomodação não comporta tantos hóspedes. Escolha uma maior.",
    };
  try {
    const token = await visitorToken();
    if (token) await attachToReservation(token, result.id, { name: guest.data.nome, email: guest.data.email });
  } catch (error) {
    // A reserva já existe: perder o histórico do chat não pode parecer uma falha.
    console.error("Falha ao levar a conversa para a reserva", error);
  }
  redirect(`/reserva/${result.id}`);
}

export async function findBooking(_: FormState, formData: FormData): Promise<FormState> {
  const codigo = String(formData.get("codigo") ?? "").trim().toUpperCase();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const values = { codigo, email };

  let id: string | undefined;
  try {
    id = await findReservationId(codigo, email);
  } catch (error) {
    console.error("Falha ao buscar reserva", error);
    return { values, message: OFFLINE };
  }
  if (!id)
    return {
      values,
      message: "Nenhuma reserva com esse código e esse e-mail. Confira os dois e tente de novo.",
    };
  redirect(`/reserva/${id}`);
}

export async function cancelBooking(_: FormState, formData: FormData): Promise<FormState> {
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return { message: "Reserva não encontrada." };
  try {
    if (!(await cancelReservation(id.data)))
      return { message: "Esta reserva não pode mais ser cancelada pelo site." };
  } catch (error) {
    console.error("Falha ao cancelar", error);
    return { message: OFFLINE };
  }
  redirect(`/reserva/${id.data}`);
}

export async function settleBooking(_: FormState, formData: FormData): Promise<FormState> {
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return { message: "Reserva não encontrada." };
  try {
    if (!(await settlePayment(id.data)))
      return { message: "Esta reserva não tem pagamento pendente." };
  } catch (error) {
    console.error("Falha ao compensar pagamento", error);
    return { message: OFFLINE };
  }
  redirect(`/reserva/${id.data}`);
}

/** A página de contato abre uma conversa, ou continua a que já existe. */
export async function sendMessage(_: FormState, formData: FormData): Promise<FormState> {
  const values = textFields(formData);
  const parsed = messageSchema.safeParse(values);
  if (!parsed.success)
    return {
      values,
      message: "Confira os campos marcados.",
      errors: z.flattenError(parsed.error).fieldErrors,
    };
  try {
    const { nome, email, assunto, mensagem } = parsed.data;
    let token = await visitorToken();
    let id = token && (await findByVisitor(token))?.id;
    if (!id) {
      const started = await startVisitor({ name: nome, email, subject: assunto });
      if (started) ({ id, token } = started);
    }
    if (!id || !token || !(await post(id, "guest", mensagem)))
      return { values, message: "Muitas mensagens em pouco tempo. Espere um minuto e tente de novo." };
    await keepVisitor(token);
  } catch (error) {
    console.error("Falha ao registrar mensagem", error);
    return { values, message: "Não conseguimos registrar a mensagem. Tente de novo em instantes." };
  }
  return { sent: true };
}
