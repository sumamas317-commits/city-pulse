import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import type { Incident, Session } from "@/lib/types";
import { COOKIE, readToken } from "./session";

export const demoLogin = () => process.env.DEMO_LOGIN === "true";

export async function getSession(): Promise<Session | null> {
  await connection(); // the expiry check needs the real time, so never prerender it
  return readToken((await cookies()).get(COOKIE)?.value);
}

export function passwordMatches(account: string, password: string) {
  const expected = account === "operator" ? process.env.OPERATOR_PASSWORD : process.env.DEPARTMENT_PASSWORD;
  if (!expected) return false;
  const hash = (v: string) => createHash("sha256").update(v).digest();
  return timingSafeEqual(hash(password), hash(expected));
}

/** The operator works on every incident, a department only on the ones it was alerted to. */
export const canSee = ({ role }: Session, incident: Incident) => role === "operator" || incident.departments.includes(role);

export const fail = (status: number, error: string) => Response.json({ error }, { status });
