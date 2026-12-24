"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useT } from "./Language";

const HOLD_MS = 2000; // SRS FR-1
const C = 2 * Math.PI * 108;

/** Hold for two seconds with a finger, mouse, Space or Enter. Screen readers can simply activate it. */
export function SosButton() {
  const router = useRouter();
  const t = useT();
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const byKey = useRef(false);

  const cancel = () => { clearTimeout(timer.current); setHolding(false); };
  const start = () => { cancel(); navigator.vibrate?.(200); router.push("/report"); };
  const press = () => { clearTimeout(timer.current); setHolding(true); timer.current = setTimeout(start, HOLD_MS); };
  useEffect(() => () => { clearTimeout(timer.current); setHolding(false); }, []);

  return (
    <div className="grid justify-items-center text-center">
      <div className="relative grid size-[min(68vw,264px)] place-items-center">
        {!holding && [0, 1.3].map((delay) => <span key={delay} aria-hidden className="sos-wave absolute inset-0 rounded-full bg-orange" style={{ animationDelay: `${delay}s` }} />)}
        <button aria-label={t("SOS, hold for 2 seconds", "ایس او ایس، دو سیکنڈ دبائے رکھیں")}
          onPointerDown={(e) => { byKey.current = false; if (e.button === 0) press(); }}
          onPointerUp={cancel} onPointerLeave={cancel} onPointerCancel={cancel}
          onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); byKey.current = true; if (!e.repeat) press(); } }}
          onKeyUp={cancel} onBlur={cancel}
          onClick={(e) => { if (e.detail === 0 && !byKey.current) start(); }}
          onContextMenu={(e) => e.preventDefault()}
          className={`relative grid size-full touch-none select-none place-items-center rounded-full bg-night shadow-card transition-transform duration-300 [-webkit-touch-callout:none] ${holding ? "scale-[0.96]" : ""}`}>
          <svg viewBox="0 0 240 240" className="absolute inset-0 size-full -rotate-90" fill="none" strokeWidth="11" aria-hidden>
            <circle cx="120" cy="120" r="108" stroke="#ffffff1f" />
            <circle cx="120" cy="120" r="108" stroke="#d6f163" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={holding ? 0 : C}
              style={{ transition: holding ? `stroke-dashoffset ${HOLD_MS}ms linear` : "stroke-dashoffset .25s", opacity: holding ? 1 : 0 }} />
          </svg>
          <span className="grid size-[79%] place-items-center rounded-full bg-orange font-sans text-[min(17vw,68px)] font-extrabold leading-none tracking-[-0.03em] text-night">SOS</span>
        </button>
      </div>
      <p className="pt-4 text-[22px] font-bold ur:pt-3" aria-live="polite">{holding ? t("Keep holding", "دبائے رکھیں") : t("Hold 2 seconds for help", "مدد کے لیے 2 سیکنڈ دبائیں")}</p>
    </div>
  );
}
