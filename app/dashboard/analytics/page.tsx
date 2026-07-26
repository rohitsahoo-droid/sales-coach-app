"use client";

import { useEffect, useState } from "react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Area, AreaChart,
} from "recharts";

const sentimentData = Array.from({ length: 30 }, (_, i) => ({
  day: `Day ${i + 1}`,
  sentiment: 50 + Math.round(Math.random() * 40),
}));

const objectionData = [
  { name: "Price", value: 42 },
  { name: "Timing", value: 28 },
  { name: "Authority", value: 18 },
  { name: "Competitor", value: 12 },
];

const outcomeData = [
  { name: "Next Step Scheduled", value: 45 },
  { name: "Needs Follow-up", value: 30 },
  { name: "Closed", value: 25 },
];

const OUTCOME_COLORS = ["#3b82f6", "#991b26", "#a1a1aa"];
const OBJECTION_COLORS = ["#3b82f6", "#dc2626", "#991b26", "#a1a1aa"];

export default function DashboardAnalytics() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  if (!mounted) {
    return (
      <div>
        <div className="mb-8">
          <h1 className="text-xl font-semibold text-white">Analytics</h1>
          <p className="text-xs text-zinc-500">Track your performance and improvement over time.</p>
        </div>
        <div className="h-80 rounded-xl bg-zinc-800 animate-pulse" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-white">Analytics</h1>
        <p className="text-xs text-zinc-500">Track your performance and improvement over time.</p>
      </div>

      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6 mb-6">
        <h2 className="text-sm font-semibold mb-4 text-white">Average Sentiment Over Time</h2>
        <p className="text-xs mb-4 text-zinc-500">Last 30 days</p>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={sentimentData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="sentimentGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#a1a1aa" }} tickLine={false} axisLine={false} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#a1a1aa" }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
            <Tooltip
              contentStyle={{ borderRadius: "12px", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(24,24,27,0.95)", backdropFilter: "blur(12px)", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontSize: "13px" }}
              labelStyle={{ color: "#fff", fontWeight: 600 }}
              formatter={(value: number) => [`${value}%`, "Sentiment"]}
            />
            <Area type="monotone" dataKey="sentiment" stroke="#3b82f6" strokeWidth={2.5} fill="url(#sentimentGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6">
          <h2 className="text-sm font-semibold mb-4 text-white">Most Frequent Objections</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={objectionData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#a1a1aa" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#a1a1aa" }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: "12px", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(24,24,27,0.95)", backdropFilter: "blur(12px)", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontSize: "13px" }}
                labelStyle={{ color: "#fff", fontWeight: 600 }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={40}>
                {objectionData.map((_, i) => (
                  <Cell key={i} fill={OBJECTION_COLORS[i % OBJECTION_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6">
          <h2 className="text-sm font-semibold mb-4 text-white">Session Outcomes</h2>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={outcomeData}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={4}
                dataKey="value"
              >
                {outcomeData.map((_, i) => (
                  <Cell key={i} fill={OUTCOME_COLORS[i % OUTCOME_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ borderRadius: "12px", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(24,24,27,0.95)", backdropFilter: "blur(12px)", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontSize: "13px" }}
                labelStyle={{ color: "#fff", fontWeight: 600 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex items-center justify-center gap-6 mt-2">
            {outcomeData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: OUTCOME_COLORS[i] }} />
                <span className="text-xs text-zinc-500">{d.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
