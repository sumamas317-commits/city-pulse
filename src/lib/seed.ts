import type { Category, Hazards, Severity, Status } from "./types";

/* Sample incidents and reports for the demo. None of these are real. */

type SampleReport = {
  category: Category;
  severity: Severity;
  hazards: Partial<Hazards>;
  lat: number;
  lng: number;
  transcript: string;
  summaryUr: string;
  summaryEn: string;
};

const s = (
  category: Category, severity: Severity, hazards: Partial<Hazards>, lat: number, lng: number,
  transcript: string, summaryUr: string, summaryEn: string,
): SampleReport => ({ category, severity, hazards, lat, lng, transcript, summaryUr, summaryEn });

type SampleIncident = SampleReport & { reports: number; status: Status; minutesAgo: number };
const at = (report: SampleReport, reports: number, status: Status, minutesAgo: number): SampleIncident => ({ ...report, reports, status, minutesAgo });

export const SAMPLE_INCIDENTS: SampleIncident[] = [
  at(s("fire", "high", { electricity: true }, 24.8556, 67.0225, "دکان میں آگ لگی ہے، بجلی کے تار بھی جل رہے ہیں", "دکان میں آگ لگی ہے اور بجلی کے تار جل رہے ہیں", "Shop on fire, electric wires burning"), 14, "new", 4),
  at(s("unclear", "medium", {}, 24.8611, 67.0312, "ہیلو؟ یہاں... جلدی... آواز آ رہی ہے؟", "آواز صاف نہیں ہے", "Voice note too noisy to understand"), 1, "new", 6),
  at(s("accident", "high", { injured: true, roadBlocked: true }, 24.8702, 67.0801, "دو موٹر سائیکلوں کی ٹکر ہوئی ہے، ایک آدمی زخمی ہے، روڈ بند ہے", "دو موٹر سائیکلوں کی ٹکر، ایک شخص زخمی", "Two motorbikes collided, one person hurt"), 6, "new", 9),
  at(s("crime", "high", {}, 24.9263, 67.1128, "یہاں دو لوگ اسلحہ دکھا کر موبائل چھین رہے ہیں", "دو افراد اسلحے کے زور پر موبائل چھین رہے ہیں", "Armed men snatching mobile phones"), 3, "new", 11),
  at(s("power", "high", { electricity: true, roadBlocked: true }, 24.8383, 67.129, "ٹوٹا ہوا تار سڑک پر گرا ہوا ہے", "ٹوٹا ہوا بجلی کا تار سڑک پر پڑا ہے", "Broken wire lying across the road"), 4, "new", 13),
  at(s("food", "low", {}, 24.8138, 67.03, "شادی کا کھانا بچا ہے، پچاس لوگوں کے لیے", "پچاس لوگوں کا کھانا اٹھانے کے لیے موجود ہے", "Wedding food for 50 people to collect"), 1, "new", 18),
  at(s("water", "medium", { roadBlocked: true }, 24.91, 67.031, "سڑک پر پانی بھر گیا ہے اور مین ہول کھلا ہے", "سڑک پر پانی ہے اور مین ہول کھلا ہے", "Flooded road with an open manhole"), 9, "team_sent", 26),
  at(s("accident", "low", {}, 24.893, 67.198, "گاڑی رکشے سے ٹکرائی، سب ٹھیک ہیں", "گاڑی اور رکشے کی ٹکر، کوئی زخمی نہیں", "Car hit a rickshaw, nobody hurt"), 2, "team_sent", 33),
  at(s("road", "medium", { roadBlocked: true }, 24.9204, 67.088, "درخت گر گیا ہے، راستہ بند ہے", "درخت گرنے سے راستہ بند ہے", "Fallen tree blocking the road"), 3, "team_sent", 41),
  at(s("fire", "medium", {}, 24.903, 66.996, "گودام سے دھواں نکل رہا ہے", "گودام سے دھواں نکل رہا ہے", "Smoke coming from a warehouse"), 3, "team_sent", 52),
  at(s("garbage", "low", {}, 24.948, 66.99, "تین دن سے کچرا نہیں اٹھایا گیا", "تین دن سے کچرا نہیں اٹھایا گیا", "Garbage not collected for three days"), 5, "new", 75),
  at(s("accident", "medium", { injured: true }, 24.9372, 67.0423, "موٹر سائیکل پھسل گئی ہے", "موٹر سائیکل پھسلنے سے ایک شخص زخمی", "Motorbike skidded, rider treated"), 2, "resolved", 120),
  at(s("water", "low", {}, 24.8685, 66.998, "گلی میں سیوریج کا پانی ہے", "گلی میں سیوریج کا پانی ہے", "Sewage water in a side street"), 2, "resolved", 160),
  at(s("power", "medium", { electricity: true }, 24.8985, 67.2051, "ٹرانسفارمر سے چنگاریاں نکل رہی ہیں", "ٹرانسفارمر سے چنگاریاں نکل رہی ہیں", "Sparks from a transformer"), 3, "resolved", 190),
];

