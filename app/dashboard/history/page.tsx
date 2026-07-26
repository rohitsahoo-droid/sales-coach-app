"use client";

import { useSessionStore } from "@/store/useSessionStore";
import { useMemo, useState, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatTime, gradeFromScore } from "@/lib/utils";
import { getSessionAudio } from "@/lib/audioStorage";
import {
  ClockCounterClockwise,
  ChatCircle,
  PlayCircle,
  PauseCircle,
  MagnifyingGlass,
  ArrowsClockwise,
} from "@phosphor-icons/react";
import { Icon } from "@/components/ui/Icon";
import Link from "next/link";

export default function DashboardHistory() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [audioUrls, setAudioUrls] = useState<Record<string, string>>({});
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const refreshKeyRef = useRef(0);
  const [, forceUpdate] = useState(0);

  const sessions = useSessionStore((s) => s.getAllSessions());
  const reports = useSessionStore((s) => s.reports);

  const completedSessions = useMemo(() => sessions.filter((s) => s.status === "completed"), [sessions]);

  const filteredSessions = completedSessions.filter((s) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.persona.name.toLowerCase().includes(q) ||
      s.persona.jobTitle.toLowerCase().includes(q) ||
      s.persona.industry.toLowerCase().includes(q)
    );
  });

  const handlePlayAudio = useCallback(async (sessionId: string) => {
    if (playingId && playingId !== sessionId) {
      const prev = document.getElementById("audio-" + playingId) as HTMLAudioElement | null;
      if (prev) { prev.pause(); prev.currentTime = 0; }
    }
    if (playingId === sessionId) {
      const el = document.getElementById("audio-" + sessionId) as HTMLAudioElement | null;
      if (el) {
        if (el.paused) { await el.play(); }
        else { el.pause(); }
      }
      return;
    }
    try {
      if (audioUrls[sessionId]) {
        setPlayingId(sessionId);
        const el = document.getElementById("audio-" + sessionId) as HTMLAudioElement | null;
        if (el) await el.play();
        return;
      }
      const stored = await getSessionAudio(sessionId);
      if (stored) {
        const url = URL.createObjectURL(stored.blob);
        setAudioUrls((prev) => ({ ...prev, [sessionId]: url }));
        setPlayingId(sessionId);
        requestAnimationFrame(() => {
          const el = document.getElementById("audio-" + sessionId) as HTMLAudioElement | null;
          if (el) el.play().catch(() => {});
        });
      }
    } catch (err) {
      console.warn("[History] Failed to load audio:", err);
    }
  }, [playingId, audioUrls]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    refreshKeyRef.current += 1;
    forceUpdate((n) => n + 1);
    setTimeout(() => setRefreshing(false), 600);
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-semibold text-white">History</h1>
          <p className="text-xs text-zinc-500">
            {completedSessions.length} completed {completedSessions.length === 1 ? "session" : "sessions"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="h-8 w-8 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center transition-colors hover:bg-white/10 disabled:opacity-50"
          >
            <ArrowsClockwise className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} style={{ color: "#a1a1aa" }} />
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
        <div className="relative flex-1">
          <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#71717a" }} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search sessions..."
            className="w-full rounded-xl border border-white/10 bg-white/5 pl-9 pr-3 py-2.5 text-sm outline-none transition-all duration-200 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 text-white placeholder-zinc-500"
          />
        </div>
        <select
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm outline-none transition-all duration-200 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 appearance-none cursor-pointer text-zinc-400"
          style={{ minWidth: 140 }}
        >
          <option className="bg-zinc-900 text-white">Filter by Date</option>
          <option className="bg-zinc-900 text-white">Last 7 days</option>
          <option className="bg-zinc-900 text-white">Last 30 days</option>
          <option className="bg-zinc-900 text-white">Last 90 days</option>
        </select>
        <select
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm outline-none transition-all duration-200 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 appearance-none cursor-pointer text-zinc-400"
          style={{ minWidth: 140 }}
        >
          <option className="bg-zinc-900 text-white">Filter by Industry</option>
          <option className="bg-zinc-900 text-white">Technology</option>
          <option className="bg-zinc-900 text-white">Healthcare</option>
          <option className="bg-zinc-900 text-white">Finance</option>
          <option className="bg-zinc-900 text-white">Manufacturing</option>
        </select>
      </div>

      {filteredSessions.length === 0 ? (
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Icon icon={ClockCounterClockwise} size="lg" className="mb-3" style={{ color: "#71717a" }} />
            <p className="text-sm font-medium text-zinc-400">
              {searchQuery ? "No sessions match your search" : "No sessions yet"}
            </p>
            <p className="text-xs mt-1 text-zinc-500">
              {searchQuery ? "Try a different search term." : "Complete a roleplay call and it will appear here."}
            </p>
            {!searchQuery && (
              <Link href="/call/new" className="mt-5">
                <Button size="sm">Start your first call</Button>
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl divide-y divide-white/10">
          {filteredSessions.map((s, i) => {
            const report = reports[s.id];
            const score = report?.overallScore ?? 0;
            const grade = report?.grade ?? gradeFromScore(score);
            const isExpanded = expandedId === s.id;
            const isPlaying = playingId === s.id;
            const audio = audioUrls[s.id];

            return (
              <div key={s.id}>
                <div className="p-6 pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div
                        className="h-9 w-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center font-semibold text-blue-400 text-xs"
                      >
                        {s.persona.name.split(" ").map((n) => n[0]).join("")}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{s.persona.name}</p>
                        <p className="text-xs text-zinc-500">
                          {s.persona.jobTitle} &middot; {s.persona.industry}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge>{grade}</Badge>
                      <Link href={`/report/${s.id}`}>
                        <Button size="sm" variant="secondary">Report</Button>
                      </Link>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mb-2">
                    <button
                      onClick={() => handlePlayAudio(s.id)}
                      className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
                      style={{
                        background: isPlaying ? "rgba(59,130,246,0.10)" : "rgba(255,255,255,0.05)",
                        color: isPlaying ? "#3b82f6" : "#a1a1aa",
                      }}
                    >
                      <Icon icon={isPlaying ? PauseCircle : PlayCircle} size="sm" />
                      {isPlaying ? "Pause recording" : "Play recording"}
                    </button>
                    {audio && (
                      <audio
                        id={"audio-" + s.id}
                        src={audio}
                        onEnded={() => setPlayingId(null)}
                        onPause={() => setPlayingId(null)}
                        className="hidden"
                      />
                    )}
                    <span className="text-xs text-zinc-500">
                      {new Date(s.startedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                    <span className="text-xs text-zinc-500">
                      {formatTime(s.durationSec)}
                    </span>
                  </div>

                  <button
                    onClick={() => setExpandedId(isExpanded ? null : s.id)}
                    className="text-xs font-medium flex items-center gap-1 hover:opacity-70 transition-opacity text-blue-400"
                  >
                    <Icon icon={ChatCircle} size="xs" />
                    {isExpanded ? "Hide transcript" : `View transcript (${s.transcript.length} messages)`}
                  </button>

                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t space-y-2 max-h-60 overflow-y-auto" style={{ borderColor: "rgba(59,130,246,0.15)" }}>
                      {s.transcript.map((line) => (
                        <div
                          key={line.id}
                          className="rounded-xl border px-3 py-2"
                          style={{
                            borderColor: line.speaker === "rep" ? "rgba(59,130,246,0.2)" : "rgba(255,255,255,0.06)",
                            background: line.speaker === "rep" ? "rgba(59,130,246,0.05)" : "rgba(255,255,255,0.02)",
                          }}
                        >
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="text-xs font-semibold text-zinc-400">{line.speakerName}</span>
                            <span className="text-[10px] font-mono text-zinc-600">{formatTime(line.timestampSec)}</span>
                          </div>
                          <p className="text-sm text-zinc-300">{line.text}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {completedSessions.length > 5 && (
            <div className="text-center py-4">
              <Link href="/dashboard/history">
                <Button variant="secondary">
                  <Icon icon={ClockCounterClockwise} size="sm" />
                  View all {completedSessions.length} sessions
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
