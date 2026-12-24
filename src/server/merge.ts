import { areaName } from "@/lib/areas";
import { metresBetween } from "@/lib/geo";
import { routeDepartments } from "@/lib/routing";
import type { AiResult, Incident, Report, Severity, StaffReport } from "@/lib/types";
import type { NewReport } from "./store";

const MERGE_METRES = 200;
export const MERGE_MS = 15 * 60_000;
const CONFIRM_DEVICES = 3;
const RANK: Record<Severity, number> = { low: 0, medium: 1, high: 2 };

export type Reading = Omit<AiResult, "confidence" | "transcript">;
type Place = { lat: number; lng: number };

/** SRS FR-12. Unclear reports never merge: two unknown problems are not one incident. */
export function findMatch(incidents: Incident[], reading: Reading, place: Place, now: number) {
  if (reading.category === "unclear") return undefined;
  return incidents.find(
    (i) =>
      i.status !== "resolved" &&
      i.category === reading.category &&
      now - i.lastReportAt <= MERGE_MS &&
      metresBetween(i, place) <= MERGE_METRES,
  );
}

export function joinIncident(match: Incident, reading: Reading, devices: Set<string>, now: number): Incident {
  const hazards = {
    injured: match.hazards.injured || reading.hazards.injured,
    electricity: match.hazards.electricity || reading.hazards.electricity,
    roadBlocked: match.hazards.roadBlocked || reading.hazards.roadBlocked,
  };
  return {
    ...match,
    hazards,
    severity: RANK[reading.severity] > RANK[match.severity] ? reading.severity : match.severity,
    departments: routeDepartments(match.category, hazards),
    reportCount: match.reportCount + 1,
    confirmed: match.confirmed || devices.size >= CONFIRM_DEVICES, // SRS FR-13
    lastReportAt: now,
  };
}

export function openIncident(id: string, reading: Reading, { lat, lng }: Place, now: number): Incident {
  return {
    id, lat, lng,
    category: reading.category,
    severity: reading.severity,
    hazards: reading.hazards,
    summaryUr: reading.summaryUr,
    summaryEn: reading.summaryEn,
    area: areaName(lat, lng),
    departments: routeDepartments(reading.category, reading.hazards),
    reportCount: 1,
    confirmed: false,
    status: "new",
    createdAt: now,
    lastReportAt: now,
  };
}

export const toReport = ({ id, deviceId, transcript, photo, lat, lng, aiResult }: NewReport, incidentId: string, now: number): Report => ({
  id, incidentId, deviceId, transcript, photo, lat, lng, aiResult, createdAt: now,
});

export const toStaffReport = ({ id, transcript, photo, createdAt }: Report): StaffReport => ({ id, transcript, photo, createdAt });
