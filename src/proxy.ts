import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, readToken } from "@/server/session";

/** SRS T8: the control room stays locked without a login. Pages and API routes check again. */
export function proxy(request: NextRequest) {
  const session = readToken(request.cookies.get(COOKIE)?.value);
  return session ? NextResponse.next() : NextResponse.redirect(new URL("/login", request.url));
}

export const config = { matcher: ["/control", "/control/:path*"] };
