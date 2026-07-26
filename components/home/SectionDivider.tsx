"use client";

import { motion, useReducedMotion } from "motion/react";

export function SectionDivider() {
  const reduced = useReducedMotion();

  return (
    <div className="relative h-28 md:h-36 overflow-hidden">
      {/* Blue gradient fade background */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(to bottom, rgba(59,130,246,0.02) 0%, rgba(6,182,212,0.02) 50%, rgba(59,130,246,0.01) 100%)",
        }}
      />

      {/* Wave SVG separator */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.svg
          width="100%"
          height="40"
          viewBox="0 0 1200 40"
          preserveAspectRatio="none"
          className="opacity-30"
          animate={reduced ? {} : { opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <defs>
            <linearGradient id="waveGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="transparent" />
              <stop offset="30%" stopColor="#60A5FA" stopOpacity="0.3" />
              <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.35" />
              <stop offset="70%" stopColor="#93C5FD" stopOpacity="0.25" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
          <path
            d="M0,20 Q150,0 300,20 Q450,40 600,20 Q750,0 900,20 Q1050,40 1200,20"
            stroke="url(#waveGrad)"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M0,25 Q150,10 300,25 Q450,40 600,25 Q750,10 900,25 Q1050,40 1200,25"
            stroke="url(#waveGrad)"
            strokeWidth="1.5"
            fill="none"
            opacity={0.5}
          />
        </motion.svg>
      </div>

      {/* Center blue glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[60px] rounded-full"
        style={{
          background: "radial-gradient(ellipse at center, rgba(59,130,246,0.05) 0%, transparent 70%)",
        }}
      />

      {/* Animated travel dot */}
      {!reduced && (
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-blue-400/40"
          animate={{
            left: ["0%", "100%"],
            opacity: [0, 0.7, 0],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}
    </div>
  );
}
