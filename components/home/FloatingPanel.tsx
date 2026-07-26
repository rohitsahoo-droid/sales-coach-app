"use client";

import { motion, useReducedMotion } from "motion/react";

interface FloatingPanelProps {
  icon: string;
  label: string;
  sublabel: string;
  delay?: number;
  variant?: "success" | "info" | "warning" | "purple";
}

const variantConfig = {
  success: { dot: "#22C55E", glow: "rgba(34,197,94,0.12)", ring: "rgba(34,197,94,0.15)" },
  info:    { dot: "#3B82F6", glow: "rgba(59,130,246,0.12)", ring: "rgba(59,130,246,0.15)" },
  warning: { dot: "#F59E0B", glow: "rgba(245,158,11,0.12)", ring: "rgba(245,158,11,0.15)" },
  purple:  { dot: "#8B5CF6", glow: "rgba(139,92,246,0.12)", ring: "rgba(139,92,246,0.15)" },
};

export function FloatingPanel({ icon, label, sublabel, delay = 0, variant = "info" }: FloatingPanelProps) {
  const reduced = useReducedMotion();
  const cfg = variantConfig[variant];

  return (
    <motion.div
      className="relative px-3.5 py-2.5 rounded-xl shadow-lg min-w-[160px]"
      style={{ boxShadow: `0 8px 24px ${cfg.glow}` }}
      animate={reduced ? {} : { y: [0, -5, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay }}
    >
      <div className="flex items-center gap-2.5">
        <div
          className="flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-bold flex-shrink-0"
          style={{ background: cfg.glow, border: `1px solid ${cfg.ring}`, color: cfg.dot }}
        >
          {icon}
        </div>
        <div>
          <p className="text-xs font-semibold text-[#0F172A]">{label}</p>
          <p className="text-[10px] font-medium" style={{ color: cfg.dot }}>{sublabel}</p>
        </div>
      </div>
    </motion.div>
  );
}
