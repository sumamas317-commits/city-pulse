"use client";

import { Camera, LoaderCircle, MapPin, Mic, RotateCw, Send, Square, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { MAX_SECONDS, record, shrinkPhoto, type Recording } from "@/lib/media";
import { locate, newId, sendReport, type Draft, type Place } from "@/lib/phone";
import { CallButtons, DemoNote, Frame } from "./Frame";
import { useLang, useT } from "./Language";
import { PinMap } from "./PinMap";

type Phase = "describe" | "countdown" | "sending" | "failed" | "too_many";
const COUNTDOWN = 5; // SRS FR-4
const PANEL = "rounded-[26px] bg-card p-4 shadow-card";

export function ReportFlow() {
  const router = useRouter();
  const t = useT();
  const [phase, setPhase] = useState<Phase>("describe");
  const [left, setLeft] = useState(COUNTDOWN);
  const [draft, setDraft] = useState<Draft | null>(null);

  const [text, setText] = useState("");
  const [audio, setAudio] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [place, setPlace] = useState<Place | null>(null);
  const [gps, setGps] = useState<"looking" | "found" | "missing" | "moved">("looking");

  const find = () => {
    setGps("looking");
    locate().then((at) => { setPlace(at); setGps("found"); }, () => setGps("missing"));
  };
  useEffect(() => {
    locate().then((at) => { setPlace((old) => old ?? at); setGps((g) => (g === "moved" ? g : "found")); }, () => setGps((g) => (g === "moved" ? g : "missing")));
  }, []);

  async function send(report: Draft) {
    setPhase("sending");
    const result = await sendReport(report);
    if (!result.ok) return setPhase(result.reason);
    // This screen stays in memory behind the next one, so empty it for the next report.
    setText(""); setAudio(null); setPhoto(null); setDraft(null); setPhase("describe");
    router.replace(`/status/${result.incident.id}`);
  }
  const latest = useRef(send);
  useEffect(() => { latest.current = send; });

  // Nothing leaves the phone until this reaches zero. Leaving the screen cancels it.
  useEffect(() => {
    if (phase !== "countdown" || !draft) return;
    let n = COUNTDOWN;
    const tick = setInterval(() => {
      n -= 1;
      setLeft(n);
      if (n === 0) { clearInterval(tick); latest.current(draft); }
    }, 1000);
    return () => { clearInterval(tick); setPhase((p) => (p === "countdown" ? "describe" : p)); };
  }, [phase, draft]);

  const ready = Boolean(place && (text.trim() || audio || photo));
  const begin = () => {
    if (!place) return;
    setDraft({ id: newId(), ...place, text: text.trim(), audio, photo });
    setLeft(COUNTDOWN);
    setPhase("countdown");
  };

  if (phase === "countdown" || phase === "sending") {
    return <Sending left={left} sending={phase === "sending"} onCancel={() => setPhase("describe")} />;
  }

  return (
    <Frame back>
      <main className="grid grid-cols-1 gap-4">
        {phase !== "describe" ? (
          <>
            <section role="alert" className="rounded-[26px] bg-orange p-5 text-center shadow-card">
              <h1 className="text-[22px] font-bold">{phase === "failed" ? t("Your report was not sent", "رپورٹ نہیں گئی") : t("You have sent 3 reports", "آپ 3 رپورٹیں بھیج چکے ہیں")}</h1>
              <p className="pt-1 text-[16px] ur:pt-0">{phase === "failed"
                ? t("It is saved on this phone. Check your internet and send it again.", "رپورٹ آپ کے فون میں محفوظ ہے۔ انٹرنیٹ دیکھیں اور دوبارہ بھیجیں۔")
                : t("You can send another one in 10 minutes. For help right now, call below.", "10 منٹ بعد دوبارہ بھیج سکتے ہیں۔ فوری مدد کے لیے نیچے سے کال کریں۔")}</p>
              {phase === "failed" && draft && (
                <button onClick={() => send(draft)} className="mt-4 flex h-14 w-full items-center justify-center gap-3 rounded-full bg-night text-card">
                  <RotateCw size={18} /><span className="text-[17px] font-bold leading-none">{t("Send again", "دوبارہ بھیجیں")}</span>
                </button>
              )}
              <button onClick={() => setPhase("describe")} className="mt-2 h-12 w-full rounded-full text-[15px] font-bold leading-none">{t("Back to the report", "واپس رپورٹ پر")}</button>
            </section>
            <CallButtons />
          </>
        ) : (
          <>
            <div className="px-1"><h1 className="text-[24px] font-bold">{t("What happened?", "کیا ہوا ہے؟")}</h1><p className="pt-0.5 text-[15px] text-mute ur:-mt-1 ur:pt-0">{t("Speak, type or send a photo. One is enough.", "بولیں، لکھیں یا تصویر بھیجیں۔ کوئی ایک کافی ہے۔")}</p></div>
            <Voice audio={audio} onChange={setAudio} />
            <div className={`${PANEL} grid gap-3`}>
              <label className="grid gap-2 text-[16px] font-bold ur:gap-1">{t("Or type", "یا لکھیں")}
                <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={1000} dir={text ? "auto" : undefined} placeholder={t("For example: a shop is on fire", "مثلاً: دکان میں آگ لگی ہے")}
                  className="w-full resize-none rounded-2xl border border-line bg-canvas px-4 py-3 text-[17px] font-medium outline-none ur:py-1.5 ur:leading-[2] placeholder:text-mute focus:border-ink" />
              </label>
              <Photo photo={photo} onChange={setPhoto} />
            </div>
            <section className={`${PANEL} grid gap-2`}>
              <div className="flex items-center gap-2 text-[16px] font-bold">
                <MapPin size={18} className="shrink-0" />
                <p aria-live="polite" className="ur:leading-[2.15]">{{
                  looking: t("Finding your location", "لوکیشن ڈھونڈ رہے ہیں"),
                  found: t("Location found. Tap the map to move the pin", "لوکیشن مل گئی۔ پن ہلانے کے لیے نقشہ دبائیں"),
                  missing: t("No GPS. Tap the map to drop a pin", "نقشے پر جگہ دبائیں"),
                  moved: t("Pin placed. Drag it to adjust", "پن لگ گیا۔ کھینچ کر ٹھیک کریں"),
                }[gps]}</p>
                {gps === "looking" ? <LoaderCircle size={18} className="ms-auto animate-spin" /> : (gps !== "found" && <button onClick={find} className="ms-auto h-11 shrink-0 rounded-full bg-lime px-4 text-[13px] font-bold leading-none">{t("Use GPS", "جی پی ایس")}</button>)}
              </div>
              <div className="isolate h-44 overflow-hidden rounded-2xl"><PinMap place={place} onChange={(at) => { setPlace(at); setGps("moved"); }} /></div>
            </section>
            <div className="sticky bottom-3 z-20">
              <button onClick={begin} disabled={!ready} className="flex h-16 w-full items-center justify-center gap-3 rounded-full bg-orange text-night shadow-card transition-colors disabled:bg-[#dcdcd3] disabled:text-mute">
                <Send size={20} className="rtl:-scale-x-100" /><span className="text-[20px] font-bold leading-none">{ready ? t("Send report", "رپورٹ بھیجیں") : place ? t("Say what happened first", "پہلے مسئلہ بتائیں") : t("Set the location first", "پہلے جگہ بتائیں")}</span>
              </button>
            </div>
            <CallButtons />
          </>
        )}
      </main>
      <DemoNote />
    </Frame>
  );
}

/** SRS FR-2: one tap starts, one tap stops, 30 seconds at most. */
function Voice({ audio, onChange }: { audio: string | null; onChange: (audio: string | null) => void }) {
  const t = useT();
  const [state, setState] = useState<"idle" | "starting" | "recording" | "saving">("idle");
  const [error, setError] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const recording = useRef<Recording | null>(null);
  const meter = useRef<HTMLSpanElement>(null);

  useEffect(() => () => { recording.current?.cancel(); recording.current = null; setState("idle"); }, []);

  async function stop() {
    const current = recording.current;
    recording.current = null;
    if (!current) return;
    setState("saving");
    const wav = await current.stop();
    setError(!wav);
    onChange(wav);
    setState("idle");
  }
  const latest = useRef(stop);
  useEffect(() => { latest.current = stop; });
  useEffect(() => {
    if (state !== "recording") return;
    const from = Date.now();
    const tick = setInterval(() => {
      const s = Math.floor((Date.now() - from) / 1000);
      setSeconds(s);
      if (s >= MAX_SECONDS) latest.current();
    }, 250);
    return () => clearInterval(tick);
  }, [state]);

  async function start() {
    setState("starting"); setError(false); setSeconds(0); onChange(null);
    try {
      recording.current = await record((level) => meter.current?.style.setProperty("transform", `scale(${1 + level * 0.55})`));
      setState("recording");
    } catch {
      setError(true); setState("idle");
    }
  }

  if (audio) {
    return (
      <section className={`${PANEL} flex items-center gap-2`}>
        <audio controls src={`data:audio/wav;base64,${audio}`} className="h-12 min-w-0 flex-1" aria-label={t("Your voice note", "آپ کی آواز")} />
        <button onClick={() => onChange(null)} aria-label={t("Delete voice note", "آواز مٹائیں")} className="grid size-12 shrink-0 place-items-center rounded-full bg-canvas"><Trash2 size={18} /></button>
      </section>
    );
  }
  const live = state === "recording";
  return (
    <section className={`flex items-center gap-4 rounded-[26px] p-4 shadow-card transition-colors ${live ? "bg-night text-card" : "bg-lime"}`}>
      <button onClick={live ? stop : start} disabled={state === "starting" || state === "saving"} aria-label={live ? t("Stop recording", "ریکارڈنگ روکیں") : t("Record your voice", "بول کر بتائیں")}
        className={`relative grid size-20 shrink-0 place-items-center rounded-full ${live ? "bg-orange text-night" : "bg-night text-lime"}`}>
        <span ref={meter} aria-hidden className={`absolute inset-0 rounded-full bg-orange/40 transition-transform duration-100 ${live ? "" : "hidden"}`} />
        <span className="relative">{state === "starting" || state === "saving" ? <LoaderCircle size={28} className="animate-spin" /> : live ? <Square size={26} fill="currentColor" /> : <Mic size={30} />}</span>
      </button>
      <div className="min-w-0 flex-1 text-[20px] font-bold ur:leading-[2.15]" aria-live="polite">
        {error ? t("The microphone did not start", "مائیک نہیں چلا") : live ? t("Listening. Tap to stop", "سن رہے ہیں، رکنے کے لیے دبائیں") : t("Tap and speak", "بول کر بتائیں")}
        <span className={`block text-[14px] font-semibold ${live ? "text-[#c9c9c0]" : ""}`}>
          {live ? <span dir="ltr" className="font-sans tabular-nums" aria-hidden>0:{String(seconds).padStart(2, "0")} / 0:{MAX_SECONDS}</span>
            : error ? t("Allow the microphone, or type below", "مائیک کی اجازت دیں، یا نیچے لکھیں")
            : t(`Up to ${MAX_SECONDS} seconds, in any language`, `زیادہ سے زیادہ ${MAX_SECONDS} سیکنڈ، کسی بھی زبان میں`)}
        </span>
      </div>
    </section>
  );
}

function Photo({ photo, onChange }: { photo: string | null; onChange: (photo: string | null) => void }) {
  const t = useT();
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  async function pick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setState("busy");
    try { onChange(await shrinkPhoto(file)); setState("idle"); } catch { setState("error"); }
  }
  if (photo) {
    return (
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element -- a data URL from this phone */}
        <img src={`data:image/jpeg;base64,${photo}`} alt={t("Your photo", "آپ کی تصویر")} className="max-h-56 w-full rounded-2xl object-cover" />
        <button onClick={() => onChange(null)} aria-label={t("Remove photo", "تصویر ہٹائیں")} className="absolute end-2 top-2 grid size-11 place-items-center rounded-full bg-night text-card"><X size={18} /></button>
      </div>
    );
  }
  return (
    <label className="flex h-14 cursor-pointer items-center justify-center gap-3 rounded-full border-[1.5px] border-dashed border-[#13141240] focus-within:outline-2 focus-within:outline-ink">
      {state === "busy" ? <LoaderCircle size={20} className="animate-spin" /> : <Camera size={20} />}
      <span className="text-[16px] font-bold leading-none">{state === "error" ? t("That photo did not open. Try another", "یہ تصویر نہیں کھلی، دوسری لیں") : t("Take a photo", "تصویر لیں")}</span>
      <input type="file" accept="image/*" capture="environment" onChange={pick} className="sr-only" />
    </label>
  );
}

