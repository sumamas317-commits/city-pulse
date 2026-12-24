import "server-only";
import type { AiResult, Incident, Report, StaffReport } from "@/lib/types";
import { FirestoreStore } from "./store-firestore";
import { LocalStore } from "./store-local";
import type { Reading } from "./merge";

export type NewReport = {
  /** Made on the phone, so a retry of the same report is not counted twice. */
  id: string;
  deviceId: string;
  lat: number;
  lng: number;
  photo: string | null;
  transcript: string;
  aiResult: AiResult | null;
  reading: Reading;
};

export type IncidentPatch = Partial<Pick<Incident, "status" | "severity" | "category" | "departments">>;
export type Snapshot = { incidents: Incident[]; reports: Report[] };

export interface Store {
  listIncidents(): Promise<Incident[]>;
  getIncident(id: string): Promise<Incident | null>;
  /** Merges into an open incident or opens a new one, in one transaction. */
  saveReport(report: NewReport): Promise<{ incident: Incident; merged: boolean }>;
  findByReport(reportId: string): Promise<Incident | null>;
  countReportsSince(deviceId: string, since: number): Promise<number>;
  listReports(incidentId: string): Promise<StaffReport[]>;
  updateIncident(id: string, patch: IncidentPatch): Promise<Incident | null>;
  replaceAll(data: Snapshot): Promise<void>;
}

const globals = globalThis as { cityPulseStore?: Store };

/** Firestore when a service account is set, otherwise a file on this computer. */
export function getStore(): Store {
  const account = process.env.FIREBASE_SERVICE_ACCOUNT;
  return (globals.cityPulseStore ??= account ? new FirestoreStore(account) : new LocalStore());
}
