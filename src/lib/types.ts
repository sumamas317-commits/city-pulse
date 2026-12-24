export const CATEGORIES = ["fire", "accident", "crime", "water", "power", "road", "garbage", "food", "unclear"] as const;
export const SEVERITIES = ["high", "medium", "low"] as const;
export const STATUSES = ["new", "team_sent", "resolved"] as const;

export type Category = (typeof CATEGORIES)[number];
export type Severity = (typeof SEVERITIES)[number];
export type Status = (typeof STATUSES)[number];

export type Department =
  | "Fire Brigade" | "Rescue 1122" | "Police" | "Traffic Police" | "KW&SC"
  | "K-Electric" | "Solid waste team" | "Welfare team";

export type Hazards = { injured: boolean; electricity: boolean; roadBlocked: boolean };

/** SRS 6.3: what Gemini returns for one report. */
export type AiResult = {
  category: Category;
  severity: Severity;
  hazards: Hazards;
  transcript: string;
  summaryUr: string;
  summaryEn: string;
  confidence: number;
};

/** SRS 6.1: readable by everyone, so it carries nothing personal. */
export type Incident = {
  id: string;
  category: Category;
  severity: Severity;
  hazards: Hazards;
  area: string;
  lat: number;
  lng: number;
  summaryUr: string;
  summaryEn: string;
  departments: Department[];
  reportCount: number;
  confirmed: boolean;
  status: Status;
  createdAt: number;
  lastReportAt: number;
};

/** SRS 6.2: only the server and signed-in staff see these. */
export type Report = {
  id: string;
  incidentId: string;
  deviceId: string;
  transcript: string;
  photo: string | null;
  lat: number;
  lng: number;
  aiResult: AiResult | null;
  createdAt: number;
};

/** What the control room gets for one report. */
export type StaffReport = Pick<Report, "id" | "transcript" | "photo" | "createdAt">;

export type Role = "operator" | Department;
export type Session = { account: string; role: Role };
