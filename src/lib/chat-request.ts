import type { NextRequest } from "next/server";

/** Lê `?depois=` e `?visto=` das rotas que as telas do chat consultam. */
export function readOptions(request: NextRequest) {
  const after = Number(request.nextUrl.searchParams.get("depois"));
  return {
    after: Number.isInteger(after) && after > 0 && after < 2 ** 31 ? after : 0,
    markSeen: request.nextUrl.searchParams.get("visto") === "1",
  };
}

export const answer = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
