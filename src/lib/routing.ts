import type { Category, Department, Hazards } from "./types";

/** SRS section 4: the server picks departments from this table, never the AI. */
const BY_CATEGORY: Record<Category, Department[]> = {
  fire: ["Fire Brigade", "Rescue 1122"],
  accident: ["Rescue 1122", "Traffic Police"],
  crime: ["Police"], // not in the SRS table: added after a real robbery report came out Unclear
  water: ["KW&SC"],
  power: ["K-Electric"],
  road: ["Traffic Police"],
  garbage: ["Solid waste team"],
  food: ["Welfare team"],
  unclear: [],
};

export function routeDepartments(category: Category, hazards: Hazards): Department[] {
  if (category === "unclear") return []; // the operator sorts it by hand
  const out = new Set(BY_CATEGORY[category]);
  if (hazards.injured) out.add("Rescue 1122");
  if (hazards.electricity) out.add("K-Electric");
  if (hazards.roadBlocked) out.add("Traffic Police");
  return [...out];
}

export const DEPARTMENTS: { slug: string; name: Department; ur: string; handles: string }[] = [
  { slug: "fire-brigade", name: "Fire Brigade", ur: "فائر بریگیڈ", handles: "Fires" },
  { slug: "rescue-1122", name: "Rescue 1122", ur: "ریسکیو 1122", handles: "Fires, accidents, injuries" },
  { slug: "police", name: "Police", ur: "پولیس", handles: "Robbery, violence" },
  { slug: "traffic-police", name: "Traffic Police", ur: "ٹریفک پولیس", handles: "Accidents, blocked roads" },
  { slug: "kwsc", name: "KW&SC", ur: "واٹر کارپوریشن", handles: "Flooding, open manholes" },
  { slug: "k-electric", name: "K-Electric", ur: "کے الیکٹرک", handles: "Broken wires, power hazards" },
  { slug: "solid-waste", name: "Solid waste team", ur: "صفائی کی ٹیم", handles: "Garbage" },
  { slug: "welfare", name: "Welfare team", ur: "فلاحی ٹیم", handles: "Surplus food" },
];
