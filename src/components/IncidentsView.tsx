"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { byUrgency, CATEGORY } from "@/lib/display";
import { DEPARTMENTS } from "@/lib/routing";
import type { Department } from "@/lib/types";
import { Card } from "./Card";
import { useControl } from "./ControlProvider";
import { IncidentTable } from "./IncidentTable";
import { INCIDENT_VIEWS, navFor } from "./Nav";

const CHIP = "flex h-10 shrink-0 items-center gap-2 rounded-full border border-line px-4 text-[14px] font-semibold transition-colors hover:bg-lime-soft";
const ROW = "-mx-4 flex gap-2 overflow-x-auto px-4 pt-3 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0";

/** SRS FR-15 and FR-19. Pass a team to lock the list to one department. */
export function IncidentsView({ team: fixed }: { team?: Department }) {
  const { session, incidents } = useControl();
  const [picked, setPicked] = useState<Department | null>(null);
  const [query, setQuery] = useState("");
  const view = useSearchParams().get("view") ?? "";
  const { match } = INCIDENT_VIEWS.find((v) => v.view === view) ?? INCIDENT_VIEWS[0];
  const team = fixed ?? picked;
  const views = navFor(session.role)[1].sub!;
  const q = query.trim().toLowerCase();
  const rows = incidents
    .filter((i) => (!team || i.departments.includes(team)) && (fixed || match(i)))
    .filter((i) => !q || `${CATEGORY[i.category].label} ${i.area} ${i.summaryEn} ${i.summaryUr}`.toLowerCase().includes(q))
    .sort(byUrgency);

  return (
    <Card className="overflow-hidden">
      <div className="p-4 sm:p-6 sm:pb-4">
        <label className="flex h-14 items-center gap-3 rounded-full border border-line px-5 focus-within:border-ink">
          <Search size={18} aria-hidden /><span className="sr-only">Search incidents</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by area or problem" className="w-full bg-transparent text-[16px] outline-none placeholder:text-mute" />
        </label>
        {!fixed && (
          <nav aria-label="Incident views" className={ROW}>
            {views.map(({ href, label, count }) => (
              <Link key={href} href={href} aria-current={href.endsWith(view ? `=${view}` : "incidents") ? "page" : undefined}
                className={`${CHIP} aria-[current=page]:border-night aria-[current=page]:bg-night aria-[current=page]:text-card`}>
                {label}<span className="text-[13px] tabular-nums opacity-70">{count(incidents)}</span>
              </Link>
            ))}
          </nav>
        )}
        {!fixed && session.role === "operator" && (
          <div role="group" aria-label="Filter by team" className={ROW}>
            {[null, ...DEPARTMENTS.map((d) => d.name)].map((name) => (
              <button key={name ?? "all"} aria-pressed={picked === name} onClick={() => setPicked(picked === name ? null : name)}
                className={`${CHIP} aria-pressed:border-orange aria-pressed:bg-orange`}>{name ?? "All teams"}</button>
            ))}
          </div>
        )}
      </div>
      <IncidentTable incidents={rows} />
    </Card>
  );
}
