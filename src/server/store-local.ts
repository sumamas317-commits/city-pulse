import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Incident, StaffReport } from "@/lib/types";
import { demoSnapshot } from "./demo";
import { findMatch, joinIncident, openIncident, toReport, toStaffReport } from "./merge";
import type { IncidentPatch, NewReport, Snapshot, Store } from "./store";

const DIR = join(process.cwd(), ".data");
const FILE = join(DIR, "city-pulse.json");

/** One JSON file. Fine for a laptop demo with one server process, not for real traffic. */
export class LocalStore implements Store {
  private data?: Promise<Snapshot>;
  private writing = Promise.resolve();

  private load() {
    return (this.data ??= readFile(FILE, "utf8")
      .then((raw) => JSON.parse(raw) as Snapshot)
      .catch(() => demoSnapshot(Date.now())));
  }

  private save(data: Snapshot) {
    const json = JSON.stringify(data);
    this.writing = this.writing
      .then(async () => {
        await mkdir(DIR, { recursive: true });
        await writeFile(`${FILE}.tmp`, json);
        await rename(`${FILE}.tmp`, FILE);
      })
      .catch((error) => console.error("Could not save local data:", error));
  }

  async listIncidents() {
    const { incidents } = await this.load();
    return [...incidents].sort((a, b) => b.createdAt - a.createdAt).slice(0, 200);
  }

  async getIncident(id: string) {
    return (await this.load()).incidents.find((i) => i.id === id) ?? null;
  }

  async saveReport(input: NewReport) {
    const data = await this.load();
    // No await below this line, so two reports cannot interleave.
    const now = Date.now();
    const match = findMatch(data.incidents, input.reading, input, now);
    let incident: Incident;
    if (match) {
      const devices = new Set(data.reports.filter((r) => r.incidentId === match.id).map((r) => r.deviceId)).add(input.deviceId);
      incident = joinIncident(match, input.reading, devices, now);
      data.incidents = data.incidents.map((i) => (i.id === match.id ? incident : i));
    } else {
      incident = openIncident(randomUUID(), input.reading, input, now);
      data.incidents.push(incident);
    }
    data.reports.push(toReport(input, incident.id, now));
    this.save(data);
    return { incident, merged: Boolean(match) };
  }

  async findByReport(reportId: string) {
    const report = (await this.load()).reports.find((r) => r.id === reportId);
    return report ? this.getIncident(report.incidentId) : null;
  }

  async countReportsSince(deviceId: string, since: number) {
    return (await this.load()).reports.filter((r) => r.deviceId === deviceId && r.createdAt >= since).length;
  }

  async listReports(incidentId: string): Promise<StaffReport[]> {
    return (await this.load()).reports
      .filter((r) => r.incidentId === incidentId)
      .sort((a, b) => b.createdAt - a.createdAt)
      .map(toStaffReport);
  }

  async updateIncident(id: string, patch: IncidentPatch) {
    const data = await this.load();
    const current = data.incidents.find((i) => i.id === id);
    if (!current) return null;
    const next = { ...current, ...patch };
    data.incidents = data.incidents.map((i) => (i.id === id ? next : i));
    this.save(data);
    return next;
  }

  async replaceAll(snapshot: Snapshot) {
    this.data = Promise.resolve(snapshot);
    this.save(snapshot);
  }
}
