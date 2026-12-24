"use client";

import { ArrowRight, Download, LoaderCircle, LocateFixed, RotateCw, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { areaUr } from "@/lib/areas";
import { CATEGORY, isOpen } from "@/lib/display";
import { metresBetween } from "@/lib/geo";
import { watchIncidents } from "@/lib/live";
import { forgetUnsent, locate, sendReport, useStored, type Draft, type Place } from "@/lib/phone";
import type { Incident } from "@/lib/types";
import { LogoMark, Wordmark } from "../Logo";
import { CallButtons, DemoNote, Frame } from "./Frame";
import { T, useT } from "./Language";
import { SosButton } from "./SosButton";

export function Home() {
  return (
    <>
      <Splash />
      <Frame>
        <main className="flex flex-1 flex-col gap-5">
          <h1 className="sr-only"><T en="City Pulse, report an emergency in Karachi" ur="City Pulse، کراچی ایمرجنسی رپورٹ" /></h1>
          <Nearby />
          <Unsent />
          <div className="my-auto py-2"><SosButton /></div>
          <LastReport />
          <CallButtons />
        </main>
        <footer>
          <Install />
          <DemoNote />
          <p className="pt-2 text-center text-[14px] font-semibold"><Link href="/login" className="rounded underline underline-offset-4"><T en="Staff login" ur="عملے کا لاگ اِن" /></Link></p>
        </footer>
      </Frame>
    </>
  );
}

function Splash() {
  const [done, setDone] = useState(false);
  if (done) return null;
  return (
    <div className="splash fixed inset-0 z-50 grid place-content-center justify-items-center gap-5 bg-lime" aria-hidden onAnimationEnd={(e) => e.target === e.currentTarget && setDone(true)}>
      <LogoMark className="size-28" /><Wordmark className="text-[42px]" />
    </div>
  );
}

const CARD = "flex items-center gap-3 rounded-[24px] p-3.5 text-start shadow-card";

/** SRS FR-7: a warning while the app is open within 1 km of a high severity incident. */
function Nearby() {
  const t = useT();
  const [here, setHere] = useState<Place | null>(null);
  const [state, setState] = useState<"ask" | "looking" | "denied">("ask");
  const [incidents, setIncidents] = useState<Incident[]>([]);

  useEffect(() => {
    // Look without asking only when the person already allowed it.
    navigator.permissions?.query({ name: "geolocation" }).then((p) => { if (p.state === "granted") locate().then(setHere, () => {}); }, () => {});
  }, []);
  useEffect(() => (here ? watchIncidents({ onData: setIncidents }) : undefined), [here]);

  if (!here) {
    return (
      <button disabled={state === "looking"} className={`${CARD} bg-card`}
        onClick={() => { setState("looking"); locate().then(setHere, () => setState("denied")); }}>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-lime">{state === "looking" ? <LoaderCircle size={19} className="animate-spin" /> : <LocateFixed size={19} />}</span>
        <span className="text-[16px] font-bold ur:leading-[2.15]">{state === "denied" ? t("Allow location in the browser settings", "براؤزر کی سیٹنگ میں لوکیشن کی اجازت دیں") : t("Check for danger near me", "آس پاس کا خطرہ دیکھیں")}</span>
      </button>
    );
  }
  const danger = incidents
    .filter((i) => isOpen(i) && i.severity === "high")
    .map((i) => ({ ...i, metres: metresBetween(i, here) }))
    .filter((i) => i.metres <= 1000)
    .sort((a, b) => a.metres - b.metres)[0];
  if (!danger) {
    return <p role="status" className={`${CARD} bg-lime-soft text-[15px] font-bold`}><span className="size-2.5 shrink-0 rounded-full bg-[#8fb83a]" /><span>{t("No serious danger reported within 1 km", "ایک کلومیٹر میں کوئی بڑا خطرہ رپورٹ نہیں")}</span></p>;
  }
  const metres = Math.max(50, Math.round(danger.metres / 50) * 50);
  const { label, ur } = danger.category === "unclear" ? { label: "Emergency", ur: "ایمرجنسی" } : CATEGORY[danger.category];
  return (
    <Link href={`/status/${danger.id}`} role="alert" className={`${CARD} bg-orange`}>
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-night text-lime"><TriangleAlert size={19} /></span>
      <span className="min-w-0 text-[17px] font-bold ur:leading-[2.15]">{t(`Danger nearby: ${label}`, `خبردار! قریب ${ur} کی رپورٹ ہے`)}
        <span className="block text-[14px] font-semibold">{t(`About ${metres} m from you`, `آپ سے تقریباً ${metres} میٹر دور`)}</span></span>
      <ArrowRight size={18} className="ms-auto shrink-0 rtl:rotate-180" />
    </Link>
  );
}

/** SRS NFR-5: a report that did not go stays here with Retry. */
function Unsent() {
  const t = useT();
  const raw = useStored("cp_unsent");
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  if (!raw) return null;
  const retry = async () => {
    setBusy(true);
    const result = await sendReport(JSON.parse(raw) as Draft);
    setBusy(false);
    if (result.ok) router.push(`/status/${result.incident.id}`);
  };
  return (
    <section className={`${CARD} bg-card ring-2 ring-orange`}>
      <p className="min-w-0 flex-1 text-[16px] font-bold ur:leading-[2.15]">{t("Your report was not sent", "آپ کی رپورٹ نہیں گئی")}</p>
      <button onClick={forgetUnsent} disabled={busy} className="h-11 rounded-full px-3 text-[15px] font-bold leading-none">{t("Delete", "مٹائیں")}</button>
      <button onClick={retry} disabled={busy} className="flex h-11 items-center gap-2 rounded-full bg-orange px-4 text-[15px] font-bold leading-none"><RotateCw size={16} className={busy ? "animate-spin" : ""} />{t("Retry", "دوبارہ بھیجیں")}</button>
    </section>
  );
}

function LastReport() {
  const t = useT();
  const id = useStored("cp_last");
  const [incident, setIncident] = useState<Incident | null>(null);
  useEffect(() => {
    if (!id) return;
    fetch(`/api/incidents/${id}`).then((r) => (r.ok ? r.json() : null)).then((b) => setIncident(b?.incident ?? null), () => {});
  }, [id]);
  if (!incident || !isOpen(incident)) return null;
  const { icon: Icon, tint, ur, label } = CATEGORY[incident.category];
  return (
    <Link href={`/status/${incident.id}`} className={`${CARD} bg-card`}>
      <span className="grid size-11 shrink-0 place-items-center rounded-full" style={{ background: tint }}><Icon size={18} /></span>
      <span className="min-w-0 text-[16px] font-bold ur:leading-[2.15]">{incident.category === "unclear" ? t("Your last report is being checked", "آپ کی رپورٹ کی جانچ جاری ہے") : t(`Your last report: ${label}, ${incident.area}`, `آپ کی رپورٹ: ${ur}، ${areaUr(incident.area)}`)}</span>
      <ArrowRight size={18} className="ms-auto shrink-0 rtl:rotate-180" />
    </Link>
  );
}

const never = () => () => {};
const kindOfPhone = () => (navigator.userAgent.includes("CityPulseApp") ? "app" : /iPhone|iPad|iPod/.test(navigator.userAgent) ? "iphone" : "other");

/** SRS FR-8: downloads the Android app. An iPhone cannot open an APK, so it gets the web app. Hidden inside the app itself. */
function Install() {
  const t = useT();
  const kind = useSyncExternalStore(never, kindOfPhone, () => "other");
  const [help, setHelp] = useState(false);
  if (kind === "app") return null;
  const look = "flex h-14 w-full items-center justify-center gap-3 rounded-full bg-night text-card";
  const label = <><Download size={18} /><span className="text-[16px] font-bold leading-none">{t("Download app", "ایپ ڈاؤن لوڈ کریں")}</span></>;
  return (
    <div className="pt-5 [@media(display-mode:standalone)]:hidden">
      {kind === "iphone"
        ? <button aria-expanded={help} onClick={() => setHelp(!help)} className={look}>{label}</button>
        : <a href="/city-pulse.apk" download onClick={() => setHelp(true)} className={look}>{label}</a>}
      {help && (
        <p role="status" className="px-2 pt-2 text-center text-[14px]">{kind === "iphone"
          ? t('In Safari, tap Share, then "Add to Home Screen".', 'سفاری میں Share دبائیں، پھر "Add to Home Screen" دبائیں۔')
          : t("Android only. Open the downloaded file. If the phone asks, allow installing from this browser.", "صرف اینڈرائیڈ کے لیے۔ ڈاؤن لوڈ ہوئی فائل کھولیں۔ فون پوچھے تو اس براؤزر سے انسٹال کی اجازت دیں۔")}</p>
      )}
    </div>
  );
}
