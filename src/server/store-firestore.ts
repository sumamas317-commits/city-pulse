import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import type { Incident, Report, StaffReport } from "@/lib/types";
import { findMatch, joinIncident, MERGE_MS, openIncident, toReport, toStaffReport } from "./merge";
import type { IncidentPatch, NewReport, Snapshot, Store } from "./store";

/** Accepts the service account as JSON or as base64 of that JSON. */
function parseAccount(raw: string) {
  const text = raw.trim();
  return JSON.parse(text.startsWith("{") ? text : Buffer.from(text, "base64").toString("utf8"));
}

export class FirestoreStore implements Store {
  private db: Firestore;
  private queues = new Map<string, Promise<unknown>>();

  constructor(account: string) {
    const app = getApps()[0] ?? initializeApp({ credential: cert(parseAccount(account)) });
    this.db = getFirestore(app);
  }

  private get incidents() { return this.db.collection("incidents"); }
  private get reports() { return this.db.collection("reports"); }

  /** One at a time per key. Firestore aborts transactions that collide, so many phones at once must take turns. */
  private inTurn<T>(key: string, work: () => Promise<T>): Promise<T> {
    const result = (this.queues.get(key) ?? Promise.resolve()).then(work);
    this.queues.set(key, result.catch(() => undefined));
    return result;
  }

  async listIncidents() {
    const snap = await this.incidents.orderBy("createdAt", "desc").limit(200).get();
    return snap.docs.map((d) => d.data() as Incident);
  }

  async getIncident(id: string) {
    const doc = await this.incidents.doc(id).get();
    return doc.exists ? (doc.data() as Incident) : null;
  }

  async saveReport(input: NewReport) {
    const { category } = input.reading;
    if (category === "unclear") { // never merges, so nothing to compare or lock
      const now = Date.now();
      const incident = openIncident(this.incidents.doc().id, input.reading, input, now);
      await this.db.batch().set(this.incidents.doc(incident.id), incident).set(this.reports.doc(input.id), toReport(input, incident.id, now)).commit();
      return { incident, merged: false };
    }
    // The queue covers this server. The lock document covers a second one: every save in a category touches it,
    // so two reports of one new incident cannot both open it.
    const lock = this.db.doc(`meta/merge-${category}`);
    return this.inTurn(category, () => this.db.runTransaction(async (tx) => {
      const now = Date.now();
      const [recent] = await Promise.all([tx.get(this.incidents.where("lastReportAt", ">=", now - MERGE_MS)), tx.get(lock)]);
      const match = findMatch(recent.docs.map((d) => d.data() as Incident), input.reading, input, now);
      let incident: Incident;
      if (match) {
        const earlier = await tx.get(this.reports.where("incidentId", "==", match.id).select("deviceId"));
        const devices = new Set(earlier.docs.map((d) => d.get("deviceId") as string)).add(input.deviceId);
        incident = joinIncident(match, input.reading, devices, now);
      } else {
        incident = openIncident(this.incidents.doc().id, input.reading, input, now);
      }
      tx.set(lock, { at: now });
      tx.set(this.incidents.doc(incident.id), incident);
      tx.set(this.reports.doc(input.id), toReport(input, incident.id, now));
      return { incident, merged: Boolean(match) };
    }, { maxAttempts: 12 }));
  }

  async findByReport(reportId: string) {
    const doc = await this.reports.doc(reportId).get();
    return doc.exists ? this.getIncident(doc.get("incidentId")) : null;
  }

  async countReportsSince(deviceId: string, since: number) {
    const snap = await this.reports.where("deviceId", "==", deviceId).select("createdAt").get();
    return snap.docs.filter((d) => (d.get("createdAt") as number) >= since).length;
  }

  async listReports(incidentId: string): Promise<StaffReport[]> {
    const snap = await this.reports.where("incidentId", "==", incidentId).get();
    return snap.docs.map((d) => d.data() as Report).sort((a, b) => b.createdAt - a.createdAt).map(toStaffReport);
  }

  async updateIncident(id: string, patch: IncidentPatch) {
    const ref = this.incidents.doc(id);
    return this.db.runTransaction(async (tx) => {
      const doc = await tx.get(ref);
      if (!doc.exists) return null;
      tx.update(ref, patch);
      return { ...(doc.data() as Incident), ...patch };
    });
  }

  async replaceAll({ incidents, reports }: Snapshot) {
    // Only documents with this app's own fields, in case the project is shared with another app.
    const old = await Promise.all([this.incidents.where("lastReportAt", ">", 0).get(), this.reports.where("incidentId", ">", "").get()]);
    const writer = this.db.bulkWriter();
    old.flatMap((snap) => snap.docs).forEach((d) => writer.delete(d.ref));
    incidents.forEach((i) => writer.set(this.incidents.doc(i.id), i));
    reports.forEach((r) => writer.set(this.reports.doc(r.id), r));
    await writer.close();
  }
}
