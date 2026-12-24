import "server-only";
import { randomUUID } from "node:crypto";
import { SAMPLE_INCIDENTS, TEST_REPORTS } from "@/lib/seed";
import type { AiResult, Hazards } from "@/lib/types";
import { openIncident, toReport } from "./merge";
import type { NewReport, Snapshot } from "./store";

const NONE: Hazards = { injured: false, electricity: false, roadBlocked: false };

function sampleReport({ hazards, transcript, lat, lng, ...rest }: (typeof TEST_REPORTS)[number]): NewReport {
  const aiResult: AiResult = {
    category: rest.category, severity: rest.severity, summaryUr: rest.summaryUr, summaryEn: rest.summaryEn,
    hazards: { ...NONE, ...hazards }, transcript, confidence: rest.category === "unclear" ? 0.3 : 0.95,
  };
  const id = randomUUID();
  return { id, deviceId: `sample-${id}`, lat, lng, photo: null, transcript, aiResult, reading: aiResult };
}

export function demoSnapshot(now: number): Snapshot {
  const incidents: Snapshot["incidents"] = [];
  const reports: Snapshot["reports"] = [];
  for (const sample of SAMPLE_INCIDENTS) {
    const { reports: reportCount, status, minutesAgo } = sample;
    const report = sampleReport(sample);
    const createdAt = now - minutesAgo * 60_000;
    incidents.push({
      ...openIncident(randomUUID(), report.reading, report, createdAt),
      reportCount, status, confirmed: reportCount >= 3, lastReportAt: now - Math.min(minutesAgo, 2) * 60_000,
    });
    reports.push(toReport(report, incidents.at(-1)!.id, createdAt));
  }
  return { incidents, reports };
}

let next = 0;
export const nextTestReport = () => sampleReport(TEST_REPORTS[next++ % TEST_REPORTS.length]);
