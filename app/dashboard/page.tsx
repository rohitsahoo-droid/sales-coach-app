"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/useUserStore";
import { useSessionStore } from "@/store/useSessionStore";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  TrendUp, ChartBar, Microphone, ArrowUp, Sparkle,
} from "@phosphor-icons/react";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/button";

const SKILLS = ["Discovery", "Objection Handling", "Closing", "Empathy"];

const OUTCOME_COLORS = ["#3b82f6", "#f87171", "#7f1d1d"];

function getLowestSkill(skills: { label: string; score: number }[]) {
  if (skills.length === 0) return null;
  return skills.reduce((min, s) => (s.score < min.score ? s : min), skills[0]);
}

function getInsightMessage(skillName: string | null): string {
  switch (skillName) {
    case "Empathy":
      return "Your Empathy score is currently your lowest metric. During your next call, try pausing for 2 seconds after the prospect states a pain point before responding.";
    case "Discovery":
      return "Discovery needs some focus. Try to ask more open-ended questions (How, What, Why) instead of questions that can be answered with a simple Yes or No.";
    case "Objection Handling":
      return "Your Objection Handling score dipped. Remember to use the LAER framework (Listen, Acknowledge, Explore, Respond) before rushing to defend your product.";
    case "Closing":
      return "Closing is your lowest metric right now. Ensure you are clearly summarizing the value and explicitly asking for the next steps before the call ends.";
    default:
      return "Keep up the great work! Your metrics are looking solid across the board.";
  }
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-zinc-900/90 backdrop-blur-md border border-white/10 rounded-lg p-3 shadow-xl text-sm text-white">
      <p className="text-zinc-400 mb-1">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} style={{ color: "#3b82f6" }} className="font-semibold">
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
}

