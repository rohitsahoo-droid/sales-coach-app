"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { useSessionStore } from "@/store/useSessionStore";
import { formatTime, gradeFromScore } from "@/lib/utils";
import { getSessionAudio } from "@/lib/audioStorage";
import {
  ClockCounterClockwise,
  Clock,
  ChartBar,
  ChatCircle,
  Trash,
  TrendUp,
  House,
  PlayCircle,
  StopCircle,
} from "@phosphor-icons/react";
import { Icon } from "@/components/ui/Icon";
import Link from "next/link";
import { useState, useEffect } from "react";
import { PageTransition } from "@/components/motion/PageTransition";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { FadeIn } from "@/components/motion/FadeIn";

export default function HistoryPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const sessions = useSessionStore((s) => s.getAllSessions());
  const reports = useSessionStore((s) => s.reports);
  const deleteSession = useSessionStore((s) => s.deleteSession);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [audioUrls, setAudioUrls] = useState<Record<string, string>>({});
  const [playingId, setPlayingId] = useState<string | null>(null);

  async function handlePlayAudio(sessionId: string) {
    if (playingId === sessionId) {
      const audioEl = document.getElementById("audio-" + sessionId) as HTMLAudioElement;
      if (audioEl) { audioEl.pause(); audioEl.currentTime = 0; }
      setPlayingId(null);
      return;
    }
    try {
      if (audioUrls[sessionId]) {
        setPlayingId(sessionId);
        const audioEl = document.getElementById("audio-" + sessionId) as HTMLAudioElement;
        if (audioEl) audioEl.play();
        return;
      }
      const stored = await getSessionAudio(sessionId);
      if (stored) {
        const url = URL.createObjectURL(stored.blob);
        setAudioUrls((prev) => ({ ...prev, [sessionId]: url }));
        setPlayingId(sessionId);
        setTimeout(() => {
          const audioEl = document.getElementById("audio-" + sessionId) as HTMLAudioElement;
          if (audioEl) audioEl.play();
        }, 50);
      }
    } catch (err) {
      console.warn("[History] Failed to load audio:", err);
    }
  }

  const completedSessions = sessions.filter((s) => s.status === "completed");
  const inProgressSessions = sessions.filter((s) => s.status === "in-progress");

  return (
    <PageTransition>
      <main className="min-h-screen bg-black px-6 py-8 md:px-10 md:py-10 max-w-5xl mx-auto">
        <FadeIn distance={8} delay={0.05}>
          <header className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-primary-soft border border-primary/20 flex items-center justify-center">
                <Icon icon={ClockCounterClockwise} size="sm" className="text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-text-primary">History</h1>
                <p className="text-xs text-text-muted">
                  {mounted ? `${completedSessions.length} completed sessions` : ""}
                </p>
              </div>
            </div>
            <Link href="/">
              <Button variant="secondary" size="sm">
                <Icon icon={House} size="sm" />
                Dashboard
              </Button>
            </Link>
          </header>
        </FadeIn>

        {mounted && inProgressSessions.length > 0 && (
          <FadeIn delay={0.08}>
            <section className="mb-8">
              <h2 className="text-sm font-medium text-primary mb-3 flex items-center gap-2">
                <Icon icon={TrendUp} size="sm" className="text-primary" />
                In progress
              </h2>
              <div className="space-y-2">
                {inProgressSessions.map((s) => (
                  <Link
                    key={s.id}
                    href={`/call/${s.id}`}
                    className="flex items-center justify-between rounded-xl border border-black/10 bg-zinc-50 px-4 py-3 hover:border-primary/30 hover:shadow-sm transition-all duration-200 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-xl bg-success-soft border border-success/30 flex items-center justify-center font-semibold text-success text-xs">
                        {s.persona.name.split(" ").map((n) => n[0]).join("")}
                      </div>
                      <div>
                        <p className="text-sm text-text-primary group-hover:text-primary transition-colors">{s.persona.name}</p>
                        <p className="text-xs text-text-muted">
                          {s.persona.jobTitle} &middot; {s.persona.industry}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-success font-medium">Resume</span>
                      <Badge className="bg-success-soft text-success border-success/30">
                        {s.transcript.length} turns
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </FadeIn>
        )}

        <section>
          <FadeIn delay={0.1}>
            <h2 className="text-sm font-medium mb-3 flex items-center gap-2">
              <Icon icon={ChartBar} size="sm" className="text-primary" />
              Completed sessions
            </h2>
          </FadeIn>

          {!mounted ? (
            <Card>
              <CardBody className="py-8">
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 w-full bg-surface-border/50 rounded-xl animate-shimmer" />
                  ))}
                </div>
              </CardBody>
            </Card>
          ) : completedSessions.length === 0 ? (
            <FadeIn delay={0.12}>
              <Card>
                <CardBody className="text-center py-12">
                  <Icon icon={ChatCircle} size="lg" className="mx-auto text-text-muted mb-3" />
                  <p className="text-sm text-text-secondary mb-1">No sessions yet</p>
                  <p className="text-xs text-text-muted mb-4">
                    Complete a roleplay call and it will appear here.
                  </p>
                  <Link href="/call/new">
                    <Button>Start your first call</Button>
                  </Link>
                </CardBody>
              </Card>
            </FadeIn>
          ) : (
            <Stagger stagger={0.04}>
              {completedSessions.map((s) => {
                const report = reports[s.id];
                const score = report?.overallScore ?? 0;
                const grade = report?.grade ?? gradeFromScore(score);
                const isExpanded = expandedId === s.id;
                const repLines = s.transcript.filter((l) => l.speaker === "rep");
                const prospectLines = s.transcript.filter((l) => l.speaker === "prospect");

                return (
                  <StaggerItem key={s.id}>
                    <Card className="mb-3">
                      <CardBody className="pb-3">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-xl bg-primary-soft border border-primary/20 flex items-center justify-center font-semibold text-primary text-xs">
                              {s.persona.name.split(" ").map((n) => n[0]).join("")}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-text-primary">
                                {s.persona.name}
                              </p>
                              <p className="text-xs text-text-muted">
                                {s.persona.jobTitle} &middot; {s.persona.industry}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="tabular text-sm text-text-primary font-semibold">
                                {score}
                              </p>
                              <Badge>{grade}</Badge>
                            </div>
                            <div className="flex gap-1">
                              <Link href={`/report/${s.id}`}>
                                <Button size="sm" variant="secondary">
                                  Report
                                </Button>
                              </Link>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handlePlayAudio(s.id)}
                                title={audioUrls[s.id] || playingId === s.id ? "Play/Pause recording" : "Load recording"}
                              >
                                <Icon
                                  icon={playingId === s.id ? StopCircle : PlayCircle}
                                  size="sm"
                                  className={audioUrls[s.id] || playingId === s.id ? "text-success" : "text-text-muted"}
                                />
                              </Button>
                              {audioUrls[s.id] && (
                                <audio
                                  id={"audio-" + s.id}
                                  src={audioUrls[s.id]}
                                  onEnded={() => setPlayingId(null)}
                                  className="hidden"
                                />
                              )}
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  setExpandedId(isExpanded ? null : s.id)
                                }
                              >
                                <Icon icon={ChatCircle} size="sm" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => deleteSession(s.id)}
                              >
                                <Icon icon={Trash} size="sm" className="text-danger" />
                              </Button>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-text-muted">
                          <span className="flex items-center gap-1">
                            <Icon icon={Clock} size="xs" />
                            {formatTime(s.durationSec)}
                          </span>
                          <span>
                            {new Date(s.startedAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                          <span>
                            {s.transcript.length} messages
                          </span>
                          <span className="capitalize">
                            {s.scenario.roleplayType.replace("-", " ")}
                          </span>
                        </div>

                        {isExpanded && (
                          <div className="mt-4 pt-3 border-t border-surface-border space-y-2 max-h-80 overflow-y-auto scrollbar-thin">
                            {s.transcript.map((line) => (
                              <div
                                key={line.id}
                                className={`rounded-xl border px-3 py-2 ${
                                  line.speaker === "rep"
                                    ? "border-primary/20 bg-primary-soft"
                                    : line.speaker === "coach"
                                  ? "border-success/20 bg-success-soft"
                                  : "border-surface-border bg-zinc-50"
                                }`}
                              >
                                <div className="flex items-center justify-between mb-0.5">
                                  <span className="text-xs font-semibold text-text-secondary">
                                    {line.speakerName}
                                  </span>
                                  <span className="text-[10px] text-text-muted font-mono tabular">
                                    {formatTime(line.timestampSec)}
                                  </span>
                                </div>
                                <p className="text-sm text-text-primary/90">{line.text}</p>
                                {line.tags && line.tags.length > 0 && (
                                  <div className="flex gap-1 mt-1">
                                    {line.tags.map((tag) => (
                                      <Badge key={tag}>{tag}</Badge>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                            {s.transcript.length === 0 && (
                              <p className="text-xs text-text-muted text-center py-4">
                                No messages recorded.
                              </p>
                            )}
                          </div>
                        )}
                      </CardBody>
                    </Card>
                  </StaggerItem>
                );
              })}
            </Stagger>
          )}
        </section>
      </main>
    </PageTransition>
  );
}
