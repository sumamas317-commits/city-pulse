"use client";

import { Bell, LogOut, Plus, RotateCcw, Search, Smartphone, UserRound, WifiOff } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { ago, byUrgency, CATEGORY } from "@/lib/display";
import { useNow } from "@/lib/clock";
import { loadPage } from "@/lib/load-page";
import { useControl } from "./ControlProvider";
import { LogoMark, Wordmark } from "./Logo";
import { useNav } from "./Nav";

export function Header({ wide }: { wide: boolean }) {
  const { items, active } = useNav();
  const { label, icon: Icon } = items[active];
  const { session, live, runDemo } = useControl();
  const now = useNow();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas">
      <div className="flex h-16 items-center gap-3 px-3 sm:px-6 lg:h-20 lg:pl-0">
        <Link href="/control" aria-label="City Pulse home" className={`flex items-center gap-2.5 rounded-xl ${wide ? "lg:hidden" : ""}`}>
          <LogoMark className="size-10 lg:hidden" />
          <Wordmark className="text-[22px] lg:text-[30px]" />
        </Link>
        <span className="rounded-full bg-lime px-2.5 py-1 text-xs font-bold">Demo</span>
        <span role="status">
          {live === "offline" && <span className="flex items-center gap-1.5 rounded-full bg-orange px-2.5 py-1 text-xs font-bold"><WifiOff size={13} />Offline</span>}
        </span>

        <div className="ml-auto flex items-center gap-2.5">
          <div className="hidden items-center rounded-full bg-card p-1 text-[14px] font-semibold shadow-card md:flex">
            <span className="flex h-10 items-center gap-2 px-4"><Icon size={16} />{label}</span>
            {session.role === "operator" && (
              <button onClick={() => runDemo("report")} className="flex h-10 items-center gap-1.5 rounded-full bg-canvas px-4 transition-colors hover:bg-lime">
                <Plus size={16} />Test report
              </button>
            )}
          </div>
          <Link href="/control/incidents" aria-label="Search incidents" className="hidden size-11 place-items-center rounded-full bg-card shadow-card transition-colors hover:bg-lime md:grid">
            <Search size={17} />
          </Link>
          <Alerts />
          <Account />
          <time suppressHydrationWarning className="hidden min-w-24 rounded-full bg-card px-4 py-3 text-center text-[14px] font-bold leading-5 tabular-nums shadow-card xl:block">
            {now === null ? "--:--" : new Date(now).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
          </time>
        </div>
      </div>
    </header>
  );
}

function Alerts() {
  const panel = useRef<HTMLDivElement>(null);
  const now = useNow();
  const { incidents, openIncident } = useControl();
  const waiting = incidents.filter((i) => i.status === "new").sort(byUrgency);
  return (
    <>
      <button popoverTarget="alerts" aria-label={`${waiting.length} incidents waiting for a team`}
        className="relative grid size-11 place-items-center rounded-2xl border border-line bg-card transition-colors hover:bg-lime">
        <Bell size={18} />
        {waiting.length > 0 && <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-orange px-1 text-[11px] font-bold">{waiting.length}</span>}
      </button>
      <div ref={panel} id="alerts" popover="auto"
        className="fixed inset-auto right-3 top-16 m-0 w-[min(22rem,calc(100vw-1.5rem))] rounded-3xl bg-card p-2 text-ink shadow-card ring-1 ring-line lg:right-6 lg:top-[76px]">
        <p className="px-3 pb-1 pt-2 text-[15px] font-bold">Waiting for a team</p>
        {waiting.length === 0 && <p className="px-3 pb-3 text-sm text-mute">Every incident has a team.</p>}
        <ul className="max-h-[60vh] overflow-y-auto">
          {waiting.map((i) => {
            const { icon: Icon, tint, label } = CATEGORY[i.category];
            return (
              <li key={i.id}>
                <button onClick={() => { panel.current?.hidePopover(); openIncident(i.id); }}
                  className="flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors hover:bg-soft">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full" style={{ background: tint }}><Icon size={16} /></span>
                  <span className="min-w-0 text-[14px] font-semibold leading-tight">
                    {label} in {i.area}
                    <span className="block pt-0.5 text-[13px] font-medium text-mute">{ago(i.createdAt, now)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}

/** Who is signed in, log out, and the operator's demo reset. */
function Account() {
  const { session, runDemo } = useControl();
  const panel = useRef<HTMLDivElement>(null);
  const [sure, setSure] = useState(false);
  const operator = session.role === "operator";
  const row = "flex h-12 w-full items-center gap-3 rounded-2xl px-3 text-left text-[15px] font-semibold transition-colors hover:bg-soft";

  async function logout() {
    await fetch("/api/login", { method: "DELETE" }).catch(() => null);
    loadPage("/login");
  }

  return (
    <>
      <button popoverTarget="account" aria-label="Account menu" className="grid size-11 place-items-center rounded-2xl bg-night text-lime transition-transform hover:scale-105"><UserRound size={18} /></button>
      <div ref={panel} id="account" popover="auto" onToggle={() => setSure(false)}
        className="fixed inset-auto right-3 top-16 m-0 w-[min(17rem,calc(100vw-1.5rem))] rounded-3xl bg-card p-2 text-ink shadow-card ring-1 ring-line lg:right-6 lg:top-[76px]">
        <p className="px-3 pb-2 pt-2 text-[13px] text-mute">Signed in as<span className="block text-[17px] font-bold text-ink">{operator ? "Operator" : session.role}</span></p>
        <a href="/" target="_blank" className={row}><Smartphone size={17} />Open the SOS app</a>
        {operator && !sure && <button className={row} onClick={() => setSure(true)}><RotateCcw size={17} />Reset demo data</button>}
        {operator && sure && (
          <div className="rounded-2xl bg-canvas p-3 text-[14px]">
            <p>This deletes every report and puts the sample incidents back.</p>
            <div className="flex gap-2 pt-3 font-bold">
              <button className="h-10 flex-1 rounded-full bg-orange" onClick={() => { panel.current?.hidePopover(); runDemo("reset"); }}>Delete and reset</button>
              <button className="h-10 rounded-full bg-card px-4" onClick={() => setSure(false)}>Keep</button>
            </div>
          </div>
        )}
        <button className={row} onClick={logout}><LogOut size={17} />Log out</button>
      </div>
    </>
  );
}
