"use client";

import { AnimatePresence, motion } from "motion/react";
import { Building2, ChevronDown, House, Map, PanelLeftClose, PanelLeftOpen, Phone, Siren, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { isOpen } from "@/lib/display";
import { DEPARTMENTS } from "@/lib/routing";
import type { Incident, Role } from "@/lib/types";
import { useControl } from "./ControlProvider";
import { LogoMark, Wordmark } from "./Logo";

type SubItem = { href: string; label: string; count: (list: Incident[]) => number };
type Item = { href: string; label: string; icon: LucideIcon; sub?: SubItem[] };

/** Views of the incident list. Also shown as chips on the incidents page, which is the submenu on phones. */
export const INCIDENT_VIEWS: (SubItem & { view: string; match: (i: Incident) => boolean })[] = [
  { view: "", label: "All incidents", match: () => true },
  { view: "new", label: "Waiting", match: (i: Incident) => i.status === "new" },
  { view: "team_sent", label: "Team sent", match: (i: Incident) => i.status === "team_sent" },
  { view: "resolved", label: "Resolved", match: (i: Incident) => i.status === "resolved" },
  { view: "unclear", label: "Needs sorting", match: (i: Incident) => i.category === "unclear" && isOpen(i) },
].map((v) => ({ ...v, href: `/control/incidents${v.view && `?view=${v.view}`}`, count: (list) => list.filter(v.match).length }));

const TEAM_LINKS: SubItem[] = DEPARTMENTS.map(({ slug, name }) => ({
  href: `/control/departments/${slug}`, label: name,
  count: (list) => list.filter((i) => isOpen(i) && i.departments.includes(name)).length,
}));

export function navFor(role: Role): Item[] {
  const views = role === "operator" ? INCIDENT_VIEWS : INCIDENT_VIEWS.filter((v) => v.view !== "unclear");
  return [
    { href: "/control", label: "Home", icon: House },
    { href: "/control/incidents", label: "Incidents", icon: Siren, sub: views },
    { href: "/control/map", label: "Live map", icon: Map },
    ...(role === "operator" ? [{ href: "/control/departments", label: "Teams", icon: Building2, sub: TEAM_LINKS }] : []),
    { href: "/control/helplines", label: "Helplines", icon: Phone },
  ];
}

export function useNav() {
  const { session, incidents } = useControl();
  const path = usePathname();
  const view = useSearchParams().get("view");
  const items = navFor(session.role);
  const active = Math.max(0, items.findIndex((n) => (n.href === "/control" ? path === n.href : path.startsWith(n.href))));
  return { items, active, here: view ? `${path}?view=${view}` : path, hasNew: incidents.some((i) => i.status === "new"), incidents };
}

const STEP = 50;
const SUB = 38;
const spring = { type: "spring", stiffness: 380, damping: 30, mass: 0.9 } as const;
const ease = { duration: 0.34, ease: [0.22, 1, 0.36, 1] } as const;

/**
 * Desktop menu. Small, it is a black rail of icons with submenus that fly out beside it.
 * Wide, it shows names, and submenus open inside it.
 * The white disc is a window onto a dark copy of the menu that moves the opposite way,
 * so each item changes colour exactly where the disc covers it.
 */
export function Sidebar({ wide, onToggle }: { wide: boolean; onToggle: () => void }) {
  const { items, active, here, hasNew, incidents } = useNav();
  const [choice, setChoice] = useState<{ at: number; open: number | null } | null>(null);
  // The active item's submenu is open until someone opens or closes one by hand on this page.
  const open = !wide ? null : choice?.at === active ? choice.open : active;
  const height = (i: number) => (open === i ? (items[i].sub?.length ?? 0) * SUB + (items[i].sub ? 8 : 0) : 0);
  const top = (i: number) => items.slice(0, i).reduce((sum, _, j) => sum + STEP + height(j), 0);
  const y = top(active);
  const Toggle = wide ? PanelLeftClose : PanelLeftOpen;

  return (
    <motion.div initial={false} animate={{ width: wide ? 232 : 64 }} transition={ease}
      className="fixed inset-y-2.5 left-6 z-40 hidden flex-col gap-2 lg:flex">
      <Link href="/control" aria-label="City Pulse home" className="flex items-center gap-2.5 self-start rounded-full pl-2">
        <LogoMark />{wide && <Wordmark className="text-[26px]" />}
      </Link>
      <nav aria-label="Main" className="on-dark relative flex min-h-0 w-full flex-1 flex-col rounded-[32px] bg-night pt-11">
        <div className={wide ? "min-h-0 flex-1 overflow-y-auto overflow-x-hidden [scrollbar-width:none]" : "flex-1"}>
        <div className="relative">
        <ul>
          {items.map(({ href, label, icon: Icon, sub }, i) => (
            <li key={href} className="group relative">
              <div className="flex items-center" style={{ height: STEP }}>
                <Link href={href} aria-label={label} aria-current={i === active ? "page" : undefined}
                  onClick={() => setChoice(null)}
                  className="flex h-full min-w-0 flex-1 items-center gap-3.5 rounded-full pl-[22px] text-[15px] font-semibold text-[#a9aaa2] transition-colors hover:text-[#f3f3ee]">
                  <span className="relative shrink-0">
                    <Icon size={20} strokeWidth={1.8} className="transition-transform duration-200 group-hover:scale-110" />
                    {label === "Incidents" && hasNew && <NewDot />}
                  </span>
                  {wide && <span className="truncate">{label}</span>}
                </Link>
                {wide && sub && (
                  <button aria-expanded={open === i} aria-label={`${label} submenu`} onClick={() => setChoice({ at: active, open: open === i ? null : i })}
                    className={`relative z-10 mr-3 grid size-9 shrink-0 place-items-center rounded-full ${i === active ? "text-night hover:bg-canvas" : "text-[#a9aaa2] hover:text-[#f3f3ee]"}`}>
                    <ChevronDown size={17} className={`transition-transform duration-300 ${open === i ? "rotate-180" : ""}`} />
                  </button>
                )}
              </div>

              {wide && (
                <AnimatePresence initial={false}>
                  {sub && open === i && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: height(i), opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} className="overflow-hidden">
                      <SubMenu sub={sub} here={here} incidents={incidents} className="ml-[31px] border-l border-[#ffffff24] pl-3 pr-4" />
                    </motion.div>
                  )}
                </AnimatePresence>
              )}

              {!wide && (
                <div className="pointer-events-none absolute left-full top-0 z-10 -translate-x-1 pl-4 opacity-0 transition duration-200 group-focus-within:pointer-events-auto group-focus-within:translate-x-0 group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:translate-x-0 group-hover:opacity-100">
                  <div className={`rounded-2xl bg-night text-card shadow-card ${sub ? "w-52 p-2" : "mt-1.5 px-3.5 py-2"}`}>
                    <p className={`whitespace-nowrap text-[13px] font-semibold ${sub ? "px-3 pb-1.5 pt-1 text-[#a9aaa2]" : ""}`}>{label}</p>
                    {sub && <SubMenu sub={sub} here={here} incidents={incidents} />}
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
        <Indicator items={items} wide={wide} y={y} top={top} />
        </div>
        </div>
        <button onClick={onToggle} aria-expanded={wide} aria-label={wide ? "Make the menu small" : "Show menu names"}
          className="m-2.5 mt-1 flex h-11 items-center gap-3.5 rounded-full pl-3 text-[14px] font-semibold text-[#a9aaa2] transition-colors hover:bg-[#ffffff14] hover:text-[#f3f3ee]">
          <Toggle size={20} strokeWidth={1.8} className="shrink-0" />{wide && "Small menu"}
        </button>
      </nav>
    </motion.div>
  );
}

function Indicator({ items, wide, y, top }: { items: Item[]; wide: boolean; y: number; top: (i: number) => number }) {
  return (
    <motion.div aria-hidden className="pointer-events-none absolute left-0 top-0 w-full" style={{ height: STEP }}
      initial={false} animate={{ y }} transition={spring}>
      {!wide && (
        <svg viewBox="0 0 10 92" className="absolute -right-[9px] top-1/2 h-[92px] w-[10px] -translate-y-1/2 fill-night">
          <path d="M0 0c0 20 9 26 9 46s-9 26-9 46Z" />
        </svg>
      )}
      <span className="absolute inset-x-2.5 top-[3px] h-11 overflow-hidden rounded-full bg-card text-night">
        <motion.span className="absolute inset-x-0 -top-[3px]" initial={false} animate={{ y: -y }} transition={spring}>
          {items.map(({ href, label, icon: Icon }, i) => (
            <motion.span key={href} initial={false} animate={{ y: top(i) }} transition={spring}
              className="absolute inset-x-0 top-0 flex items-center gap-3.5 whitespace-nowrap pl-3 text-[15px] font-bold" style={{ height: STEP }}>
              <Icon size={20} strokeWidth={1.8} className="shrink-0" />{wide && label}
            </motion.span>
          ))}
        </motion.span>
      </span>
    </motion.div>
  );
}

function SubMenu({ sub, here, incidents, className = "" }: { sub: SubItem[]; here: string; incidents: Incident[]; className?: string }) {
  return (
    <ul className={className}>
      {sub.map(({ href, label, count }) => {
        const n = count(incidents);
        return (
          <li key={href}>
            <Link href={href} aria-current={here === href ? "page" : undefined} style={{ height: SUB }}
              className="flex items-center justify-between gap-2 rounded-full px-3 text-[14px] font-semibold text-[#a9aaa2] transition-colors hover:text-[#f3f3ee] aria-[current=page]:text-lime">
              <span className="truncate">{label}</span>
              {n > 0 && <span className="text-[12px] font-bold tabular-nums">{n}</span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Phones and tablets: floating bottom bar. The white pill slides and recolours the tabs the same way. */
export function TabBar() {
  const { items, active, hasNew } = useNav();
  const n = items.length;
  const tab = "grid h-[54px] content-center justify-items-center gap-0.5 rounded-full text-[11px] font-bold";
  const columns = { gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` };
  return (
    <nav aria-label="Main" className="on-dark fixed inset-x-2.5 bottom-[calc(10px+env(safe-area-inset-bottom))] z-40 mx-auto max-w-md rounded-full bg-night p-[5px] shadow-card lg:hidden">
      <div className="relative">
        <ul className="grid" style={columns}>
          {items.map(({ href, label, icon: Icon }, i) => (
            <li key={href}>
              <Link href={href} aria-current={i === active ? "page" : undefined} className={`${tab} text-[#a9aaa2]`}>
                <span className="relative"><Icon size={20} strokeWidth={1.8} />{label === "Incidents" && hasNew && <NewDot />}</span>
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <motion.div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 overflow-hidden rounded-full bg-card text-night" style={{ width: `${100 / n}%` }}
          initial={false} animate={{ x: `${active * 100}%` }} transition={spring}>
          <motion.div className="grid" style={{ ...columns, width: `${n * 100}%` }} initial={false} animate={{ x: `${(active * -100) / n}%` }} transition={spring}>
            {items.map(({ href, label, icon: Icon }) => <span key={href} className={tab}><Icon size={20} strokeWidth={1.8} />{label}</span>)}
          </motion.div>
        </motion.div>
      </div>
    </nav>
  );
}

const NewDot = () => <span className="absolute -right-1.5 -top-1 size-2.5 rounded-full bg-orange ring-2 ring-night" />;
