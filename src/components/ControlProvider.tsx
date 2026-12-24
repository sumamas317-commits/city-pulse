"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CATEGORY } from "@/lib/display";
import { watchIncidents, type LiveState } from "@/lib/live";
import { loadPage } from "@/lib/load-page";
import type { Category, Incident, Session, Severity, Status } from "@/lib/types";

type Patch = { status?: Status; severity?: Severity; category?: Category };
type Control = {
  session: Session;
  /** Every incident for the operator, only its own for a department. */
  incidents: Incident[];
  live: LiveState;
  selected: Incident | undefined;
  toast: { id: number; text: string } | null;
  openIncident: (id: string) => void;
  closeIncident: () => void;
  clearToast: () => void;
  updateIncident: (id: string, patch: Patch) => Promise<void>;
  runDemo: (action: "report" | "reset") => Promise<void>;
};

const Context = createContext<Control | null>(null);

export function useControl() {
  const value = useContext(Context);
  if (!value) throw new Error("useControl needs ControlProvider");
  return value;
}

/** What to tell staff when an update brings something new. */
function news(before: Incident[], after: Incident[]) {
  const old = new Map(before.map((i) => [i.id, i]));
  for (const i of after) {
    const was = old.get(i.id);
    const name = `${CATEGORY[i.category].label} in ${i.area}`;
    if (!was) return i.departments.length ? `${name}: ${i.departments.join(", ")} alerted.` : `${name}: an operator needs to sort it.`;
    if (i.reportCount > was.reportCount) return `${name}: now ${i.reportCount} reports.`;
  }
}

export function ControlProvider({ session, initial, children }: { session: Session; initial: Incident[] | null; children: ReactNode }) {
  const [all, setAll] = useState(initial ?? []);
  const [live, setLive] = useState<LiveState>(initial ? "live" : "offline");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toast, setToast] = useState<Control["toast"]>(null);
  const seen = useRef(initial);
  const { role } = session;

  const mine = useCallback((list: Incident[]) => (role === "operator" ? list : list.filter((i) => i.departments.includes(role))), [role]);
  const say = useCallback((text: string) => setToast({ id: Date.now(), text }), []);

  useEffect(() => watchIncidents({
    onData: (next) => {
      const text = seen.current && news(mine(seen.current), mine(next));
      if (text) say(text);
      seen.current = next;
      setAll(next);
    },
    onState: setLive,
  }), [mine, say]);

  const send = useCallback(async (url: string, method: string, body: object) => {
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    if (res?.status === 401) loadPage("/login");
    if (!res?.ok) say("That did not save. Check the connection and try again.");
    return res?.ok ?? false;
  }, [say]);

  const updateIncident = useCallback(async (id: string, patch: Patch) => {
    const before = seen.current ?? [];
    if (!patch.category) setAll((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)));
    if (!(await send(`/api/incidents/${id}`, "PATCH", patch))) setAll(before);
  }, [send]);

  const runDemo = useCallback(async (action: "report" | "reset") => {
    if (await send("/api/demo", "POST", { action }) && action === "reset") {
      setSelectedId(null);
      say("Sample incidents are back.");
    }
  }, [send, say]);

  const value = useMemo<Control>(() => {
    const incidents = mine(all);
    return {
      session, incidents, live, toast, updateIncident, runDemo,
      selected: incidents.find((i) => i.id === selectedId),
      openIncident: setSelectedId,
      closeIncident: () => setSelectedId(null),
      clearToast: () => setToast(null),
    };
  }, [session, all, live, toast, selectedId, mine, updateIncident, runDemo]);

  return <Context value={value}>{children}</Context>;
}
