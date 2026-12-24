"use client";

import { motion } from "motion/react";

const BEAT = "M9 25h7l4-10 7 19 4-9h8";

/** Round mark used on the rail and in the phone header. */
export function LogoMark({ className = "size-12" }: { className?: string }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-full bg-night ${className}`}>
      <svg viewBox="0 0 48 48" className="size-full" aria-hidden>
        <motion.path
          d={BEAT} fill="none" stroke="#d6f163" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: "easeInOut" }}
        />
      </svg>
    </span>
  );
}

/** Text logo: the heartbeat line runs under the name. */
export function Wordmark({ className = "text-[28px]" }: { className?: string }) {
  return (
    <span className={`relative inline-block pb-[0.24em] font-bold leading-none tracking-[-0.035em] ${className}`}>
      City Pulse
      <svg viewBox="0 0 120 14" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[0.36em] w-full" aria-hidden>
        <motion.path
          d="M1 9H70l5-7 7 11 5-8 3 4H119" fill="none" stroke="#f2884b" strokeWidth="2.4"
          strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: "easeInOut", delay: 0.2 }}
        />
      </svg>
    </span>
  );
}
