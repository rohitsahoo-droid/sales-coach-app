"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

const BAR_COUNT = 28;

export function Waveform({
  active,
  tone = "primary",
  className,
}: {
  active: boolean;
  tone?: "primary" | "success" | "blue" | "cyan";
  className?: string;
}) {
  const [heights, setHeights] = useState<number[]>(() => Array(BAR_COUNT).fill(6));

  useEffect(() => {
    if (!active) {
      setHeights(Array(BAR_COUNT).fill(6));
      return;
    }
    const interval = setInterval(() => {
      setHeights((prev) =>
        prev.map((_, i) => {
          const distanceFromCenter = Math.abs(i - BAR_COUNT / 2) / (BAR_COUNT / 2);
          const cap = 42 * (1 - distanceFromCenter * 0.6);
          return 6 + Math.random() * cap;
        })
      );
    }, 110);
    return () => clearInterval(interval);
  }, [active]);

  const barColor = tone === "success" ? "bg-success" : tone === "blue" ? "bg-blue-400" : tone === "cyan" ? "bg-cyan-400" : "bg-primary";

  return (
    <div className={cn("flex items-center justify-center gap-[3px] h-14", className)}>
      {heights.map((h, i) => (
        <div
          key={i}
          className={cn(
            "w-[3px] rounded-pill transition-[height,opacity] duration-100 ease-out",
            barColor,
            active ? "opacity-90" : "opacity-30"
          )}
          style={{ height: `${h}px` }}
        />
      ))}
    </div>
  );
}
