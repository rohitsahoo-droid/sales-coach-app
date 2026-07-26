"use client";

import { cn, formatTime } from "@/lib/utils";
import type { TimelineEvent } from "@/types";

const SENTIMENT_COLOR = {
  positive: "bg-success border-success",
  neutral: "bg-primary border-primary",
  negative: "bg-danger border-danger",
} as const;

export function SessionTimeline({
  events,
  durationSec,
  onJump,
}: {
  events: TimelineEvent[];
  durationSec: number;
  onJump?: (timestampSec: number) => void;
}) {
  return (
    <div className="relative pt-2 pb-6">
      <div className="absolute left-0 right-0 top-1/2 h-px bg-surface-border" />
      <div className="relative flex items-center justify-between">
        {events.map((event) => {
          const pct = durationSec > 0 ? (event.timestampSec / durationSec) * 100 : 0;
          return (
            <button
              key={event.id}
              onClick={() => onJump?.(event.timestampSec)}
              className="group absolute -translate-x-1/2 flex flex-col items-center"
              style={{ left: `${Math.min(98, Math.max(2, pct))}%` }}
            >
              <span
                className={cn(
                  "h-2.5 w-2.5 rounded-full border-2 bg-black transition-transform group-hover:scale-125",
                  SENTIMENT_COLOR[event.sentiment]
                )}
              />
              <span className="absolute top-4 whitespace-nowrap text-[11px] text-text-muted opacity-0 group-hover:opacity-100 transition-opacity">
                {formatTime(event.timestampSec)} · {event.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
