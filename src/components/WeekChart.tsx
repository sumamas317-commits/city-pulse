"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { WEEKS, type DayStat } from "@/lib/seed";
import { Card } from "./Card";

type Unit = "incidents" | "reports";
const PER_BOX: Record<Unit, number> = { incidents: 1, reports: 5 };
const STEP = 36;
const ROWS = 10;
const H = STEP * ROWS;

const pick = (d: DayStat, unit: Unit) =>
  unit === "incidents"
    ? { total: d.incidents, high: d.high, resolved: d.resolved }
    : { total: d.reports, high: d.highReports, resolved: d.resolvedReports };

/** Smooth line through the seven day centres. */
function curve(values: number[], perBox: number) {
  const pts = values.map((v, i) => [i * 100 + 50, H - 4 - (v / perBox) * STEP] as const);
  return pts.reduce((d, [x, y], i) => {
    if (i === 0) return `M${x} ${y}`;
    const [px, py] = pts[i - 1];
    return `${d}C${px + 50} ${py} ${x - 50} ${y} ${x} ${y}`;
  }, "");
}

export function WeekChart() {
  const [week, setWeek] = useState(0);
  const [unit, setUnit] = useState<Unit>("incidents");
  const [hover, setHover] = useState<number | null>(null);
  const { label, days } = WEEKS[week];
  const rows = days.map((d) => ({ day: d.day, ...pick(d, unit) }));
  const sum = rows.reduce((a, r) => ({ total: a.total + r.total, high: a.high + r.high, resolved: a.resolved + r.resolved }), { total: 0, high: 0, resolved: 0 });
  const shown = hover === null ? { day: label, ...sum } : rows[hover];
  const perBox = PER_BOX[unit];
  const arrow = "grid size-10 place-items-center rounded-full border border-line transition-colors enabled:hover:bg-lime disabled:opacity-35 disabled:cursor-default";

  return (
    <Card className="p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="mr-auto">
          <h2 className="text-[19px] font-bold leading-tight">City activity</h2>
          <p className="pt-0.5 text-[14px] text-mute">{label}, sample data</p>
        </div>
        <ul className="order-last flex w-full gap-4 text-[14px] font-semibold sm:order-none sm:w-auto">
          <li className="flex items-center gap-2"><span className="h-1.5 w-5 rounded-full bg-lime" />Resolved</li>
          <li className="flex items-center gap-2"><span className="h-1.5 w-5 rounded-full bg-[#f2884b]" />High severity</li>
        </ul>
        <div className="order-1 flex gap-2 sm:order-none">
          <button className={arrow} aria-label="Previous week" disabled={week === WEEKS.length - 1} onClick={() => setWeek(week + 1)}><ChevronLeft size={17} /></button>
          <button className={arrow} aria-label="Next week" disabled={week === 0} onClick={() => setWeek(week - 1)}><ChevronRight size={17} /></button>
        </div>
        <div role="group" aria-label="Count by" className="order-2 flex rounded-full border border-line bg-soft p-1 text-[14px] font-semibold sm:order-none">
          {(["incidents", "reports"] as const).map((u) => (
            <button key={u} aria-pressed={unit === u} onClick={() => setUnit(u)} className="relative h-9 rounded-full px-4">
              {unit === u && <motion.span layoutId="unit-pill" className="absolute inset-0 rounded-full bg-orange" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <span className="relative">{u}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-7 pt-5 text-center text-[14px] text-mute sm:text-[15px]" aria-hidden>
        {rows.map((r) => <span key={r.day}>{r.day}</span>)}
      </div>

      <div className="relative" style={{ height: H + 4 }} aria-hidden onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 700 ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
          {([["resolved", "#d6f163"], ["high", "#f2884b"]] as const).map(([key, color], i) => (
            <motion.path key={`${key}-${week}-${unit}`} d={curve(rows.map((r) => r[key]), perBox)} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, delay: 0.25 + i * 0.15, ease: "easeInOut" }} />
          ))}
        </svg>
        <div className="absolute inset-0 grid grid-cols-7">
          {rows.map((r, col) => {
            const boxes = Math.ceil(r.total / perBox);
            return (
              <div key={r.day} onMouseEnter={() => setHover(col)} onClick={() => setHover(col)} className="flex flex-col items-center justify-end gap-1.5">
                <motion.span layout className="z-10 grid h-[30px] w-10 place-items-center rounded-xl bg-night text-[14px] font-bold text-card sm:w-12">{r.total}</motion.span>
                {Array.from({ length: boxes }, (_, i) => (
                  <motion.span key={`${week}-${unit}-${i}`}
                    className={`h-[30px] w-10 rounded-[10px] border-[1.6px] border-ink transition-colors sm:w-12 ${hover === col ? "bg-lime-soft" : "bg-card"}`}
                    initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: col * 0.04 + (boxes - i) * 0.035, type: "spring", stiffness: 320, damping: 24 }} />
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <p className="pt-4 text-[14px]">
        <strong>{shown.day}:</strong> {shown.total} {unit}, {shown.high} high severity, {shown.resolved} resolved.
        <span className="text-mute"> One box is {perBox === 1 ? "1 incident" : "up to 5 reports"}.</span>
      </p>

      <table className="sr-only">
        <caption>{label}: {unit} by day</caption>
        <thead><tr><th>Day</th><th>Total</th><th>High severity</th><th>Resolved</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.day}><th>{r.day}</th><td>{r.total}</td><td>{r.high}</td><td>{r.resolved}</td></tr>)}</tbody>
      </table>
    </Card>
  );
}
