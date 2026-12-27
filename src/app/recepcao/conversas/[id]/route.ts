import type { NextRequest } from "next/server";
import { z } from "zod";
import { getConversation, readThread } from "@/lib/chat";
import { answer, readOptions } from "@/lib/chat-request";
import { findStaff } from "@/lib/staff";
import { sessionToken } from "@/lib/staff-session";

export async function GET(request: NextRequest, { params }: RouteContext<"/recepcao/conversas/[id]">) {
  const token = await sessionToken();
  if (!token || !(await findStaff(token))) return answer({}, 401);
  const { id } = await params;
  const conversation = z.uuid().safeParse(id).success ? await getConversation(id) : undefined;
  if (!conversation) return answer({}, 404);
  // Só o hóspede marca mensagens como vistas.
  return answer(await readThread(conversation, { after: readOptions(request).after }));
}
