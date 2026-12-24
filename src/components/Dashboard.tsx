"use client";

import { ArrowRight, ArrowUpRight, Check, MapPin, Plus, Siren, TriangleAlert } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { byUrgency, CATEGORY, elapsed, isOpen, SEVERITY } from "@/lib/display";
import { DEPARTMENTS } from "@/lib/routing";
import { useNow } from "@/lib/clock";
import type { Incident, Severity } from "@/lib/types";
import { Card, Rings, TiltCard } from "./Card";
import { useControl } from "./ControlProvider";
import { IncidentTable } from "./IncidentTable";
import { WeekChart } from "./WeekChart";

export function Dashboard() {
  const { session: { role }, incidents, runDemo } = useControl();
  const operator = role === "operator";
  const sorted = [...incidents].sort(byUrgency);
  const open = sorted.filter(isOpen);
  const high = open.filter((i) => i.severity === "high");
  const waiting = open.filter((i) => i.status === "new");

  return (
    <>
      <h1 className={operator ? "sr-only" : "pb-4 text-[30px] font-bold leading-tight tracking-[-0.02em]"}>{operator ? "Control room" : role}</h1>
      <div className="grid grid-cols-2 gap-4 pt-1 sm:gap-[22px] @min-[860px]:grid-cols-[repeat(3,minmax(0,1fr))_minmax(290px,340px)]">
        <Stat value={open.length} unit="open" text={operator ? "incidents across Karachi" : "incidents for your team"} note={`${waiting.length} waiting for a team`} icon={<Siren size={18} />} angle={-3} fill="#d6f163" line="#b5cf45" />
        <Stat value={high.length} unit="high" text="severity, help these first" note={`${high.filter((i) => i.status === "new").length} without a team`} icon={<TriangleAlert size={18} />} angle={2} fill="#f2884b" line="#fbd0b4" delay={0.08} />

        {operator ? <motion.button onClick={() => runDemo("report")} whileTap={{ scale: 0.98 }}
          initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 170, damping: 20, delay: 0.16 }}
          className="group col-span-2 flex items-center justify-between rounded-[26px] border-[1.5px] border-dashed border-[#13141229] bg-card p-4 pl-5 text-left @min-[560px]:col-span-1 @min-[860px]:flex-col @min-[860px]:justify-center @min-[860px]:gap-4 @min-[860px]:text-center">
          <span className="text-[17px] font-semibold">Send a test report<span className="block text-[13.5px] font-medium text-mute">Watch it arrive live</span></span>
          <span className="grid size-14 place-items-center rounded-full bg-lime transition-transform duration-300 group-hover:rotate-90"><Plus size={24} /></span>
        </motion.button> : (
          <div className="col-span-2 @min-[560px]:col-span-1">
            <TiltCard angle={-2} delay={0.16} className="bg-card">
              <div className="flex h-full min-h-[120px] flex-col justify-end p-5">
                <p className="text-[27px] font-bold leading-none tracking-[-0.02em] sm:text-[31px]">{incidents.length - open.length} resolved</p>
                <p className="pt-1.5 text-[15px] leading-snug">by your team so far</p>
              </div>
            </TiltCard>
          </div>
        )}

        <div className="col-span-2 @min-[560px]:col-span-1">
          <TiltCard angle={3} delay={0.24} className="bg-orange">
            <Link href="/control/map" className="relative flex h-full min-h-[184px] flex-col justify-end gap-2.5 p-[22px]">
              <PulseLines />
              <span className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-night/20"><ArrowUpRight size={20} /></span>
              <span className="relative text-[27px] font-bold leading-none tracking-[-0.02em]">Live map</span>
              <span className="relative text-[15px] font-semibold">{new Set(open.map((i) => i.area)).size} areas with open incidents</span>
              <span className="relative flex gap-2 text-[13px] font-semibold">
                <span className="rounded-full bg-card px-3.5 py-1.5">severity pins</span><span className="rounded-full bg-card px-3.5 py-1.5">area pulse</span>
              </span>
            </Link>
          </TiltCard>
        </div>
      </div>

      <div className="grid gap-4 pt-5 sm:gap-[22px] sm:pt-[22px] @min-[860px]:grid-cols-[minmax(0,1fr)_minmax(290px,340px)]">
        <div className="flex min-w-0 flex-col gap-4 sm:gap-[22px]">
          {operator && <WeekChart />}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between px-4 pb-4 pt-5 sm:px-6">
              <h2 className="text-[19px] font-bold">Open incidents</h2>
              <MoreLink href="/control/incidents">See all</MoreLink>
            </div>
            <IncidentTable incidents={open.slice(0, 6)} />
          </Card>
        </div>
        <div className="grid min-w-0 content-start gap-4 sm:gap-[22px] @min-[640px]:grid-cols-2 @min-[860px]:grid-cols-1">
          <NextUp incident={waiting[0]} />
          {operator && <TeamsProgress open={open} />}
          <AreaPulse open={open} />
        </div>
      </div>
    </>
  );
}

