import { cookies } from "next/headers";
import { VISITOR_DAYS } from "./chat";

const COOKIE = "aurea_conversa";

/** Reconhece, neste navegador, quem conversa sem ter reserva. */
export const visitorToken = async () => (await cookies()).get(COOKIE)?.value;

export async function keepVisitor(token: string) {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: VISITOR_DAYS * 86_400,
  });
}
