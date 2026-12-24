"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

/** Panel that swings up into place the first time it is seen. */
export function Card({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.section
      className={`rounded-[26px] bg-card shadow-card ${className}`}
      initial={{ opacity: 0, y: 36, rotateX: -10, transformPerspective: 900 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.section>
  );
}

/** Card resting at an angle over a dashed outline. It straightens on hover. */
export function TiltCard({ children, className = "", angle, delay = 0 }: { children: ReactNode; className?: string; angle: number; delay?: number }) {
  return (
    <div className="relative h-full rounded-[28px] outline-[1.5px] outline-dashed outline-offset-[5px] outline-[#13141229]">
      <motion.div
        className={`relative h-full overflow-hidden rounded-[26px] shadow-card ${className}`}
        initial={{ opacity: 0, y: 40, rotate: angle * 3 }}
        animate={{ opacity: 1, y: 0, rotate: angle }}
        whileHover={{ rotate: 0, y: -4 }}
        transition={{ type: "spring", stiffness: 170, damping: 18, delay }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/** Signal rings in the corner of a card, like a pulse spreading from one point. */
export function Rings({ fill, line }: { fill: string; line: string }) {
  return (
    <svg viewBox="0 0 160 130" className="absolute right-0 top-0 h-auto w-1/2 max-w-[150px]" aria-hidden>
      <path d="M18 0H160V122C132 134 104 124 84 100 62 74 26 52 18 0Z" fill={fill} />
      <g fill="none" stroke={line} strokeWidth="2.2">
        {[12, 25, 39, 54].map((r, i) => (
          <motion.circle key={r} cx="114" cy="42" r={r}
            initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 - i * 0.16 }}
            transition={{ delay: 0.35 + i * 0.12, duration: 0.7, ease: "easeOut" }} />
        ))}
      </g>
    </svg>
  );
}
