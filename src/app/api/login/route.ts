import { cookies } from "next/headers";
import { ACCOUNTS } from "@/lib/accounts";
import { demoLogin, fail, passwordMatches } from "@/server/auth";
import { COOKIE, createToken, SESSION_SECONDS } from "@/server/session";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { account?: unknown; password?: unknown; demo?: unknown } | null;
  const account = ACCOUNTS.find((a) => a.id === body?.account);
  if (!account) return fail(400, "unknown_account");

  const allowed = body?.demo === true
    ? demoLogin()
    : typeof body?.password === "string" && passwordMatches(account.id, body.password);
  if (!allowed) {
    await new Promise((done) => setTimeout(done, 700)); // slows down password guessing
    return fail(401, "wrong_password");
  }

  (await cookies()).set(COOKIE, createToken(account.id), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_SECONDS,
  });
  return Response.json({ account: account.id });
}

export async function DELETE() {
  (await cookies()).delete(COOKIE);
  return new Response(null, { status: 204 });
}
