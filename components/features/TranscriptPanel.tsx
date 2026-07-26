"use client";

import { TagBadge } from "@/components/ui/badge";
import { cn, formatTime } from "@/lib/utils";
import type { TranscriptLine } from "@/types";
import { useEffect, useRef } from "react";

export function TranscriptPanel({
  lines,
  activeLineId,
  onSeek,
  autoScroll = true,
}: {
  lines: TranscriptLine[];
  activeLineId?: string;
  onSeek?: (timestampSec: number) => void;
  autoScroll?: boolean;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoScroll) bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [lines.length, autoScroll]);

  return (
    <div className="flex flex-col gap-3 overflow-y-auto scrollbar-thin pr-1">
      {lines.map((line) => {
        const isRep = line.speaker === "rep";
        const isCoach = line.speaker === "coach";
        return (
          <button
            key={line.id}
            onClick={() => onSeek?.(line.timestampSec)}
            className={cn(
              "text-left rounded-xl border px-4 py-3 transition-all duration-200 animate-fade-up",
              isCoach
                ? "border-success/30 bg-success-soft"
                : isRep
                  ? "border-l-2 border-cyan-400 bg-cyan-400/5 border-surface-border"
                  : "border-l-2 border-blue-500 bg-blue-500/5 border-surface-border",
              !isCoach && "hover:shadow-sm",
              activeLineId === line.id && "border-primary/50 ring-1 ring-primary/20"
            )}
          >
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "text-xs font-semibold",
                    isRep ? "text-cyan-400" : isCoach ? "text-success" : "text-blue-500"
                  )}
                >
                  {line.speakerName}
                </span>
                {line.tags?.map((tag) => <TagBadge key={tag} tag={tag} />)}
              </div>
              <span className="font-mono tabular text-[11px] text-text-muted">
                {formatTime(line.timestampSec)}
              </span>
            </div>
            <p className="text-sm text-text-primary/90 leading-relaxed">{line.text}</p>
          </button>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