export default function DashboardOverview() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const userName = useUserStore((s) => s.name);
  const firstName = userName ? userName.split(" ")[0] : "User";
  const sessions = useSessionStore((s) => s.getAllSessions());
  const reports = useSessionStore((s) => s.reports);

  const completedSessions = useMemo(() => sessions.filter((s) => s.status === "completed"), [sessions]);
  const totalSessions = completedSessions.length;

  const prevMonthSessions = completedSessions.filter((s) => {
    const d = new Date(s.startedAt);
    const monthAgo = new Date();
    monthAgo.setDate(monthAgo.getDate() - 30);
    return d < monthAgo;
  }).length;
  const trendPct = prevMonthSessions > 0
    ? Math.round(((totalSessions - prevMonthSessions) / prevMonthSessions) * 100)
    : totalSessions > 0 ? 100 : 0;

  const lineData = useMemo(() => {
    const counts: Record<string, number> = {};
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      counts[d.toLocaleDateString("en-US", { month: "short", day: "numeric" })] = 0;
    }
    completedSessions.forEach((s) => {
      const key = new Date(s.startedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      if (counts[key] !== undefined) counts[key]++;
    });
    return Object.entries(counts).map(([day, count]) => ({ day, count }));
  }, [completedSessions]);

  const skillData = useMemo(() => {
    const skillScores: Record<string, number[]> = {};
    Object.values(reports).forEach((r) => {
      r.skillBreakdown.forEach((s) => {
        if (!skillScores[s.label]) skillScores[s.label] = [];
        skillScores[s.label].push(s.score);
      });
    });
    return SKILLS.map((label) => {
      const scores = skillScores[label] || [];
      const avg = scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : Math.round(40 + Math.random() * 50);
      return { label, score: avg };
    });
  }, [reports]);

  const outcomeData = useMemo(() => [
    { name: "Closed Won", value: 45 },
    { name: "Follow-up Booked", value: 35 },
    { name: "Lost/Disqualified", value: 20 },
  ], []);

  const objectionData = useMemo(() => {
    const counts: Record<string, number> = {};
    completedSessions.forEach((s) => {
      (s.persona.objectionTypes || []).forEach((o) => {
        counts[o] = (counts[o] || 0) + 1;
      });
    });
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    if (entries.length === 0) {
      return [
        { name: "Price", value: 42 },
        { name: "Timing", value: 28 },
        { name: "Authority", value: 18 },
        { name: "Feature Gap", value: 12 },
      ];
    }
    return entries.slice(0, 4).map(([name, value]) => ({ name, value }));
  }, [completedSessions]);

  const lowestSkill = useMemo(() => getLowestSkill(skillData), [skillData]);
  const insightMessage = useMemo(() => getInsightMessage(lowestSkill?.label ?? null), [lowestSkill]);
  const lowestSkillName = lowestSkill?.label ?? null;

  if (!mounted) {
    return (
      <div>
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="h-7 w-48 bg-zinc-800 rounded-lg animate-pulse mb-2" />
            <div className="h-4 w-32 bg-zinc-800 rounded-lg animate-pulse" />
          </div>
        </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="h-80 bg-zinc-800 rounded-[24px] animate-pulse" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-64 bg-zinc-800 rounded-[24px] animate-pulse" />
              <div className="h-64 bg-zinc-800 rounded-[24px] animate-pulse" />
            </div>
          </div>
          <div className="lg:col-span-1 flex flex-col gap-6 h-full">
            <div className="h-80 bg-zinc-800 rounded-[24px] animate-pulse" />
            <div className="flex-1 bg-zinc-800 rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Greeting Section */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold font-manrope tracking-tight mb-1 flex items-center gap-3">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-blue-400">
              Good morning, {userName || 'Rohit'}
            </span>
            <span className="inline-block origin-[70%_70%] animate-[wave_2.5s_infinite] text-4xl">👋</span>
          </h1>
          <p className="text-zinc-400 text-sm">{totalSessions} completed sessions</p>
        </div>
        
        <button onClick={() => router.push("/dashboard/history")} className="flex w-fit items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-lg text-sm font-medium text-white transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
          Full History
        </button>
      </div>

      {/* Enhanced CTA Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-950/30 to-black border border-blue-500/20 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 group">
        <div className="absolute -left-20 -top-20 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none group-hover:bg-blue-600/20 transition-all duration-700"></div>
        <div className="absolute right-0 bottom-0 w-1/2 h-full bg-gradient-to-l from-blue-600/5 to-transparent pointer-events-none"></div>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
            System Ready
          </div>
          <h2 className="text-xl md:text-2xl font-semibold text-white mb-2 font-manrope tracking-tight">Initialize Simulation</h2>
          <p className="text-zinc-400 text-sm max-w-md leading-relaxed">
            Your AI copilot is standing by. Drop into a session to practice objection handling and refine your pitch.
          </p>
        </div>

        <button onClick={() => router.push("/call/new")} className="relative z-10 flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-full transition-all shadow-[0_0_20px_rgba(37,99,235,0.2)] hover:shadow-[0_0_30px_rgba(37,99,235,0.4)] whitespace-nowrap active:scale-95">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
          Start Session
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div
            className="bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl rounded-[24px] p-6 transition-all duration-500 hover:-translate-y-1 hover:border-blue-500/30 hover:shadow-[0_0_40px_rgba(59,130,246,0.15)] animate-fade-in"
            style={{ animationDelay: "150ms" }}
          >
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm font-medium text-zinc-400">Total Sessions</p>
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
                style={{ background: "rgba(59,130,246,0.08)", color: "#3b82f6" }}
              >
                <TrendUp className="w-3 h-3" weight="bold" />
                +{trendPct}% this week
              </span>
            </div>
            <p className="text-5xl font-bold mb-2 text-white drop-shadow-[0_0_10px_rgba(59,130,246,0.3)]">
              {totalSessions}
            </p>
            <div className="bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs px-2 py-1 rounded-full flex items-center gap-1 w-fit mb-6">
              <ArrowUp className="w-3 h-3" weight="bold" />
              15% from last week
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={lineData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPrimary" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#a1a1aa" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#a1a1aa" }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2.5} fill="url(#colorPrimary)" dot={false} activeDot={{ r: 4, fill: "#3b82f6" }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div
              className="bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl rounded-[24px] p-6 transition-all duration-500 hover:-translate-y-1 hover:border-blue-500/30 hover:shadow-[0_0_40px_rgba(59,130,246,0.15)] animate-fade-in"
              style={{ animationDelay: "300ms" }}
            >
              <h3 className="text-sm font-semibold mb-2 text-white">Outcome Split</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={outcomeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {outcomeData.map((_, i) => (
                      <Cell
                        key={i}
                        stroke="none"
                        fill={OUTCOME_COLORS[i % OUTCOME_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-zinc-500 mt-6 w-full">
                {outcomeData.map((item, i) => (
                  <div key={item.name} className="flex items-center gap-1.5 whitespace-nowrap">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: OUTCOME_COLORS[i % OUTCOME_COLORS.length] }}
                    />
                    {item.name}
                  </div>
                ))}
              </div>
            </div>

            <div
              className="bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl rounded-[24px] p-6 transition-all duration-500 hover:-translate-y-1 hover:border-blue-500/30 hover:shadow-[0_0_40px_rgba(59,130,246,0.15)] animate-fade-in"
              style={{ animationDelay: "300ms" }}
            >
              <h3 className="text-sm font-semibold mb-4 text-white">Top Objections Faced</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={objectionData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#a1a1aa" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#a1a1aa" }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={48}>
                    {objectionData.map((_, i) => (
                      <Cell
                        key={i}
                        fill={
                          i === 0 ? "#3b82f6" :
                          i === 1 ? "rgba(59,130,246,0.75)" :
                          i === 2 ? "rgba(59,130,246,0.5)" :
                          "rgba(59,130,246,0.25)"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 flex flex-col gap-6 h-full">
          <div
            className="bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl rounded-[24px] p-6 transition-all duration-500 hover:-translate-y-1 hover:border-blue-500/30 hover:shadow-[0_0_40px_rgba(59,130,246,0.15)] animate-fade-in"
            style={{ animationDelay: "150ms" }}
          >
            <h3 className="text-sm font-semibold mb-5 text-white">Performance by Skill</h3>
            <div className="space-y-4">
              {skillData.map((s) => (
                <div key={s.label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium text-zinc-400">{s.label}</span>
                    <span className="text-xs font-semibold drop-shadow-[0_0_10px_rgba(59,130,246,0.3)] text-blue-400">{s.score}%</span>
                  </div>
                  <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${s.score}%`, background: "#3b82f6" }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className="flex-1 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 animate-fade-in flex flex-col justify-center"
            style={{ animationDelay: "225ms" }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Sparkle className="w-4 h-4 text-blue-400" weight="fill" />
              <h3 className="text-sm font-semibold text-white">AI Coach Insight</h3>
            </div>
            <p className="text-sm text-zinc-400 leading-relaxed">
              {lowestSkillName ? (
                <>
                  {insightMessage.slice(0, insightMessage.indexOf(lowestSkillName))}
                  <span className="text-blue-400">{lowestSkillName}</span>
                  {insightMessage.slice(insightMessage.indexOf(lowestSkillName) + lowestSkillName.length)}
                </>
              ) : (
                insightMessage
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
