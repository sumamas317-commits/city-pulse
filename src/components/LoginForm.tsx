"use client";

import { ArrowRight, Building2, ChevronLeft, LoaderCircle, MonitorCheck } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ACCOUNTS } from "@/lib/accounts";
import { loadPage } from "@/lib/load-page";
import { LogoMark, Wordmark } from "./Logo";

/** SRS FR-15: password login, plus one-tap demo logins for every portal. */
export function LoginForm({ demo }: { demo: boolean }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function login(body: { account: string; password?: string; demo?: boolean }) {
    setBusy(body.demo ? body.account : "form");
    setError("");
    const res = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    if (res?.ok) return loadPage("/control");
    setBusy(null);
    setError(res?.status === 401 ? "That password is not right for this account." : "Could not log in. Check the connection and try again.");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    login({ account: String(data.get("account")), password: String(data.get("password")) });
  }

  const field = "h-14 w-full rounded-full border border-line bg-card px-5 text-[16px] font-semibold outline-none focus:border-ink";
  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto grid min-h-dvh max-w-5xl content-center gap-6 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-10">
        <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="self-center">
          <div className="flex items-center gap-3"><LogoMark /><Wordmark className="text-[30px]" /><span className="rounded-full bg-lime px-2.5 py-1 text-xs font-bold">Demo</span></div>
          <h1 className="pt-8 text-[34px] font-bold leading-tight tracking-[-0.02em]">Staff login</h1>
          <p className="max-w-[42ch] pt-1 text-[15px] text-mute">For the control room and the departments. Reporting a problem needs no login.</p>
          <form onSubmit={submit} className="grid gap-3 pt-6">
            <label className="grid gap-1.5 text-[14px] font-semibold">Account
              <select name="account" className={field} defaultValue="operator">
                {ACCOUNTS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </label>
            <label className="grid gap-1.5 text-[14px] font-semibold">Password
              <input name="password" type="password" autoComplete="current-password" required className={field} />
            </label>
            <p role="alert" className="min-h-5 text-[14px] font-semibold text-[#b3340f]">{error}</p>
            <button disabled={busy !== null} className="flex h-14 items-center justify-center gap-2 rounded-full bg-night text-[16px] font-bold text-card transition-colors hover:bg-[#2b2c28] disabled:opacity-60">
              {busy === "form" ? <LoaderCircle className="animate-spin" size={20} /> : <>Log in<ArrowRight size={18} /></>}
            </button>
          </form>
          <Link href="/" className="mt-5 inline-flex items-center gap-1.5 rounded-full text-[14px] font-semibold underline-offset-4 hover:underline"><ChevronLeft size={16} />Back to the SOS app</Link>
        </motion.section>

        {demo && (
          <motion.section initial={{ opacity: 0, y: 36 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
            className="self-center rounded-[28px] bg-card p-4 shadow-card sm:p-6">
            <h2 className="px-1 text-[20px] font-bold">Demo logins</h2>
            <p className="px-1 pt-0.5 text-[14px] text-mute">Tap one to open that portal. No password needed.</p>
            <ul className="grid gap-2 pt-4 sm:grid-cols-2">
              {ACCOUNTS.map(({ id, name, about }) => {
                const main = id === "operator";
                const Icon = main ? MonitorCheck : Building2;
                return (
                  <li key={id} className={main ? "sm:col-span-2" : ""}>
                    <button onClick={() => login({ account: id, demo: true })} disabled={busy !== null}
                      className={`flex w-full items-center gap-3 rounded-[20px] p-3 text-left transition-colors disabled:opacity-60 ${main ? "bg-lime hover:bg-[#cbe64f]" : "bg-canvas hover:bg-lime-soft"}`}>
                      <span className={`grid size-10 shrink-0 place-items-center rounded-full ${main ? "bg-night text-lime" : "bg-card"}`}>
                        {busy === id ? <LoaderCircle className="animate-spin" size={18} /> : <Icon size={18} />}
                      </span>
                      <span className="min-w-0"><span className="block text-[15px] font-bold leading-tight">{name}</span><span className={`block truncate text-[13px] ${main ? "" : "text-mute"}`}>{about}</span></span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.section>
        )}
      </main>
    </MotionConfig>
  );
}
