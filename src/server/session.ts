import { createHmac, timingSafeEqual } from "node:crypto";
import { ACCOUNTS } from "@/lib/accounts";
import type { Session } from "@/lib/types";

/* Signed cookie. Also imported by src/proxy.ts, so it must not touch the database. */

export const COOKIE = "cp_session";
export const SESSION_SECONDS = 12 * 60 * 60;

function sign(payload: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must be set to at least 32 characters");
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createToken(account: string) {
  const payload = `${account}.${Math.floor(Date.now() / 1000) + SESSION_SECONDS}`;
  return `${payload}.${sign(payload)}`;
}

export function readToken(token: string | undefined): Session | null {
  const [account, expires, signature] = token?.split(".") ?? [];
  if (!account || !expires || !signature) return null;
  const given = Buffer.from(signature);
  const expected = Buffer.from(sign(`${account}.${expires}`));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  if (Number(expires) * 1000 < Date.now()) return null;
  const match = ACCOUNTS.find((a) => a.id === account);
  return match ? { account, role: match.role } : null;
}
