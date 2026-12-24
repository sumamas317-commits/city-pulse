"use client";

import { ExternalLink, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNow } from "@/lib/clock";
import { ago, CATEGORY, SEVERITY, STATUS } from "@/lib/display";
import { CATEGORIES, SEVERITIES, STATUSES, type Incident, type StaffReport } from "@/lib/types";
import { Confirmed, SeverityTag } from "./Bits";
import { useControl } from "./ControlProvider";

/** SRS FR-17 and FR-18: everything about one incident, and its status buttons. */
export function IncidentDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const { selected, closeIncident } = useControl();
  const open = Boolean(selected);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} onClose={closeIncident} onClick={(e) => e.target === e.currentTarget && closeIncident()} aria-labelledby="incident-title"
      className="sheet fixed inset-x-0 bottom-0 top-auto m-0 w-full max-w-none overflow-hidden rounded-t-[30px] bg-card text-ink md:inset-y-3 md:left-auto md:right-3 md:h-auto md:w-[420px] md:rounded-[30px]">
      {selected && <Details key={selected.id} incident={selected} />}
    </dialog>
  );
}

function Details({ incident }: { incident: Incident }) {
  const { session, closeIncident, updateIncident } = useControl();
  const now = useNow();
  const { icon: Icon, tint, label } = CATEGORY[incident.category];
  const { lat, lng } = incident;
  const select = "h-12 w-full rounded-full border border-line bg-card px-4 text-[15px] font-semibold";
  return (
    <div className="flex max-h-[88dvh] flex-col md:h-full md:max-h-none">
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-5 [scrollbar-width:thin] sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-full" style={{ background: tint }}><Icon size={21} /></span>
        <div className="min-w-0 flex-1">
          <h2 id="incident-title" className="text-[22px] font-bold leading-tight">{label} in {incident.area}</h2>
          <p className="pt-0.5 text-[14px] text-mute">First reported {ago(incident.createdAt, now)}</p>
        </div>
        <button onClick={closeIncident} aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-full bg-canvas transition-colors hover:bg-lime"><X size={18} /></button>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <SeverityTag severity={incident.severity} />
        <span className="text-[14px] font-semibold">{incident.reportCount} {incident.reportCount === 1 ? "report" : "reports"}</span>
        {incident.confirmed && <Confirmed />}
      </div>

      <div className="rounded-3xl bg-canvas p-5">
        <p lang="ur" dir="rtl" className="font-urdu text-[19px] leading-[2.3]">{incident.summaryUr}</p>
        <p className="pt-2 text-[15px]">{incident.summaryEn}</p>
      </div>

      <Reports incident={incident} />

      <div>
        <h3 className="text-[15px] font-bold">Alerted</h3>
        <ul className="flex flex-wrap gap-2 pt-2">
          {incident.departments.map((d) => <li key={d} className="rounded-full border border-line px-3.5 py-1.5 text-[14px] font-semibold">{d}</li>)}
          {incident.departments.length === 0 && <li className="text-[14px] text-mute">No one yet. Pick a category below to alert the right teams.</li>}
        </ul>
      </div>

      <a href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 self-start rounded text-[14px] font-semibold underline underline-offset-4">
        Location: {lat.toFixed(4)}, {lng.toFixed(4)}<ExternalLink size={14} />
      </a>

      </div>
      <div className="grid shrink-0 gap-3 border-t border-line p-4 sm:px-6">
        {session.role === "operator" && (
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1.5 text-[14px] font-bold">Category
              <select className={select} value={incident.category} onChange={(e) => updateIncident(incident.id, { category: e.target.value as Incident["category"] })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY[c].label}</option>)}
              </select>
            </label>
            <label className="grid gap-1.5 text-[14px] font-bold">Severity
              <select className={select} value={incident.severity} onChange={(e) => updateIncident(incident.id, { severity: e.target.value as Incident["severity"] })}>
                {SEVERITIES.map((v) => <option key={v} value={v}>{SEVERITY[v].label}</option>)}
              </select>
            </label>
          </div>
        )}
        <fieldset>
          <legend className="pb-2 text-[15px] font-bold">Status</legend>
          <div className="grid grid-cols-3 gap-1 rounded-full bg-canvas p-1">
            {STATUSES.map((s) => (
              <button key={s} aria-pressed={incident.status === s} onClick={() => updateIncident(incident.id, { status: s })}
                className="h-11 rounded-full text-[14px] font-semibold transition-colors hover:bg-card aria-pressed:bg-orange">
                {STATUS[s].label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  );
}

/** Photos and words of each report. Loaded from the staff-only endpoint, again whenever one more arrives. */
function Reports({ incident: { id, reportCount } }: { incident: Incident }) {
  const now = useNow();
  const [reports, setReports] = useState<StaffReport[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const stop = new AbortController();
    fetch(`/api/incidents/${id}/reports`, { signal: stop.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((body: { reports: StaffReport[] }) => { setReports(body.reports); setFailed(false); })
      .catch(() => { if (!stop.signal.aborted) setFailed(true); });
    return () => stop.abort();
  }, [id, reportCount]);

  const useful = reports?.filter((r) => r.photo || r.transcript) ?? [];
  return (
    <div>
      <h3 className="text-[15px] font-bold">What people sent</h3>
      {failed && <p className="pt-2 text-[14px] text-mute">Could not load the reports. Close this and open it again.</p>}
      {!failed && !reports && <p className="pt-2 text-[14px] text-mute">Loading reports</p>}
      {reports && useful.length === 0 && <p className="pt-2 text-[14px] text-mute">A voice note that the AI could not read. Only its location was saved.</p>}
      <ul className="grid gap-2 pt-2">
        {useful.map((r) => (
          <li key={r.id} className="rounded-2xl border border-line p-3.5">
            {/* eslint-disable-next-line @next/next/no-img-element -- a data URL, nothing for next/image to optimise */}
            {r.photo && <img src={`data:image/jpeg;base64,${r.photo}`} alt="Photo sent with this report" className="mb-2 max-h-64 w-full rounded-xl object-cover" />}
            {r.transcript && <p dir="auto" className="whitespace-pre-line font-urdu text-[16px] leading-[2.1]">{r.transcript}</p>}
            <p className="pt-1 text-[13px] text-mute">{ago(r.createdAt, now)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
