"use client";

import { motion, useReducedMotion } from "motion/react";
import { useInView } from "motion/react";
import { useRef } from "react";

interface TimelineStepProps {
  step: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  isLast?: boolean;
}

export function TimelineStep({ step, title, description, icon, isLast }: TimelineStepProps) {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <div ref={ref} className="relative flex items-start gap-5 sm:gap-8">
      {/* Vertical line + step number */}
      <div className="flex flex-col items-center">
        {/* Step circle with glow */}
        <motion.div
          className="relative flex items-center justify-center w-12 h-12 rounded-full font-bold text-sm z-10"
          style={{
            background: "linear-gradient(135deg, rgba(59,130,246,0.1), rgba(59,130,246,0.06))",
            border: "1px solid rgba(59,130,246,0.2)",
            color: "#3b82f6",
            boxShadow: "0 4px 16px rgba(59,130,246,0.06)",
          }}
          initial={reduced ? {} : { scale: 0.8, opacity: 0 }}
          animate={inView ? { scale: 1, opacity: 1 } : {}}
          transition={{ duration: 0.3 }}
          whileHover={reduced ? {} : { scale: 1.08, boxShadow: "0 6px 24px rgba(59,130,246,0.12)" }}
        >
          {icon}
        </motion.div>

        {/* Connecting line with energy bead */}
        {!isLast && (
          <div className="relative w-[2px] flex-1 min-h-[60px] my-2">
            <div
              className="absolute inset-0"
                style={{
                  background: "linear-gradient(to bottom, rgba(59,130,246,0.3), rgba(59,130,246,0.05))",
                }}
            />
            {!reduced && (
              <motion.div
                className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full"
                style={{
                  background: "radial-gradient(circle, rgba(59,130,246,0.7), rgba(59,130,246,0.3))",
                  boxShadow: "0 0 12px rgba(59,130,246,0.3)",
                }}
                animate={{ top: ["0%", "100%"], opacity: [0.7, 0.1] }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: step * 0.3,
                }}
              />
            )}
          </div>
        )}
      </div>

      {/* Content card */}
      <motion.div
        className="flex-1 rounded-xl p-5 mb-6 transition-all duration-300 bg-white/5 border border-white/10 backdrop-blur-md"
        style={{
          boxShadow: "0 1px 3px rgba(0,0,0,0.03), 0 1px 2px rgba(0,0,0,0.04)",
        }}
        initial={reduced ? {} : { opacity: 0, x: -20 }}
        animate={inView ? { opacity: 1, x: 0 } : {}}
        transition={{ duration: 0.4, delay: 0.1 }}
        whileHover={reduced ? {} : {
          y: -3,
          boxShadow: "0 12px 40px rgba(59,130,246,0.06)",
          transition: { duration: 0.2 },
        }}
      >
        <div className="flex items-center gap-2 mb-1.5">
          <span
            className="text-[11px] font-semibold uppercase tracking-wider"
              style={{
                color: "#3b82f6",
              }}
          >
            Step {step}
          </span>
        </div>
        <h3 className="text-base font-semibold text-white mb-1">{title}</h3>
        <p className="text-sm text-zinc-500 leading-relaxed">{description}</p>
      </motion.div>
    </div>
  );
}
