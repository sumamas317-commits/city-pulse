import { CATEGORIES, SEVERITIES, STATUSES } from "@/lib/types";
import { routeDepartments } from "@/lib/routing";
import { canSee, fail, getSession } from "@/server/auth";
import { getStore, type IncidentPatch } from "@/server/store";

export async function GET(_request: Request, { params }: RouteContext<"/api/incidents/[id]">) {
  const incident = await getStore().getIncident((await params).id);
  return incident ? Response.json({ incident }, { headers: { "Cache-Control": "no-store" } }) : fail(404, "not_found");
}

/** SRS FR-18. Departments may only move the status, the operator can also fix severity and category. */
export async function PATCH(request: Request, { params }: RouteContext<"/api/incidents/[id]">) {
  const session = await getSession();
  if (!session) return fail(401, "login_required");
  const store = getStore();
  const incident = await store.getIncident((await params).id);
  if (!incident) return fail(404, "not_found");
  if (!canSee(session, incident)) return fail(403, "not_your_incident");

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const status = STATUSES.find((v) => v === body?.status);
  const severity = SEVERITIES.find((v) => v === body?.severity);
  const category = CATEGORIES.find((v) => v === body?.category);
  if (!status && !severity && !category) return fail(400, "nothing_to_change");
  if ((severity || category) && session.role !== "operator") return fail(403, "operator_only");

  const patch: IncidentPatch = {
    ...(status && { status }),
    ...(severity && { severity }),
    ...(category && { category, departments: routeDepartments(category, incident.hazards) }),
  };
  return Response.json({ incident: await store.updateIncident(incident.id, patch) });
}
