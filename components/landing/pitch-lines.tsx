"use client"

import { motion } from "framer-motion"

const draw = (delay: number) => ({
  initial: { pathLength: 0, opacity: 0 },
  animate: { pathLength: 1, opacity: 1 },
  transition: { pathLength: { duration: 2, delay, ease: "easeInOut" as const }, opacity: { duration: 0.3, delay } },
})

/** Animated football pitch markings that draw themselves in. */
export function PitchLines({ className, ball = true }: { className?: string; ball?: boolean }) {
  return (
    <svg viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid slice" className={className ?? "h-full w-full"} aria-hidden="true">
      <g fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="2">
        <motion.rect x="40" y="40" width="920" height="560" rx="6" {...draw(0)} />
        <motion.path d="M500 40 V600" {...draw(0.4)} />
        <motion.circle cx="500" cy="320" r="90" {...draw(0.6)} />
        <motion.path d="M40 170 H190 V470 H40" {...draw(0.8)} />
        <motion.path d="M960 170 H810 V470 H960" {...draw(0.8)} />
        <motion.path d="M40 250 H100 V390 H40" {...draw(1)} />
        <motion.path d="M960 250 H900 V390 H960" {...draw(1)} />
        <motion.path d="M190 262 A70 70 0 0 1 190 378" {...draw(1.2)} />
        <motion.path d="M810 262 A70 70 0 0 0 810 378" {...draw(1.2)} />
      </g>
      <circle cx="500" cy="320" r="4" fill="rgba(255,255,255,0.3)" />
      {ball && (
        <>
          {/* passing move */}
          <motion.path
            id="dibre-pass"
            d="M150 320 C 300 140, 420 520, 560 300 S 760 180, 870 320"
            fill="none"
            stroke="#C6F432"
            strokeWidth="2"
            strokeDasharray="6 10"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.35 }}
            transition={{ duration: 2.4, delay: 1.4, ease: "easeInOut" }}
          />
          <motion.circle
            r="9"
            fill="#C6F432"
            initial={{ offsetDistance: "0%", opacity: 0 }}
            animate={{ offsetDistance: "100%", opacity: [0, 1, 1, 0] }}
            transition={{ duration: 3.2, delay: 1.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 1.2 }}
            style={{ offsetPath: 'path("M150 320 C 300 140, 420 520, 560 300 S 760 180, 870 320")', offsetRotate: "0deg" } as React.CSSProperties}
          />
        </>
      )}
    </svg>
  )
}