function Stat({ value, unit, text, note, icon, angle, fill, line, delay }: {
  value: number; unit: string; text: string; note: string; icon: React.ReactNode; angle: number; fill: string; line: string; delay?: number;
}) {
  return (
    <TiltCard angle={angle} delay={delay} className="bg-card">
      <Rings fill={fill} line={line} />
      <div className="relative flex min-h-[168px] flex-col p-3.5 sm:min-h-[184px] sm:p-5">
        <span className="grid size-9 place-items-center rounded-full" style={{ background: fill }}>{icon}</span>
        <p className="mt-auto pt-6 text-[27px] font-bold leading-none tracking-[-0.02em] sm:text-[31px]">
          <motion.span key={value} className="inline-block" initial={{ y: -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{value}</motion.span> {unit}
        </p>
        <p className="pt-1.5 text-[14px] leading-snug sm:text-[15px]">{text}</p>
        <p className="pt-1 text-[13px] text-mute">{note}</p>
      </div>
    </TiltCard>
  );
}

const PulseLines = () => (
  <svg viewBox="0 0 340 180" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden fill="none" stroke="#fff" strokeOpacity=".34" strokeWidth="1.8">
    {[0, 11, 22].map((y, i) => (
      <motion.path key={y} d={`M-10 ${30 + y}H170l10-16 14 ${40 - i * 6} 14-${50 - i * 8} 12 ${26 + i * 2}H350`} vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, delay: 0.4 + i * 0.15 }} />
    ))}
  </svg>
);

const MoreLink = ({ href, children }: { href: string; children: string }) => (
  <Link href={href} className="group flex items-center gap-3 rounded-full text-[14px] font-semibold">
    {children}<span className="grid size-9 place-items-center rounded-full border border-ink transition-colors group-hover:bg-lime"><ArrowRight size={16} /></span>
  </Link>
);

/** The most urgent incident nobody has answered, with its waiting time. */
function NextUp({ incident }: { incident?: Incident }) {
  const { openIncident, updateIncident } = useControl();
  const now = useNow();
  return (
    <Card className="on-dark overflow-hidden !bg-night p-5 text-card sm:p-6" delay={0.1}>
      <p className="flex items-center gap-2 text-[14px] font-semibold text-[#c9c9c0]">
        <span className="size-2 rounded-full bg-lime motion-safe:animate-pulse" />{incident ? "Needs a team now" : "All clear"}
      </p>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={incident?.id ?? "none"} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.22 }}>
          {incident ? (
            <>
              <button onClick={() => openIncident(incident.id)} className="mt-3 rounded-lg text-left">
                <span className="block text-[20px] font-bold leading-tight underline-offset-4 hover:underline">{CATEGORY[incident.category].label} in {incident.area}</span>
                <span className="block pt-1 text-[14px] text-[#c9c9c0]">{incident.summaryEn}</span>
              </button>
              <div className="flex items-end justify-between gap-3 pt-5">
                <p className="text-[32px] font-bold leading-none tabular-nums tracking-[-0.02em]">
                  {elapsed(incident.createdAt, now)}<span className="block pt-2 text-[13px] font-medium tracking-normal text-[#c9c9c0]">since first report</span>
                </p>
                <button onClick={() => updateIncident(incident.id, { status: "team_sent" })} className="flex h-12 items-center gap-2 rounded-full bg-lime pl-4 pr-5 text-[14px] font-bold text-night transition-transform hover:scale-105 active:scale-95">
                  <Check size={18} strokeWidth={2.6} />Send team
                </button>
              </div>
            </>
          ) : <p className="pt-3 text-[20px] font-bold leading-tight">Every open incident has a team.</p>}
        </motion.div>
      </AnimatePresence>
    </Card>
  );
}

