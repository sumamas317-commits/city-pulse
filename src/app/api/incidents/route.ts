import { connection } from "next/server";
import { getStore } from "@/server/store";

/** Public: incidents carry no personal data (SRS 6.1). Used when Firestore is not set up in the browser. */
export async function GET() {
  await connection();
  return Response.json({ incidents: await getStore().listIncidents() }, { headers: { "Cache-Control": "no-store" } });
}