/** Sent one by one by the "Test report" button. The second repeats the first, to show merging. */
export const TEST_REPORTS: SampleReport[] = [
  s("fire", "high", { electricity: true }, 24.8701, 66.9952, "یہاں آگ لگی ہے، تار بھی جل رہے ہیں", "عمارت میں آگ، بجلی کے تار بھی جل رہے ہیں", "Building fire near live wires"),
  s("fire", "high", {}, 24.8706, 66.9957, "عمارت میں آگ لگ گئی ہے، جلدی آئیں", "عمارت میں آگ لگ گئی ہے", "Fire in a building"),
  s("accident", "medium", { injured: true, roadBlocked: true }, 24.9152, 67.0967, "بس اور گاڑی کی ٹکر ہوئی ہے، ایک بندہ زخمی ہے، راستہ بند ہے", "بس اور گاڑی کی ٹکر، راستہ بند ہے", "Bus and car collided, road blocked"),
  s("water", "medium", {}, 24.8321, 67.1204, "بارش کا پانی گھروں میں آ رہا ہے", "بارش کا پانی گھروں میں داخل ہو رہا ہے", "Rain water entering homes"),
];

export type DayStat = {
  day: string;
  incidents: number; high: number; resolved: number;
  reports: number; highReports: number; resolvedReports: number;
};

const day = (d: string, a: [number, number, number], b: [number, number, number]): DayStat => ({
  day: d, incidents: a[0], high: a[1], resolved: a[2],
  reports: b[0], highReports: b[1], resolvedReports: b[2],
});

/** Newest first. */
export const WEEKS: { label: string; days: DayStat[] }[] = [
  { label: "Last week", days: [
    day("Mon", [6, 2, 4], [21, 9, 14]), day("Tue", [7, 3, 6], [26, 13, 20]), day("Wed", [9, 5, 6], [41, 28, 24]),
    day("Thu", [5, 2, 5], [17, 8, 17]), day("Fri", [8, 4, 5], [33, 19, 20]), day("Sat", [4, 1, 3], [12, 4, 9]), day("Sun", [3, 1, 2], [9, 5, 6]) ] },
  { label: "2 weeks ago", days: [
    day("Mon", [4, 1, 3], [13, 5, 10]), day("Tue", [5, 2, 4], [18, 9, 13]), day("Wed", [6, 2, 5], [22, 10, 17]),
    day("Thu", [8, 3, 6], [30, 14, 22]), day("Fri", [7, 3, 5], [27, 15, 18]), day("Sat", [5, 2, 4], [16, 7, 12]), day("Sun", [4, 1, 4], [11, 3, 11]) ] },
  { label: "3 weeks ago", days: [
    day("Mon", [5, 1, 4], [15, 4, 12]), day("Tue", [3, 1, 3], [9, 4, 9]), day("Wed", [6, 3, 4], [24, 14, 15]),
    day("Thu", [4, 1, 3], [12, 3, 9]), day("Fri", [6, 2, 6], [20, 8, 20]), day("Sat", [7, 3, 5], [28, 16, 19]), day("Sun", [2, 0, 2], [5, 0, 5]) ] },
];
