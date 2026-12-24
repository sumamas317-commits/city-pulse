import { canSee, fail, getSession } from "@/server/auth";
import { getStore } from "@/server/store";

/** Photos and transcripts, for signed-in staff only. */
export async function GET(_request: Request, { params }: RouteContext<"/api/incidents/[id]/reports">) {
  const session = await getSession();
  if (!session) return fail(401, "login_required");
  const store = getStore();
  const incident = await store.getIncident((await params).id);
  if (!incident) return fail(404, "not_found");
  if (!canSee(session, incident)) return fail(403, "not_your_incident");
  return Response.json({ reports: await store.listReports(incident.id) }, { headers: { "Cache-Control": "no-store" } });
}
