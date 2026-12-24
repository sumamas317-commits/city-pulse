import { analyse } from "@/server/ai";
import { fail } from "@/server/auth";
import type { Reading } from "@/server/merge";
import { getStore } from "@/server/store";
import type { AiResult } from "@/lib/types";

const MAX_BODY = 2_500_000;
const MAX_PHOTO = 410_000; // 300 KB as base64
const MAX_AUDIO = 1_400_000; // 30 seconds of 16 kHz WAV as base64
const MIN_CONFIDENCE = 0.6; // SRS FR-11
const LIMIT = 3; // SRS FR-14
const LIMIT_MS = 10 * 60_000;

const ID = /^[A-Za-z0-9-]{8,64}$/;
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length")) > MAX_BODY) return fail(413, "too_large");
  const raw = await request.text();
  if (raw.length > MAX_BODY) return fail(413, "too_large");
  const report = readBody(raw);
  if (!report) return fail(400, "bad_report");

  const store = getStore();
  const [earlier, sent] = await Promise.all([store.findByReport(report.id), store.countReportsSince(report.deviceId, Date.now() - LIMIT_MS)]);
  if (earlier) return Response.json({ incident: earlier });
  if (sent >= LIMIT) return fail(429, "too_many");

  const { audio, text, ...rest } = report;
  const aiResult = await analyse(report);
  const { incident } = await store.saveReport({
    ...rest,
    transcript: (audio && aiResult?.transcript) || text,
    aiResult,
    reading: toReading(aiResult),
  });
  return Response.json({ incident }, { status: 201 });
}

/** SRS FR-11: without a confident answer the report is kept as Unclear for the operator. */
function toReading(ai: AiResult | null): Reading {
  if (ai && ai.confidence >= MIN_CONFIDENCE) return ai;
  return {
    category: "unclear",
    severity: ai?.severity ?? "medium", // unknown, so it must not sink to the bottom of the list
    hazards: ai?.hazards ?? { injured: false, electricity: false, roadBlocked: false },
    summaryUr: ai?.summaryUr || "رپورٹ مل گئی ہے، آپریٹر اسے دیکھ رہا ہے",
    summaryEn: ai?.summaryEn || "The AI could not read this report",
  };
}

function readBody(raw: string) {
  let b: Record<string, unknown>;
  try { b = JSON.parse(raw); } catch { return null; }
  if (!b || typeof b !== "object") return null;
  const { id, deviceId, lat, lng } = b;
  if (typeof id !== "string" || !ID.test(id) || typeof deviceId !== "string" || !ID.test(deviceId)) return null;
  if (typeof lat !== "number" || typeof lng !== "number" || !(Math.abs(lat) <= 90) || !(Math.abs(lng) <= 180)) return null;

  const file = (v: unknown, magic: string, max: number) =>
    typeof v === "string" && v.startsWith(magic) && v.length <= max && BASE64.test(v) ? v : null;
  const photo = file(b.photo, "/9j/", MAX_PHOTO);
  const audio = file(b.audio, "UklGR", MAX_AUDIO);
  if ((b.photo && !photo) || (b.audio && !audio)) return null;
  const text = typeof b.text === "string" ? b.text.trim().slice(0, 1000) : "";
  return text || photo || audio ? { id, deviceId, lat, lng, text, photo, audio } : null;
}
