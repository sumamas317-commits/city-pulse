import {
  Car, CircleQuestionMark, Droplets, Flame, ShieldAlert, Soup, TrafficCone, Trash2, Zap, type LucideIcon,
} from "lucide-react";
import type { Category, Incident, Severity, Status } from "./types";

export const CATEGORY: Record<Category, { label: string; ur: string; icon: LucideIcon; tint: string }> = {
  fire: { label: "Fire", ur: "آگ", icon: Flame, tint: "#fbd9c6" },
  accident: { label: "Accident", ur: "حادثہ", icon: Car, tint: "#f9dfd9" },
  crime: { label: "Crime", ur: "جرم", icon: ShieldAlert, tint: "#dedaf3" },
  water: { label: "Water", ur: "پانی", icon: Droplets, tint: "#cfe3f5" },
  power: { label: "Power", ur: "بجلی", icon: Zap, tint: "#f7ebb8" },
  road: { label: "Road block", ur: "راستہ بند", icon: TrafficCone, tint: "#f6e2c4" },
  garbage: { label: "Garbage", ur: "کچرا", icon: Trash2, tint: "#d7e6c3" },
  food: { label: "Food", ur: "کھانا", icon: Soup, tint: "#e6eec2" },
  unclear: { label: "Unclear", ur: "جانچ جاری ہے", icon: CircleQuestionMark, tint: "#e4e4de" },
};

export const SEVERITY: Record<Severity, { label: string; ur: string; color: string; rank: number }> = {
  high: { label: "High", ur: "شدید", color: "#eb5e34", rank: 0 },
  medium: { label: "Medium", ur: "درمیانی", color: "#f0b429", rank: 1 },
  low: { label: "Low", ur: "کم", color: "#8fb83a", rank: 2 },
};

export const STATUS: Record<Status, { label: string; ur: string; progress: number }> = {
  new: { label: "New", ur: "رپورٹ مل گئی", progress: 0.08 },
  team_sent: { label: "Team sent", ur: "ٹیم روانہ", progress: 0.55 },
  resolved: { label: "Resolved", ur: "مسئلہ حل", progress: 1 },
};

export const isOpen = (i: Incident) => i.status !== "resolved";

/** SRS FR-15: open first, most severe first, then newest. */
export const byUrgency = (a: Incident, b: Incident) =>
  Number(isOpen(b)) - Number(isOpen(a)) ||
  SEVERITY[a.severity].rank - SEVERITY[b.severity].rank ||
  b.createdAt - a.createdAt;

export function ago(from: number, now: number | null) {
  if (now === null) return "";
  const min = Math.max(0, Math.floor((now - from) / 60_000));
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  return `${h} h ${min % 60} min ago`;
}

export function elapsed(from: number, now: number | null) {
  if (now === null) return "00:00:00";
  const s = Math.max(0, Math.floor((now - from) / 1000));
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0")).join(":");
}
