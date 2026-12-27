import type { NextRequest } from "next/server";
import { z } from "zod";
import { findByReservation, readThread } from "@/lib/chat";
import { answer, readOptions } from "@/lib/chat-request";

/** Conversa de uma reserva. O id no endereço já é a chave da reserva. */
export async function GET(request: NextRequest, { params }: RouteContext<"/reserva/[id]/conversa">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return answer({}, 404);
  return answer(await readThread(await findByReservation(id), readOptions(request)));
}
