"use client";

import { ChevronLeft, Phone } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { HELPLINES } from "@/lib/helplines";
import { setLang } from "@/lib/phone";
import { LogoMark, Wordmark } from "../Logo";
import { useLang, useT } from "./Language";

/** Citizen screens: one phone-wide column, in English or, when the person picks it, Urdu from right to left (SRS NFR-3). */
export function Frame({ back, children }: { back?: boolean; children: ReactNode }) {
  const lang = useLang();
  const t = useT();
  return (
    <div lang={lang} dir={lang === "ur" ? "rtl" : "ltr"} className="mx-auto flex min-h-dvh max-w-[460px] flex-col px-4 pb-[calc(20px+env(safe-area-inset-bottom))] font-sans leading-snug ur:font-urdu ur:leading-[2]">
      <header className="flex h-16 shrink-0 items-center gap-2.5" dir="ltr">
        <Link href="/" className="flex items-center gap-2.5 rounded-xl font-sans" aria-label="City Pulse home"><LogoMark className="size-10" /><Wordmark className="text-[22px]" /></Link>
        <span className="rounded-full bg-lime px-2.5 py-1 font-sans text-xs font-bold leading-4">Demo</span>
        <button type="button" onClick={() => setLang(lang === "ur" ? "en" : "ur")} aria-label={lang === "ur" ? "Change to English" : "اردو میں دیکھیں، Change to Urdu"} className="ml-auto h-11 shrink-0 rounded-full bg-card px-4 text-[15px] font-bold leading-none shadow-card">
          {lang === "ur" ? <span lang="en" className="font-sans">EN</span> : <span lang="ur" className="font-urdu">اردو</span>}
        </button>
        {back && <Link href="/" aria-label={t("Back", "واپس")} className="order-first grid size-11 shrink-0 place-items-center rounded-full bg-card shadow-card ur:order-last"><ChevronLeft size={20} className="rtl:rotate-180" /></Link>}
      </header>
      {children}
    </div>
  );
}

/** SRS FR-6: plain tel: links, so they work whatever happens to the rest of the app. */
export function CallButtons() {
  const t = useT();
  return (
    <section aria-label={t("Call directly", "سیدھا کال کریں")}>
      <h2 className="px-1 text-[17px] font-bold">{t("Call directly", "سیدھا کال کریں")}</h2>
      <ul className="grid grid-cols-4 gap-2 pt-1">
        {HELPLINES.map(({ name, ur, number }) => (
          <li key={number}>
            <a href={`tel:${number}`} aria-label={t(`Call ${name}, ${number}`, `${ur} کو کال کریں، ${number}`)} className="flex h-full flex-col items-center rounded-[22px] bg-card px-1 pb-2 pt-3 text-center shadow-card transition-colors hover:bg-lime-soft active:bg-lime">
              <Phone size={16} aria-hidden />
              <span className="pt-1.5 font-sans text-[22px] font-bold leading-none tabular-nums">{number}</span>
              <span className="whitespace-nowrap pt-1 text-[13px] ur:pt-0 ur:leading-[2.1]">{t(name, ur)}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DemoNote() {
  const t = useT();
  return <p className="px-2 pt-4 text-center text-[13px] text-mute">{t("This is a demo. Reports do not reach the real departments. In a real emergency, call.", "یہ ڈیمو ہے۔ رپورٹ اصلی اداروں تک نہیں جاتی، اصلی ایمرجنسی میں کال کریں۔")}</p>;
}
