"use client";

import { AnimatePresence, motion } from "motion/react";
import { ago, CATEGORY } from "@/lib/display";
import { useNow } from "@/lib/clock";
import type { Incident } from "@/lib/types";
import { SeverityTag, StatusTag } from "./Bits";
import { useControl } from "./ControlProvider";

/** Rows open the incident details. On phones the time moves under the summary. */
export function IncidentTable({ incidents }: { incidents: Incident[] }) {
  const now = useNow();
  const { openIncident } = useControl();
  if (incidents.length === 0) return <p className="px-5 pb-6 pt-2 text-[15px] text-mute sm:px-6">No incidents here.</p>;
  const cols = "grid grid-cols-[1fr_auto] items-center gap-x-4 @min-[760px]:grid-cols-[minmax(0,1fr)_110px_110px_120px_70px]";
  return (
    <div className="@container">
      <div aria-hidden className={`${cols} hidden border-b border-line px-6 pb-3 text-[14px] font-semibold text-mute @min-[760px]:grid`}>
        <span>Type</span><span>Reported</span><span>Severity</span><span>Status</span><span className="text-right">Reports</span>
      </div>
      <ul>
        <AnimatePresence initial={false}>
          {incidents.map((i) => {
            const { icon: Icon, tint, label } = CATEGORY[i.category];
            return (
              <motion.li key={i.id} layout="position" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden border-b border-line last:border-0">
                <button onClick={() => openIncident(i.id)} className={`${cols} w-full px-4 py-3.5 text-left -outline-offset-2 transition-colors hover:bg-soft sm:px-6`}>
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full" style={{ background: tint }}><Icon size={17} /></span>
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-bold">{label} in {i.area}</span>
                      <span className="block truncate text-[13.5px] text-mute">{i.summaryEn}</span>
                      <span className="flex items-center gap-3 pt-1 text-[13px] text-mute @min-[760px]:hidden"><SeverityTag severity={i.severity} />{ago(i.createdAt, now)}</span>
                    </span>
                  </span>
                  <span className="hidden text-[14px] @min-[760px]:block">{ago(i.createdAt, now)}</span>
                  <span className="hidden @min-[760px]:block"><SeverityTag severity={i.severity} /></span>
                  <span className="flex flex-col items-end gap-1 @min-[760px]:items-start"><StatusTag status={i.status} />
                    <span className="text-[13px] text-mute @min-[760px]:hidden">{i.reportCount} {i.reportCount === 1 ? "report" : "reports"}</span></span>
                  <span className="hidden text-right text-[15px] font-bold tabular-nums @min-[760px]:block">{i.reportCount}</span>
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
}
