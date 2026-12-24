"use client";

import { BadgeCheck, Check, MapPin, WifiOff } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { areaUr } from "@/lib/areas";
import { CATEGORY, SEVERITY, STATUS } from "@/lib/display";
import { watchIncident, type LiveState } from "@/lib/live";
import { DEPARTMENTS } from "@/lib/routing";
import { STATUSES, type Incident } from "@/lib/types";
import { CallButtons, DemoNote, Frame } from "./Frame";
import { useT } from "./Language";

/** SRS FR-5 and FR-18: what the system understood, who was alerted, and the live status. */
export function StatusView({ initial }: { initial: Incident }) {
  const t = useT();
  const [incident, setIncident] = useState(initial);
  const [live, setLive] = useState<LiveState>("live");
  useEffect(() => watchIncident(initial.id, { onData: setIncident, onState: setLive }), [initial.id]);

  const { icon: Icon, tint, ur, label } = CATEGORY[incident.category];
  const severity = SEVERITY[incident.severity];
  const step = STATUSES.indexOf(incident.status);
  const sorted = incident.category !== "unclear";
  const n = incident.reportCount;
  return (
    <Frame back>
      <main className="grid grid-cols-1 gap-4">
        <section className="rounded-[28px] bg-card p-5 shadow-card">
          <div className="flex items-center gap-3">
            <span className="grid size-14 shrink-0 place-items-center rounded-full" style={{ background: tint }}><Icon size={24} /></span>
            <h1 className="min-w-0 text-[24px] font-bold ur:leading-[2.15]">{t(sorted ? label : "Being checked", ur)}</h1>
            <span className="ms-auto flex shrink-0 items-center gap-2 rounded-full border border-line px-3 py-1 text-[15px] font-bold ur:leading-[1.8]">
              <span className="size-3 rounded-full" style={{ background: severity.color }} />{t(severity.label, severity.ur)}
            </span>
          </div>
          <p className="pt-3 text-[18px]">{t(incident.summaryEn, incident.summaryUr)}</p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-[14px] text-mute ur:pt-1">
            <span className="flex items-center gap-1.5"><MapPin size={15} />{t(incident.area, areaUr(incident.area))}</span>
            <span>{t(n === 1 ? "1 report" : `${n} reports`, n === 1 ? "ایک رپورٹ" : `${n} رپورٹیں`)}</span>
            {incident.confirmed && <span className="flex items-center gap-1 rounded-full bg-lime px-2.5 py-0.5 font-bold text-ink ur:py-0"><BadgeCheck size={14} />{t("Confirmed", "تصدیق شدہ")}</span>}
          </p>
        </section>

        <section className="on-dark rounded-[28px] bg-night p-5 text-card shadow-card" aria-live="polite">
          <h2 className="flex items-baseline justify-between text-[17px] font-bold">{t("Live status", "تازہ صورتحال")}
            {live === "live"
              ? <span className="flex items-center gap-2 text-[13px] font-semibold text-[#c9c9c0]"><span className="size-2 rounded-full bg-lime motion-safe:animate-pulse" />{t("Live", "لائیو")}</span>
              : <span className="flex items-center gap-2 text-[13px] font-semibold text-orange"><WifiOff size={14} />{t("Offline, reconnecting", "آف لائن، دوبارہ جڑ رہے ہیں")}</span>}
          </h2>
          <ol className="grid grid-cols-3 pt-3">
            {STATUSES.map((s, i) => (
              <li key={s} aria-current={i === step ? "step" : undefined} className={`relative grid justify-items-center text-center ${i <= step ? "" : "text-[#a9aaa2]"}`}>
                {i > 0 && <span aria-hidden className="absolute start-[calc(-50%+22px)] top-[21px] h-[3px] w-[calc(100%-44px)] rounded-full bg-[#ffffff24]"><span className="block h-full rounded-full bg-lime transition-[width] duration-700" style={{ width: i <= step ? "100%" : 0 }} /></span>}
                <span className={`relative grid size-11 place-items-center rounded-full font-sans text-[15px] font-bold transition-colors duration-500 ${i <= step ? "bg-lime text-night" : "bg-[#ffffff1a]"}`}>{i <= step ? <Check size={19} strokeWidth={2.8} /> : i + 1}</span>
                <span className="pt-2 text-[15px] font-bold ur:pt-1">{t(["Received", "Team sent", "Resolved"][i], STATUS[s].ur)}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-[28px] bg-card p-5 shadow-card">
          <h2 className="text-[17px] font-bold">{t("Alerted (demo)", "جن کو اطلاع دی گئی (ڈیمو)")}</h2>
          {incident.departments.length === 0 && <p className="pt-1 text-[16px] ur:pt-0">{t("A control room operator will read your report and send it to the right team.", "کنٹرول روم کا آپریٹر رپورٹ دیکھ کر صحیح ٹیم کو بھیجے گا۔")}</p>}
          <ul className="flex flex-wrap gap-2 pt-3 empty:hidden ur:pt-1.5">
            {incident.departments.map((name) => (
              <li key={name} className="rounded-full bg-lime-soft px-4 py-2 text-[16px] font-bold ur:py-0.5 ur:leading-[2.1]">{t(name, DEPARTMENTS.find((d) => d.name === name)?.ur ?? name)}</li>
            ))}
          </ul>
        </section>
        <CallButtons />
        <Link href="/" className="flex h-14 items-center justify-center gap-3 rounded-full border border-ink text-[17px] font-bold leading-none">{t("Go to home", "ہوم پر جائیں")}</Link>
      </main>
      <DemoNote />
    </Frame>
  );
}
