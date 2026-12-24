"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import type { Incident, Session } from "@/lib/types";
import { ControlProvider, useControl } from "./ControlProvider";
import { Header } from "./Header";
import { IncidentDialog } from "./IncidentDialog";
import { Sidebar, TabBar } from "./Nav";

export function Shell({ session, initial, wideMenu, children }: { session: Session; initial: Incident[] | null; wideMenu: boolean; children: ReactNode }) {
  const [wide, setWide] = useState(wideMenu);
  const toggle = () => {
    document.cookie = `cp_menu=${wide ? "small" : "wide"}; path=/; max-age=31536000; samesite=lax`;
    setWide(!wide);
  };
  return (
    <MotionConfig reducedMotion="user">
      <ControlProvider session={session} initial={initial}>
        <Sidebar wide={wide} onToggle={toggle} />
        <div className={`overflow-x-clip transition-[padding] duration-[340ms] ease-[cubic-bezier(.22,1,.36,1)] ${wide ? "lg:pl-[282px]" : "lg:pl-[122px]"}`}>
          <Header wide={wide} />
          <main className="@container mx-auto max-w-[1400px] px-3 pb-28 pt-5 sm:px-6 lg:pb-10 lg:pl-0">{children}</main>
        </div>
        <TabBar />
        <IncidentDialog />
        <Toast />
      </ControlProvider>
    </MotionConfig>
  );
}

function Toast() {
  const { toast, clearToast } = useControl();
  const id = toast?.id;
  useEffect(() => {
    if (!id) return;
    const t = setTimeout(clearToast, 5000);
    return () => clearTimeout(t);
    // Only a new toast restarts the timer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-3 bottom-24 z-50 flex justify-center lg:bottom-8">
      <AnimatePresence>
        {toast && (
          <motion.p key={toast.id} className="absolute bottom-0 rounded-2xl bg-night px-5 py-3 text-[14px] font-semibold text-card shadow-card"
            initial={{ opacity: 0, y: 24, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }}>
            {toast.text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
