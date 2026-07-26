"use client";

import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

interface ScoreRingProps {
  score: number;
  size?: number;
  label?: string;
  sublabel?: string;
  color?: "primary" | "success" | "warning" | "danger" | "accent";
  className?: string;
}

const TONE_HEX: Record<NonNullable<ScoreRingProps["color"]>, string> = {
  primary: "#3B82F6",
  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",
  accent: "#38BDF8",
};

const TONE_BG: Record<NonNullable<ScoreRingProps["color"]>, string> = {
  primary: "rgba(59,130,246,0.1)",
  success: "rgba(34,197,94,0.1)",
  warning: "rgba(245,158,11,0.1)",
  danger: "rgba(239,68,68,0.1)",
  accent: "rgba(56,189,248,0.1)",
};

export function ScoreRing({
  score,
  size = 120,
  label,
  sublabel,
  color = "primary",
  className,
}: ScoreRingProps) {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const stroke = size * 0.07;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (score / 100) * circumference;
  const hex = TONE_HEX[color];
  const bgHex = TONE_BG[color];

  useEffect(() => {
    setMounted(true);
  }, []);

  const offset = mounted ? targetOffset : circumference;

  const ringColor = score >= 80 ? "#22C55E" : score >= 60 ? "#3B82F6" : score >= 40 ? "#F59E0B" : "#EF4444";

  return (
    <div
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={
            reduced
              ? { duration: 0 }
              : { type: "spring", stiffness: 60, damping: 18, delay: 0.1 }
          }
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span
          className="font-semibold tabular"
          style={{ fontSize: size * 0.28, color: ringColor }}
        >
          {Math.round(score)}
        </span>
        {label && <span className="text-[11px] text-text-secondary mt-0.5 font-medium">{label}</span>}
        {sublabel && <span className="text-[10px] text-text-muted">{sublabel}</span>}
      </div>
    </div>
  );
}
