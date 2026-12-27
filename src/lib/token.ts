import { createHash, randomBytes } from "node:crypto";

/** Segredo que vai no cookie. O banco guarda só o hash dele. */
export const createToken = () => randomBytes(32).toString("base64url");

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
