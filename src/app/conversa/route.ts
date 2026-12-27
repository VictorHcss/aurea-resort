import type { NextRequest } from "next/server";
import { findByVisitor, readThread } from "@/lib/chat";
import { answer, readOptions } from "@/lib/chat-request";
import { visitorToken } from "@/lib/visitor-session";

/** Conversa de quem está no site, reconhecida pelo cookie. */
export async function GET(request: NextRequest) {
  const token = await visitorToken();
  return answer(await readThread(token ? await findByVisitor(token) : undefined, readOptions(request)));
}