/** SRS FR-4: five seconds to change your mind. */
function Sending({ left, sending, onCancel }: { left: number; sending: boolean; onCancel: () => void }) {
  const c = 2 * Math.PI * 92;
  const lang = useLang();
  const t = useT();
  return (
    <div lang={lang} dir={lang === "ur" ? "rtl" : "ltr"} className="on-dark fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 bg-night px-5 pb-8 text-center font-sans text-card ur:font-urdu">
      <span className="absolute left-4 top-4 rounded-full bg-lime px-2.5 py-1 font-sans text-xs font-bold text-night">Demo</span>
      <div className="relative grid size-56 place-items-center">
        <svg viewBox="0 0 200 200" className={`absolute inset-0 size-full -rotate-90 ${sending ? "motion-safe:animate-spin" : ""}`} fill="none" strokeWidth="9" aria-hidden>
          <circle cx="100" cy="100" r="92" stroke="#ffffff1f" />
          <circle cx="100" cy="100" r="92" stroke="#d6f163" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={sending ? c * 0.72 : c * (1 - left / COUNTDOWN)} className="transition-[stroke-dashoffset] duration-1000 ease-linear" />
        </svg>
        {sending ? <Send size={52} className="text-lime" /> : <span className="font-sans text-[92px] font-extrabold leading-none tabular-nums">{left}</span>}
      </div>
      <div role="status">
        <h1 className="text-[26px] font-bold ur:leading-[2]">{sending ? t("Sending your report", "رپورٹ بھیجی جا رہی ہے") : t("Your report is about to go", "رپورٹ جانے والی ہے")}</h1>
        <p className="text-[15px] font-semibold text-[#c9c9c0] ur:leading-[2]">{sending ? t("The AI is reading it", "اے آئی اسے پڑھ رہا ہے") : t("Cancel if this was a mistake", "غلطی سے دبایا ہے تو منسوخ کریں")}</p>
      </div>
      {!sending && (
        <button onClick={onCancel} className="flex h-20 w-full max-w-sm items-center justify-center gap-3 rounded-full bg-orange text-night">
          <X size={24} /><span className="text-[24px] font-bold leading-none">{t("Cancel", "منسوخ کریں")}</span>
        </button>
      )}
    </div>
  );
}
