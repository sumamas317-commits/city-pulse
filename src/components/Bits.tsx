import { BadgeCheck } from "lucide-react";
import { SEVERITY, STATUS } from "@/lib/display";
import type { Severity, Status } from "@/lib/types";

export function SeverityTag({ severity }: { severity: Severity }) {
  const { label, color } = SEVERITY[severity];
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold">
      <span className="size-2.5 rounded-full" style={{ background: color }} />{label}
    </span>
  );
}

/** Ring fills as the response moves on: New, Team sent, Resolved. */
export function StatusTag({ status }: { status: Status }) {
  const { label, progress } = STATUS[status];
  const c = 2 * Math.PI * 7;
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-[14px] font-semibold">
      <svg viewBox="0 0 18 18" className="size-[18px] -rotate-90" aria-hidden>
        <circle cx="9" cy="9" r="7" fill="none" stroke="#dfdfd8" strokeWidth="2.6" />
        <circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeDasharray={`${c * progress} ${c}`} className="transition-[stroke-dasharray] duration-500" />
      </svg>
      {label}
    </span>
  );
}

export const Confirmed = () => (
  <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2.5 py-1 text-[13px] font-semibold"><BadgeCheck size={14} />Confirmed</span>
);
