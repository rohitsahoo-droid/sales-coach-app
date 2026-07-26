"use client";

import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "motion/react";

export function ProgressBar({
  value,
  label,
  evidence,
  color = "primary",
  animated = true,
}: {
  value: number;
  label: string;
  evidence?: string;
  color?: "primary" | "success" | "warning" | "danger" | "accent";
  animated?: boolean;
}) {
  const reduced = useReducedMotion();
  const barColor =
    color === "success" ? "bg-success" :
    color === "warning" ? "bg-warning" :
    color === "danger" ? "bg-danger" :
    color === "accent" ? "bg-accent" :
    "bg-primary";
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div className="group">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-text-primary">{label}</span>
        <span className="font-semibold tabular text-sm text-text-secondary">{value}</span>
      </div>
      <div className="h-2 w-full rounded-full bg-surface-border/50 overflow-hidden">
        <motion.div
          className={cn("h-full rounded-full", barColor)}
          initial={animated ? { width: 0 } : { width: `${clamped}%` }}
          animate={{ width: `${clamped}%` }}
          transition={
            reduced
              ? { duration: 0 }
              : { type: "spring", stiffness: 80, damping: 20, delay: 0.05 }
          }
        />
      </div>
      {evidence && (
        <p className="mt-1.5 text-xs text-text-muted leading-relaxed">{evidence}</p>
      )}
    </div>
  );
}
