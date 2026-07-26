"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { formatTime } from "@/lib/utils";
import { useSessionStore } from "@/store/useSessionStore";
import { computeCallAnalytics } from "@/lib/analytics/callAnalytics";
import type { ConversationImprovementReport } from "@/types";
import {
  MedalMilitary,
  DownloadSimple,
  FileText,
  ArrowClockwise,
  Sparkle,
  X,
  Clock,
  ChatText,
  Question,
  Tag,
  Smiley,
  ChartBar,
} from "@phosphor-icons/react";
import { Icon } from "@/components/ui/Icon";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, useRef, useEffect, useMemo } from "react";
import { PageTransition } from "@/components/motion/PageTransition";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { FadeIn } from "@/components/motion/FadeIn";

export default function ReportPage() {
  const params = useParams<{ sessionId: string }>();
  const session = useSessionStore((s) => s.getSession(params.sessionId));
  const report = useSessionStore((s) => s.getReport(params.sessionId));
  const [showCertificate, setShowCertificate] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const certRef = useRef<HTMLDivElement>(null);

  const [improvement, setImprovement] = useState<ConversationImprovementReport | null>(null);
  const [improvementLoading, setImprovementLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsAnalyzing(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (showCertificate) {
      setTimeout(() => certRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }
  }, [showCertificate]);

  useEffect(() => {
    if (!session || improvement || improvementLoading) return;
    setImprovementLoading(true);
    const repTurns = session.transcript.filter((l) => l.speaker === "rep");
    if (repTurns.length === 0) {
      setImprovementLoading(false);
      return;
    }
    fetch("/api/improvement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        transcript: session.transcript.map((l) => ({
          speaker: l.speaker,
          speakerName: l.speakerName,
          text: l.text,
        })),
        personaName: session.persona.name,
        scenarioType: session.scenario.roleplayType,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        setImprovement(data);
        setImprovementLoading(false);
      })
      .catch(() => setImprovementLoading(false));
  }, [session, improvement, improvementLoading]);

  const turnCoachingData = useMemo(() => {
    if (improvement?.turnCoaching && improvement.turnCoaching.length > 0) {
      return improvement.turnCoaching;
    }
    return report?.turnCoaching ?? [];
  }, [improvement, report]);

  const recommendations = useMemo(() => {
    if (!report) return [];
    const steps: string[] = [];
    if (report.overallScore < 65) {
      steps.push("Focus on discovery: ask more open-ended questions before presenting solutions.");
      steps.push("Practice objection handling: acknowledge concerns before responding.");
    } else if (report.overallScore < 80) {
      steps.push("Keep building on your strengths — try a harder scenario difficulty to push further.");
      steps.push("Work on closing: end every practice call with a specific, time-bound next step.");
    } else {
      steps.push("Great session! Challenge yourself with a multi-stakeholder or negotiation scenario.");
      steps.push("Refine your value communication — practise quantifying business impact with specific metrics.");
    }
    if (report.delivery?.fillerWordCount > 3) {
      steps.push(`Reduce filler words (${report.delivery.fillerWordCount} detected) — try pausing silently instead of saying "um" or "like".`);
    }
    return steps.slice(0, 3);
  }, [report]);

  const analytics = useMemo(() => {
    if (!session || !report) return null;
    return computeCallAnalytics(session, report);
  }, [session, report]);

  const allSessions = useSessionStore((s) => s.getAllSessions());
  const historicalAvg = useMemo(() => {
    if (!session) return null;
    const past = allSessions.filter((s) => s.id !== session.id && s.status === "completed" && s.scenario.roleplayType === session.scenario.roleplayType);
    if (past.length === 0) return null;
    const ratios = past.map((s) => {
      const r = useSessionStore.getState().getReport(s.id);
      return r?.delivery?.repTalkPercent ?? null;
    }).filter((v): v is number => v !== null);
    if (ratios.length === 0) return null;
    return Math.round(ratios.reduce((a, b) => a + b, 0) / ratios.length);
  }, [allSessions, session?.id, session?.scenario?.roleplayType]);

  if (isAnalyzing) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-black">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin mb-4" />
        <p className="text-xl text-white font-medium">Analyzing your conversation...</p>
      </main>
    );
  }

  if (!session || !report) {
    return (
      <PageTransition>
        <main className="min-h-screen flex items-center justify-center bg-black">
          <Card>
            <CardBody className="text-center py-10">
              <p className="text-sm text-zinc-400 mb-3">
                No report found for this session yet.
              </p>
              <Link href="/call/new">
                <Button>Start a roleplay</Button>
              </Link>
            </CardBody>
          </Card>
        </main>
      </PageTransition>
    );
  }

  const persona = session.persona;

  const reportDate = new Date(
    report.sessionId?.startsWith("session_")
      ? Number.parseInt(report.sessionId.slice(8), 36)
      : Date.now()
  ).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const certId = `CERT-${report.sessionId.slice(8, 16).toUpperCase()}-${String(report.overallScore).padStart(2, "0")}`;

  function handleExportPdf() {
    setExporting(true);
    setTimeout(() => {
      window.print();
      setExporting(false);
    }, 200);
  }

  function handleCertificate() {
    setShowCertificate(true);
  }

  function handleCertPrint() {
    setTimeout(() => window.print(), 200);
  }

  const repTurns = session.transcript.filter((l) => l.speaker === "rep");

  const repWpm = Math.round(report.delivery.speakingPace || 140);

  const idealTalkRatio = session.scenario.roleplayType === "discovery" ? 30
    : session.scenario.roleplayType === "negotiation" ? 50
    : session.scenario.roleplayType === "demo" ? 60
    : 40;

  const talkTrend = historicalAvg !== null
    ? analytics!.repTalkPercent < historicalAvg - 3 ? "down"
      : analytics!.repTalkPercent > historicalAvg + 3 ? "up"
      : "same"
    : null;

  return (
    <>
      {showCertificate && (
        <div
          ref={certRef}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 overflow-y-auto bg-black/95 print:relative print:inset-auto print:z-auto"
          id="certificate-content"
        >
          <div className="sticky top-0 z-10 bg-black border-b border-white/10 px-6 py-3 flex items-center justify-between print:hidden absolute top-0 left-0 right-0">
            <p className="text-sm font-medium flex items-center gap-2 text-white">
              <Icon icon={MedalMilitary} size="sm" style={{ color: "#3b82f6" }} weight="fill" />
              Certificate of Completion
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={handleCertPrint}>
                <Icon icon={DownloadSimple} size="sm" /> Save as PDF
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setShowCertificate(false)}>
                <Icon icon={X} size="sm" /> Close
              </Button>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center p-4 md:p-6 mt-12 print:mt-0 print:p-0">
            <div className="max-w-3xl w-full border-2 border-blue-500/20 rounded-2xl bg-gradient-to-br from-[#111] via-[#0a0a0a] to-black p-6 md:p-8 text-center shadow-modal print:shadow-none max-h-full overflow-y-auto my-auto">
              <div className="h-12 w-12 mx-auto mb-3 rounded-full bg-blue-500/10 border-2 border-blue-500/30 flex items-center justify-center print:h-20 print:w-20">
                <Icon icon={MedalMilitary} size="md" style={{ color: "#3b82f6" }} weight="fill" />
              </div>
              <h1 className="text-2xl md:text-3xl font-semibold text-white mb-1">Certificate of Completion</h1>
              <p className="text-xs text-zinc-500 mb-1 uppercase tracking-widest">Sales Roleplay Training</p>
              <div className="w-20 h-px mx-auto mb-4" style={{ background: "rgba(59,130,246,0.5)" }} />
              <p className="text-zinc-500 text-sm mb-1">This certifies that</p>
              <p className="text-xl md:text-2xl font-semibold text-white mb-1 border-b pb-1 inline-block px-6" style={{ borderColor: "rgba(59,130,246,0.3)" }}>Sales Rep</p>
              <p className="text-zinc-500 text-sm mt-3 mb-4">
                has successfully completed a
                <span className="font-medium capitalize" style={{ color: "#3b82f6" }}>{" "}{session.scenario.roleplayType.replace("-", " ")}{" "}</span>
                simulation with
              </p>
              <p className="text-lg font-semibold text-white mb-0.5">{persona.name}</p>
              <p className="text-xs text-zinc-500 mb-4">{persona.jobTitle} &middot; {persona.industry}</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-lg mx-auto mb-4 mt-4">
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-2.5">
                  <p className="text-xs text-zinc-500 mb-0.5">Score</p>
                  <p className="text-lg font-semibold text-blue-400">{report.overallScore}%</p>
                </div>
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-2.5">
                  <p className="text-xs text-zinc-500 mb-0.5">Grade</p>
                  <p className="text-lg font-semibold text-blue-400">{report.grade}</p>
                </div>
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-2.5">
                  <p className="text-xs text-zinc-500 mb-0.5">Difficulty</p>
                  <p className="text-xs font-medium text-white capitalize">{session.scenario.difficulty}</p>
                </div>
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-2.5">
                  <p className="text-xs text-zinc-500 mb-0.5">Date</p>
                  <p className="text-xs font-medium text-white">{reportDate}</p>
                </div>
              </div>
              <div className="flex items-center justify-center gap-4 mb-3">
                <div className="h-px flex-1 max-w-24 bg-zinc-800" />
                <p className="text-xs text-zinc-500 uppercase tracking-wider">Certificate ID: {certId}</p>
                <div className="h-px flex-1 max-w-24 bg-zinc-800" />
              </div>
            </div>
          </div>
        </div>
      )}

      <PageTransition>
        <main className="min-h-screen bg-black px-6 py-8 md:px-10 md:py-10 max-w-6xl mx-auto print:px-4 print:py-4">
          <FadeIn distance={8} delay={0.05}>
            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 z-10 print:hidden">
              {/* Antigravity background glow */}
              <div className="absolute -top-10 -left-10 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

              <div className="relative">
                <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-widest mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-pulse"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                  Coaching Report
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-white font-manrope tracking-tight">
                  Call with <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-200 to-blue-500">{persona.name}</span>
                  <span className="text-zinc-500 font-medium ml-2 text-2xl md:text-3xl">&middot; {session.scenario.roleplayType.replace("-", " ")}</span>
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3 relative z-10">
                {/* Secondary Buttons */}
                <Link href="/dashboard" className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/10 hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(0,0,0,0.4)] transition-all duration-300">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                  Dashboard
                </Link>

                <button onClick={handleExportPdf} disabled={exporting} className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/10 hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(0,0,0,0.4)] transition-all duration-300 disabled:opacity-50">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                  {exporting ? "Preparing..." : "Export PDF"}
                </button>

                <button onClick={handleCertificate} className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/10 hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(0,0,0,0.4)] transition-all duration-300">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 21h8"/><path d="M12 17v4"/><path d="M17 4h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M7 4H5.5a2.5 2.5 0 0 0 0 5H7"/><circle cx="12" cy="11" r="6"/></svg>
                  Certificate
                </button>

                {/* Primary CTA with strong glow and antigravity */}
                <Link href="/call/new" className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-500 border border-blue-400/50 rounded-xl text-sm font-semibold text-white hover:-translate-y-1 shadow-[0_0_15px_rgba(37,99,235,0.3)] hover:shadow-[0_10px_25px_rgba(37,99,235,0.5)] transition-all duration-300 active:scale-95 ml-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 21v-5h5"/></svg>
                  Practice again
                </Link>
              </div>
            </div>
          </FadeIn>

          <div className="print:block hidden text-center mb-8 print-report-header">
            <h1 className="text-2xl font-bold text-white">Coaching Report</h1>
            <p className="text-sm text-zinc-500">{persona.name} &middot; {session.scenario.roleplayType.replace("-", " ")} &middot; {reportDate}</p>
            <div className="w-32 h-px mx-auto mt-3" style={{ background: "rgba(59,130,246,0.5)" }} />
          </div>

          <Stagger stagger={0.08}>
            {/* Score + Summary */}
            <StaggerItem>
              <section className="mb-6">
                <Card>
                  <CardBody>
                    <p className="text-sm font-medium mb-2 text-white">Executive summary</p>
                    {improvementLoading ? (
                      <div className="animate-pulse space-y-2 mb-4">
                        <div className="h-3 w-full bg-zinc-800 rounded" />
                        <div className="h-3 w-5/6 bg-zinc-800 rounded" />
                        <div className="h-3 w-4/6 bg-zinc-800 rounded" />
                      </div>
                    ) : (
                      <p className="text-sm text-zinc-400 leading-relaxed mb-4">
                        {improvement?.overallAdvice || report.executiveSummary}
                      </p>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-medium text-blue-400 mb-1.5">Strengths</p>
                        <ul className="space-y-1">
                          {report.summary.strengths.map((s, i) => (
                            <li key={i} className="text-xs text-zinc-400 flex gap-1.5"><span className="text-blue-400">+</span>{s}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-red-400 mb-1.5">Areas to improve</p>
                        <ul className="space-y-1">
                          {report.summary.weaknesses.map((w, i) => (
                            <li key={i} className="text-xs text-zinc-400 flex gap-1.5"><span className="text-red-400">&ndash;</span>{w}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </section>
            </StaggerItem>

            {/* Conversation Details */}
            <StaggerItem>
              <section className="mb-6">
                <div className="bg-white/5 border border-white/10 rounded-xl p-6 w-full">
                  <h3 className="text-white font-medium mb-4">Conversation Details</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-sm text-zinc-500">Total Duration</span>
                      <span className="text-2xl font-semibold text-white">{formatTime(session.durationSec)}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-sm text-zinc-500">Questions Asked (You)</span>
                      <span className="text-2xl font-semibold text-white">{session.transcript.filter((l) => l.speaker === "rep" && l.text.trim().endsWith("?")).length}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-sm text-zinc-500">Questions Asked (Prospect)</span>
                      <span className="text-2xl font-semibold text-white">{session.transcript.filter((l) => l.speaker === "prospect" && l.text.trim().endsWith("?")).length}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-sm text-zinc-500">Conversation Turns</span>
                      <span className="text-2xl font-semibold text-white">{session.transcript.length}</span>
                    </div>
                  </div>
                </div>
              </section>
            </StaggerItem>

            {/* Talk Dynamics */}
            <StaggerItem>
              <section className="mb-6">
                <div className="bg-white/5 border border-white/10 rounded-xl p-6 w-full">
                  <div className="flex items-center gap-2 mb-4">
                    <Icon icon={ChatText} size="sm" className="text-blue-400" weight="fill" />
                    <h3 className="text-white font-medium">Talk Dynamics</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex flex-col gap-3">
                      <div>
                        <span className="text-sm text-zinc-500">Talk-to-Listen Ratio</span>
                        <div className="mt-2 h-5 w-full rounded-full bg-zinc-800 overflow-hidden flex">
                          <div className="bg-blue-500 h-full transition-all" style={{ width: `${analytics!.repTalkPercent}%` }} title={`Rep ${analytics!.repTalkPercent}%`} />
                          <div className="bg-blue-400 h-full transition-all" style={{ width: `${analytics!.prospectTalkPercent}%` }} title={`Prospect ${analytics!.prospectTalkPercent}%`} />
                        </div>
                        <div className="flex justify-between text-xs text-zinc-500 mt-1">
                          <span className="text-blue-400">Rep {analytics!.repTalkPercent}%</span>
                          <span className="text-blue-300">Prospect {analytics!.prospectTalkPercent}%</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-2">
                        <div>
                          <span className="text-xs text-zinc-500">Rep talk speed</span>
                          <p className="text-lg font-semibold text-white">{analytics!.repWpm} <span className="text-xs font-normal text-zinc-500">wpm</span></p>
                        </div>
                        <div>
                          <span className="text-xs text-zinc-500">Silence</span>
                          <p className="text-lg font-semibold text-white">{formatTime(analytics!.silenceSec)}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-3">
                      <div>
                        <span className="text-sm text-zinc-500">Longest Monologue</span>
                        {analytics!.longestMonologue ? (
                          <div className="mt-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2">
                            <p className="text-xs text-zinc-500">{analytics!.longestMonologue.speakerName} &middot; {formatTime(analytics!.longestMonologue.durationSec)}</p>
                            <p className="text-sm text-white truncate">&ldquo;{analytics!.longestMonologue.text.slice(0, 80)}&rdquo;</p>
                          </div>
                        ) : (
                          <p className="text-sm text-zinc-500 mt-1">No data available</p>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-xs text-zinc-500">Interruptions (You)</span>
                          <p className="text-lg font-semibold text-white">{analytics!.repInterruptions}</p>
                        </div>
                        <div>
                          <span className="text-xs text-zinc-500">Interruptions (Prospect)</span>
                          <p className="text-lg font-semibold text-white">{analytics!.prospectInterruptions}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </StaggerItem>

            {/* Question Quality */}
            <StaggerItem>
              <section className="mb-6">
                <div className="bg-white/5 border border-white/10 rounded-xl p-6 w-full">
                  <div className="flex items-center gap-2 mb-4">
                    <Icon icon={Question} size="sm" className="text-blue-400" weight="fill" />
                    <h3 className="text-white font-medium">Question Quality</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <span className="text-sm text-zinc-500 mb-2 block">Your Questions</span>
                      <div className="flex gap-3">
                        <div className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2">
                          <p className="text-2xl font-semibold text-white">{analytics!.repOpenQuestions}</p>
                          <p className="text-xs text-zinc-500">Open-ended</p>
                        </div>
                        <div className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2">
                          <p className="text-2xl font-semibold text-white">{analytics!.repClosedQuestions}</p>
                          <p className="text-xs text-zinc-500">Closed-ended</p>
                        </div>
                      </div>
                    </div>
                    <div>
                      <span className="text-sm text-zinc-500 mb-2 block">Prospect Questions</span>
                      <div className="flex gap-3">
                        <div className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2">
                          <p className="text-2xl font-semibold text-white">{analytics!.prospectOpenQuestions}</p>
                          <p className="text-xs text-zinc-500">Open-ended</p>
                        </div>
                        <div className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2">
                          <p className="text-2xl font-semibold text-white">{analytics!.prospectClosedQuestions}</p>
                          <p className="text-xs text-zinc-500">Closed-ended</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-zinc-500">Question-to-Statement Ratio</span>
                      <span className="text-lg font-semibold text-white">{analytics!.repQuestionRatio}%</span>
                      <span className="text-xs text-zinc-500">({analytics!.repOpenQuestions + analytics!.repClosedQuestions} of {session.transcript.filter((l) => l.speaker === "rep").length} turns were questions)</span>
                    </div>
                  </div>
                </div>
              </section>
            </StaggerItem>

            {/* Content Intelligence */}
            <StaggerItem>
              <section className="mb-6">
                <div className="bg-white/5 border border-white/10 rounded-xl p-6 w-full">
                  <div className="flex items-center gap-2 mb-4">
                    <Icon icon={Tag} size="sm" className="text-blue-400" weight="fill" />
                    <h3 className="text-white font-medium">Content Intelligence</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex flex-col gap-4">
                      <div>
                        <span className="text-sm text-zinc-500 mb-2 block">Topics Discussed</span>
                        <div className="flex flex-wrap gap-2">
                          {analytics!.detectedTopics.length > 0 ? analytics!.detectedTopics.map((t) => (
                            <span key={t.label} className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400">{t.label}</span>
                          )) : <span className="text-sm text-zinc-500">No topics detected</span>}
                        </div>
                      </div>
                      <div>
                        <span className="text-sm text-zinc-500 mb-2 block">Pain Points Surfaced</span>
                        {report.intelligence?.painPoints && report.intelligence.painPoints.length > 0 ? (
                          <ul className="space-y-1">
                            {report.intelligence.painPoints.map((p, i) => (
                              <li key={i} className="text-sm text-zinc-400 flex gap-2"><span className="text-red-400 mt-1">&bull;</span>{p}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-zinc-500">No pain points detected</p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col gap-4">
                      <div>
                        <span className="text-sm text-zinc-500 mb-2 block">Objections Raised</span>
                        {analytics!.objectionsTotal > 0 ? (
                          <div className="space-y-2">
                            <div className="flex gap-3">
                              <div className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2">
                                <p className="text-2xl font-semibold text-white">{analytics!.objectionsHandled}</p>
                                <p className="text-xs text-green-400">Handled</p>
                              </div>
                              <div className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2">
                                <p className="text-2xl font-semibold text-white">{analytics!.objectionsTotal - analytics!.objectionsHandled}</p>
                                <p className="text-xs text-red-400">Unaddressed</p>
                              </div>
                            </div>
                            {report.intelligence?.objections?.slice(0, 3).map((o, i) => (
                              <p key={i} className="text-sm text-zinc-400 flex gap-2"><span className="text-red-400 mt-1">&bull;</span>{o}</p>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-zinc-500">No objections raised</p>
                        )}
                      </div>
                      <div>
                        <span className="text-sm text-zinc-500 mb-2 block">Buying Signals</span>
                        {report.intelligence?.buyingSignals && report.intelligence.buyingSignals.length > 0 ? (
                          <div className="flex flex-col gap-1">
                            {report.intelligence.buyingSignals.slice(0, 3).map((s, i) => (
                              <p key={i} className="text-sm text-zinc-400 flex gap-2"><span className="text-blue-400 mt-1">&bull;</span>&ldquo;{s}&rdquo;</p>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-zinc-500">No buying signals detected</p>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-zinc-500">Next Step</span>
                        {report.delivery.nextStepMentioned ? (
                          <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-medium">Established</span>
                        ) : (
                          <span className="text-xs px-2.5 py-1 rounded-full bg-zinc-800 border border-white/10 text-zinc-500 font-medium">Not Mentioned</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </StaggerItem>

            {/* Sentiment & Tone */}
            <StaggerItem>
              <section className="mb-6">
                <div className="bg-white/5 border border-white/10 rounded-xl p-6 w-full">
                  <div className="flex items-center gap-2 mb-4">
                    <Icon icon={Smiley} size="sm" className="text-blue-400" weight="fill" />
                    <h3 className="text-white font-medium">Sentiment &amp; Tone</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <span className="text-sm text-zinc-500 mb-2 block">Sentiment Trend</span>
                      <div className="h-40 w-full bg-black/40 rounded-lg flex items-center justify-center">
                        {analytics!.sentimentTrend.length > 0 ? (
                          <div className="w-full px-4 py-3">
                            <div className="flex items-end justify-between h-28 gap-1">
                              {analytics!.sentimentTrend.map((pt, i) => {
                                const h = Math.max(8, ((pt.sentiment + 1) / 2) * 100);
                                return (
                                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                    <div
                                      className="w-full rounded-sm transition-all"
                                      style={{
                                        height: `${h}%`,
                                        backgroundColor: pt.sentiment > 0.1 ? "#22c55e" : pt.sentiment < -0.1 ? "#3b82f6" : "#a1a1aa",
                                        minHeight: "8px",
                                      }}
                                    />
                                    <span className="text-[8px] text-zinc-600">{pt.turn}</span>
                                  </div>
                                );
                              })}
                            </div>
                            <div className="flex justify-between text-[10px] text-zinc-500 mt-1">
                              <span className="text-red-400">Negative</span>
                              <span className="text-zinc-500">Neutral</span>
                              <span className="text-green-400">Positive</span>
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-zinc-500">Insufficient data</span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col gap-4">
                      <div>
                        <span className="text-sm text-zinc-500 mb-2 block">Rep Energy / Confidence</span>
                        <div className="flex items-center gap-3">
                          <div className="relative h-16 w-16">
                            <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                              <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
                              <circle cx="18" cy="18" r="15.5" fill="none" stroke={analytics!.energyScore >= 60 ? "#22c55e" : analytics!.energyScore >= 40 ? "#3b82f6" : "#ef4444"} strokeWidth="3" strokeDasharray={`${analytics!.energyScore * 0.97} 100`} strokeLinecap="round" />
                            </svg>
                            <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-white">{analytics!.energyScore}</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-lg font-semibold text-white">{analytics!.energyScore >= 70 ? "High Energy" : analytics!.energyScore >= 45 ? "Moderate" : "Low Energy"}</span>
                            <span className="text-xs text-zinc-500">Based on pace, length &amp; filler words</span>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-xs text-zinc-500">Filler Words</span>
                          <p className="text-lg font-semibold text-white">{report.delivery.fillerWordCount}</p>
                        </div>
                        <div>
                          <span className="text-xs text-zinc-500">Avg Response Length</span>
                          <p className="text-lg font-semibold text-white">{report.delivery.averageResponseLength} <span className="text-xs font-normal text-zinc-500">words</span></p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </StaggerItem>

            {/* Benchmarking */}
            <StaggerItem>
              <section className="mb-6">
                <div className="bg-white/5 border border-white/10 rounded-xl p-6 w-full">
                  <div className="flex items-center gap-2 mb-4">
                    <Icon icon={ChartBar} size="sm" className="text-blue-400" weight="fill" />
                    <h3 className="text-white font-medium">Benchmarking</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <span className="text-sm text-zinc-500 mb-2 block">Talk Ratio vs Ideal</span>
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <div className="flex justify-between text-xs text-zinc-500 mb-1">
                            <span>Your talk ratio</span>
                            <span className="text-white font-medium">{analytics!.repTalkPercent}%</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
                            <div className="bg-blue-500 h-full rounded-full" style={{ width: `${analytics!.repTalkPercent}%` }} />
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between text-xs text-zinc-500 mb-1">
                            <span>Ideal ({session.scenario.roleplayType.replace("-", " ")})</span>
                            <span className="text-white font-medium">{idealTalkRatio}%</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
                            <div className="bg-blue-400 h-full rounded-full" style={{ width: `${idealTalkRatio}%` }} />
                          </div>
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-zinc-500">
                        {analytics!.repTalkPercent > idealTalkRatio + 10
                          ? "You're speaking more than ideal for this call type — try asking more questions."
                          : analytics!.repTalkPercent < idealTalkRatio - 10
                            ? "Good — you're letting the prospect drive the conversation."
                            : "Your talk ratio is close to the ideal range."}
                      </div>
                    </div>
                    <div>
                      <span className="text-sm text-zinc-500 mb-2 block">vs Your Historical Average</span>
                      {historicalAvg !== null ? (
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <div className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2">
                              <p className="text-xs text-zinc-500">This call</p>
                              <p className="text-lg font-semibold text-white">{analytics!.repTalkPercent}%</p>
                            </div>
                            <div className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2">
                              <p className="text-xs text-zinc-500">Historical avg</p>
                              <p className="text-lg font-semibold text-white">{historicalAvg}%</p>
                            </div>
                            <div className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-center min-w-[48px]">
                              {talkTrend === "up" && <span className="text-green-400 text-lg">&uarr;</span>}
                              {talkTrend === "down" && <span className="text-red-400 text-lg">&darr;</span>}
                              {talkTrend === "same" && <span className="text-zinc-500 text-lg">&rarr;</span>}
                              <p className="text-[10px] text-zinc-500">{talkTrend === "up" ? "Better" : talkTrend === "down" ? "Worse" : "Same"}</p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-zinc-500">No past {session.scenario.roleplayType.replace("-", " ")} calls to compare against.</p>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            </StaggerItem>

            {/* Best + Worst */}
            <StaggerItem>
              <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <Card>
                  <CardBody>
                    <p className="text-xs font-medium text-blue-400 mb-2">Best response</p>
                    <p className="text-sm text-white mb-2">&ldquo;{report.bestResponse.line}&rdquo;</p>
                    <p className="text-xs text-zinc-500">{report.bestResponse.note}</p>
                  </CardBody>
                </Card>
                <Card>
                  <CardBody>
                    <p className="text-xs font-medium text-red-400 mb-2">Needs improvement</p>
                    <p className="text-sm text-white mb-2">&ldquo;{report.worstResponse.line}&rdquo;</p>
                    <p className="text-xs text-zinc-500">{report.worstResponse.note}</p>
                  </CardBody>
                </Card>
              </section>
            </StaggerItem>

            {/* Full transcript with coaching */}
            <StaggerItem>
              <section className="mb-6">
                <Card>
                  <CardBody>
                    <p className="text-sm font-medium mb-3 text-white">Full transcript with coaching</p>
                    <div className="space-y-4">
                      {session.transcript.map((line) => {
                        const repIndex = repTurns.findIndex((l) => l.id === line.id);
                        const coaching = repIndex >= 0 ? turnCoachingData[repIndex] : null;
                        const isRep = line.speaker === "rep";
                        return (
                          <div key={line.id}>
                            <div className={`flex gap-3 ${isRep ? "flex-row-reverse" : ""}`}>
                              <div className={`flex-1 max-w-[80%] ${isRep ? "text-right" : ""}`}>
                                <div className={`rounded-xl px-3 py-2 inline-block text-left ${isRep ? "bg-blue-500/10 border border-blue-500/20" : "bg-white/5 border border-white/10"}`}>
                                  <p className="text-[11px] font-semibold text-zinc-500 mb-0.5">{line.speakerName}</p>
                                  <p className="text-sm text-white">{line.text}</p>
                                </div>
                                <p className="text-[10px] text-zinc-600 mt-0.5">{formatTime(line.timestampSec)}</p>
                              </div>
                            </div>
                            {coaching && (
                              <div className="ml-4 mt-2 mb-3 rounded-xl bg-blue-500/5 border border-blue-500/20 px-3 py-2">
                                <div className="flex items-center gap-2 mb-1">
                                  <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/30 text-[10px]">{coaching.category}</Badge>
                                </div>
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                  <div>
                                    <span className="text-green-400 font-medium">Strength: </span>
                                    <span className="text-zinc-500">{coaching.strength}</span>
                                  </div>
                                  <div>
                                    <span className="text-red-400 font-medium">Improve: </span>
                                    <span className="text-zinc-500">{coaching.improvement}</span>
                                  </div>
                                </div>
                                <div className="text-xs mt-1">
                                  <span className="text-blue-400">Better: </span>
                                  <span className="text-zinc-500">&ldquo;{coaching.suggestedResponse}&rdquo;</span>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </CardBody>
                </Card>
              </section>
            </StaggerItem>

            {/* Recommendations */}
            <StaggerItem>
              <section className="mb-6">
                <Card>
                  <CardBody>
                    <p className="text-sm font-medium mb-3 text-white">Recommendations</p>
                    {recommendations.length > 0 ? (
                      <ul className="space-y-2">
                        {recommendations.map((rec, i) => (
                          <li key={i} className="text-sm text-zinc-400 rounded-xl bg-white/5 border border-white/10 px-4 py-2.5">
                            {rec}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-zinc-500">No recommendations available.</p>
                    )}
                  </CardBody>
                </Card>
              </section>
            </StaggerItem>
          </Stagger>

          <div className="text-center text-xs text-zinc-500 mt-8 pb-4 print:block hidden">
            <p>Generated on {reportDate} &middot; Session {report.sessionId}</p>
          </div>
        </main>
      </PageTransition>
    </>
  );
}
