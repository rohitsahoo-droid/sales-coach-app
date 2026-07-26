"use client";

import { motion, useReducedMotion } from "motion/react";
import { Brain, Mic, TrendingUp, Zap } from "lucide-react";

const features = [
  { icon: Mic,        label: "Real-Time Coaching",    desc: "Live feedback during every call"       },
  { icon: Brain,      label: "AI Objection Handling", desc: "Smart responses at your fingertips"    },
  { icon: TrendingUp, label: "Performance Insights",  desc: "Track growth across every session"     },
  { icon: Zap,        label: "Instant Feedback",      desc: "Score and improve after each pitch"    },
];

export function FeatureRow() {
  const reduced = useReducedMotion();

  return (
    <motion.div
      className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4"
      initial={reduced ? {} : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5, ease: "easeOut" }}
    >
      {features.map(({ icon: Icon, label, desc }, i) => (
        <motion.div
          key={label}
          className="group relative flex flex-col items-start gap-2 rounded-2xl px-4 py-4 overflow-hidden cursor-default bg-white/5 border border-white/10 backdrop-blur-md"
          whileHover={reduced ? {} : {
            y: -3,
            boxShadow: "0 8px 28px rgba(59,130,246,0.10)",
            borderColor: "rgba(59,130,246,0.25)",
          }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          initial={reduced ? {} : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div
            className="flex items-center justify-center w-8 h-8 rounded-xl"
            style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)" }}
          >
            <Icon className="w-4 h-4" style={{ color: "#3b82f6" }} />
          </div>

          <div>
            <p className="text-[13px] font-semibold text-white leading-tight">{label}</p>
            <p className="text-[11px] mt-0.5 leading-snug text-zinc-500">{desc}</p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
