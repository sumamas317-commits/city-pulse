import { fail, getSession } from "@/server/auth";
import { demoSnapshot, nextTestReport } from "@/server/demo";
import { getStore } from "@/server/store";

/** Operator tools for the stage: send a sample report, or put the sample incidents back. */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return fail(401, "login_required");
  if (session.role !== "operator") return fail(403, "operator_only");
  const body = (await request.json().catch(() => null)) as { action?: unknown } | null;
  if (body?.action === "report") return Response.json(await getStore().saveReport(nextTestReport()), { status: 201 });
  if (body?.action === "reset") {
    await getStore().replaceAll(demoSnapshot(Date.now()));
    return new Response(null, { status: 204 });
  }
  return fail(400, "unknown_action");
}