/** Share of each department's open incidents that already have a team. */
function TeamsProgress({ open }: { open: Incident[] }) {
  const rows = DEPARTMENTS.map(({ name }) => {
    const mine = open.filter((i) => i.departments.includes(name));
    return { name, total: mine.length, sent: mine.filter((i) => i.status === "team_sent").length };
  }).filter((r) => r.total > 0).sort((a, b) => b.total - a.total).slice(0, 4);
  return (
    <Card className="p-5 sm:p-6" delay={0.05}>
      <h2 className="text-[19px] font-bold leading-tight">Teams sent</h2>
      <p className="pt-0.5 text-[14px] text-mute">Open incidents with a team, busiest first</p>
      <ul className="grid gap-2 py-4">
        {rows.map((r) => (
          <li key={r.name} className="relative flex h-12 items-center justify-between overflow-hidden rounded-full bg-lime-soft px-4 text-[15px] font-semibold">
            <motion.span aria-hidden className="absolute inset-y-0 left-0 rounded-full bg-lime" initial={{ width: 0 }} whileInView={{ width: `${(r.sent / r.total) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
            <span className="relative">{r.name}</span>
            <span className="relative rounded-full bg-card px-2.5 py-1 text-[13px] font-bold tabular-nums">{r.sent} of {r.total}</span>
          </li>
        ))}
      </ul>
      <MoreLink href="/control/departments">All teams</MoreLink>
    </Card>
  );
}

const PULSE: Record<Severity, string> = { high: "Red", medium: "Yellow", low: "Yellow" };

/** SRS FR-20: an area is red with any high incident, yellow with only low or medium ones. */
function AreaPulse({ open }: { open: Incident[] }) {
  const areas = Object.values(open.reduce<Record<string, { area: string; count: number; worst: Severity }>>((acc, i) => {
    const a = (acc[i.area] ??= { area: i.area, count: 0, worst: "low" });
    a.count += 1;
    if (SEVERITY[i.severity].rank < SEVERITY[a.worst].rank) a.worst = i.severity;
    return acc;
  }, {})).sort((a, b) => SEVERITY[a.worst].rank - SEVERITY[b.worst].rank || b.count - a.count).slice(0, 3);
  const arc = Math.PI * 34;
  return (
    <Card className="p-5 sm:p-6 @min-[640px]:col-span-2 @min-[860px]:col-span-1" delay={0.1}>
      <h2 className="text-[19px] font-bold leading-tight">Area pulse</h2>
      <p className="pt-0.5 text-[14px] text-mute">Share of the city&apos;s open incidents</p>
      <ul className="grid grid-cols-3 gap-2 pt-5">
        {areas.map((a) => {
          const color = a.worst === "high" ? SEVERITY.high.color : SEVERITY.medium.color;
          return (
            <li key={a.area} className="text-center">
              <span className="relative mx-auto block w-full max-w-24">
                <svg viewBox="0 0 80 46" fill="none" strokeWidth="7" strokeLinecap="round" aria-hidden>
                  <path d="M6 40a34 34 0 0 1 68 0" stroke="#e8e8e2" />
                  <motion.path d="M6 40a34 34 0 0 1 68 0" stroke={color} strokeDasharray={`${arc} ${arc}`}
                    initial={{ strokeDashoffset: arc }} whileInView={{ strokeDashoffset: arc * (1 - a.count / open.length) }} viewport={{ once: true }} transition={{ duration: 0.9, ease: "easeOut" }} />
                </svg>
                <MapPin size={18} className="absolute inset-x-0 bottom-0 mx-auto" />
              </span>
              <span className="block pt-2 text-[17px] font-bold leading-none">{a.count}</span>
              <span className="block pt-1 text-[13px] font-semibold leading-tight">{a.area}</span>
              <span className="block text-[13px] text-mute">{PULSE[a.worst]}</span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
