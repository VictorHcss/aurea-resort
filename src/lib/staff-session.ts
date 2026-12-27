import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { findStaff, SESSION_HOURS } from "./staff";

const COOKIE = "aurea_recepcao";
const options = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/recepcao",
} as const;

export async function openSession(token: string) {
  (await cookies()).set(COOKIE, token, { ...options, maxAge: SESSION_HOURS * 3600 });
}

export const sessionToken = async () => (await cookies()).get(COOKIE)?.value;

export async function closeSession() {
  (await cookies()).set(COOKIE, "", { ...options, maxAge: 0 });
}

/**
 * Porta de entrada da recepção. Toda página e toda ação chama isto antes de
 * tocar nos dados; esconder um botão não protege nada.
 */
export const requireStaff = cache(async () => {
  const token = await sessionToken();
  const person = token && (await findStaff(token));
  if (!person) redirect("/recepcao/entrar");
  return person;
});
