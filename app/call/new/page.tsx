"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useSessionStore } from "@/store/useSessionStore";
import { generatePersona } from "@/lib/ai/personaGenerator";
import type { CommunicationStyle, Persona, ScenarioConfig, DifficultyTier } from "@/types";
import { cn } from "@/lib/utils";
import industries from "@/config/personas/industries.json";
import personalities from "@/config/personas/personalities.json";
import {
  ArrowClockwise, Check, Sparkle,
} from "@phosphor-icons/react";
import { Icon } from "@/components/ui/Icon";

const DIFFICULTIES: DifficultyTier[] = ["easy", "medium", "hard", "expert"];
const ROLEPLAY_TYPES: ScenarioConfig["roleplayType"][] = [
  "cold-call", "discovery", "demo", "negotiation", "renewal",
];
const COMM_STYLES: CommunicationStyle[] = [
  "direct", "analytical", "expressive", "reserved", "skeptical",
];
const BUYING_POWERS: Persona["buyingPower"][] = [
  "influencer", "recommender", "decision-maker", "economic-buyer",
];
const BUDGET_OPTIONS = [
  "tight, needs approval", "flexible within reason", "generous but scrutinized", "frozen this quarter",
];

const DIFFICULTY_LABELS: Record<DifficultyTier, string> = {
  easy: "Easy", medium: "Medium", hard: "Hard", expert: "Expert",
};

const DIFFICULTY_ORDER: DifficultyTier[] = ["easy", "medium", "hard", "expert"];

const METRICS_CONFIG = [
  { key: "decisionAuthority" as const, label: "Decision Authority" },
  { key: "confidence" as const, label: "Confidence" },
  { key: "technicalKnowledge" as const, label: "Technical Knowledge" },
  { key: "urgency" as const, label: "Urgency" },
] as const;

const FEATURE_CARDS = [
  { icon: "🤝", label: "Build Rapport" },
  { icon: "🔍", label: "Discover Pain Points" },
  { icon: "💬", label: "Handle Objections" },
  { icon: "📈", label: "AI Coaching" },
];

function prospectSummary(persona: Persona): string {
  return `A ${persona.communicationStyle} ${persona.jobTitle.toLowerCase()} at a ${persona.companySize} company evaluating solutions. ${persona.urgency > 60 ? "High urgency to find a solution." : "Moving at a deliberate pace."} ${persona.technicalKnowledge > 60 ? "Strong technical understanding." : "Less technical — focuses on business outcomes."}`;
}

function cardClass(extra = "") {
  return cn("rounded-[20px] border p-8 transition-all duration-200 hover:-translate-y-0.5", extra, {
    "bg-white/5 backdrop-blur-md": true,
    "border-white/10": true,
  });
}

export default function NewCallPage() {
  const router = useRouter();
  const upsertSession = useSessionStore((s) => s.upsertSession);

  const [difficulty, setDifficulty] = useState<DifficultyTier>("medium");
  const [roleplayType, setRoleplayType] = useState<ScenarioConfig["roleplayType"]>("discovery");
  const [industry, setIndustry] = useState<string | undefined>(undefined);
  const [customPrompt, setCustomPrompt] = useState("");
  const [persona, setPersona] = useState<Persona | null>(null);

  const scenario: ScenarioConfig = { difficulty, roleplayType, industry, customPrompt };

  function rollPersona() {
    setPersona(generatePersona(scenario));
  }

  function updatePersona<K extends keyof Persona>(key: K, value: Persona[K]) {
    if (!persona) return;
    setPersona({ ...persona, [key]: value });
  }

  function startCall() {
    const p = persona ?? generatePersona(scenario);
    const sessionId = `session_${Date.now().toString(36)}`;
    upsertSession({
      id: sessionId,
      persona: p,
      scenario,
      startedAt: new Date().toISOString(),
      durationSec: 0,
      transcript: [],
      timeline: [],
      status: "in-progress",
    });
    router.push(`/call/${sessionId}`);
  }

  const summary = useMemo(() => persona ? prospectSummary(persona) : "", [persona]);

  const difficultyIndex = DIFFICULTY_ORDER.indexOf(difficulty);

  return (
    <main className="min-h-screen px-6 pt-6 pb-10 md:px-10 md:pt-8 md:pb-14" style={{ maxWidth: 1400, margin: "0 auto", background: "#000000" }}>
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-bold font-manrope tracking-tight mb-2 text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-100 to-blue-500">
          Sharpen Your Pitch
        </h1>
        <p className="text-lg text-zinc-400">
          Configure your AI buyer persona and set the stage for your next deal.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="rounded-[20px] border p-6 lg:p-8 mb-8 transition-all duration-200 hover:-translate-y-0.5 relative overflow-hidden bg-white/5 border-white/10 backdrop-blur-md"
      >
        <div className="absolute -top-6 -left-6 w-24 h-24 rounded-full pointer-events-none" style={{ background: "radial-gradient(circle at center, rgba(59,130,246,0.12), transparent 60%)" }} />
        <div className="flex items-center gap-2.5 mb-2 relative">
          <span className="text-xl">🧠</span>
          <h2 className="text-[34px] font-semibold tracking-tight text-white">AI Sales Coach</h2>
        </div>
        <p className="text-zinc-400 leading-relaxed max-w-full mb-3">
          Practice realistic customer conversations with an AI-generated buyer persona. Configure your scenario below — choose difficulty, industry, and roleplay type — then jump into a live call and receive personalised coaching, moment-by-moment feedback, and a full performance report after every session.
        </p>
        <div className="flex flex-wrap items-center gap-3 mt-4">
          {FEATURE_CARDS.map(({ icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-sm font-medium text-zinc-300"
            >
              <span className="text-base shrink-0">{icon}</span>
              <span className="font-medium">{label}</span>
            </div>
          ))}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <div className={cardClass()}>
              <p className="text-[24px] font-semibold text-white mb-4">Scenario</p>

              <div className="space-y-6">
                <div>
                  <p className="text-[12px] uppercase tracking-widest text-zinc-500 font-medium mb-3">Difficulty</p>
                  <div className="flex flex-wrap gap-3">
                    {DIFFICULTIES.map((d) => (
                      <button
                        key={d}
                        onClick={() => setDifficulty(d)}
                        className={cn(
                          "h-11 rounded-full border px-5 text-sm font-medium transition-all duration-200",
                          "hover:-translate-y-0.5 hover:border-white/20",
                          difficulty === d
                            ? "border-transparent text-white shadow-sm" : "border-white/10 text-zinc-500 hover:text-white hover:bg-black/5",
                        )}
                        style={difficulty === d ? { background: "#3b82f6" } : { background: "transparent" }}
                      >
                        {DIFFICULTY_LABELS[d]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[12px] uppercase tracking-widest text-zinc-500 font-medium mb-3">Call Type</p>
                  <div className="flex flex-wrap gap-3">
                    {ROLEPLAY_TYPES.map((t) => (
                      <button
                        key={t}
                        onClick={() => setRoleplayType(t)}
                        className={cn(
                          "h-11 rounded-full border px-5 text-sm font-medium capitalize transition-all duration-200",
                          "hover:-translate-y-0.5 hover:border-white/20",
                          roleplayType === t
                            ? "border-transparent text-white shadow-sm" : "border-white/10 text-zinc-500 hover:text-white hover:bg-black/5",
                        )}
                        style={roleplayType === t ? { background: "#3b82f6" } : { background: "transparent" }}
                      >
                        {t.replace("-", " ")}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[12px] uppercase tracking-widest text-zinc-500 font-medium mb-3">Industry</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setIndustry(undefined)}
                      className={cn(
                        "h-9 rounded-full border px-4 text-sm transition-all duration-200",
                        !industry
                          ? "border-transparent text-white shadow-sm" : "border-white/10 text-zinc-500 hover:text-white hover:bg-black/5",
                      )}
                      style={!industry ? { background: "#3b82f6" } : { background: "transparent" }}
                    >
                      Random
                    </button>
                    {industries.map((i) => (
                      <button
                        key={i.name}
                        onClick={() => setIndustry(i.name)}
                        className={cn(
                          "h-9 rounded-full border px-4 text-sm transition-all duration-200",
                          industry === i.name
                            ? "border-transparent text-white shadow-sm" : "border-white/10 text-zinc-500 hover:text-white hover:bg-black/5",
                        )}
                        style={industry === i.name ? { background: "#3b82f6" } : { background: "transparent" }}
                      >
                        {i.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[12px] uppercase tracking-widest text-zinc-500 font-medium mb-3">Custom Scenario</p>
                  <textarea
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder="e.g. enterprise CFO, skeptical of ROI, evaluating three vendors..."
                    className="w-full h-20 resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-[15px] text-white outline-none transition-all duration-200 focus:border-[#3b82f6]/50 placeholder-zinc-600"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {!persona && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
              <div className={cardClass("flex flex-col items-center py-12")}>
                <div className="h-14 w-14 rounded-full bg-white/5 flex items-center justify-center mb-4">
                  <Sparkle className="w-6 h-6 text-zinc-500" />
                </div>
                <p className="text-lg font-semibold text-white mb-1">Generate your prospect</p>
                <p className="text-sm text-zinc-500 mb-6 text-center max-w-sm">
                  Configure the scenario above, then generate an AI prospect to practice with.
                </p>
                <button
                  onClick={rollPersona}
                  className="h-11 rounded-full px-6 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 inline-flex items-center gap-2"
                  style={{ background: "#3b82f6" }}
                >
                  <Sparkle className="w-4 h-4" weight="fill" />
                  Generate Prospect
                </button>
              </div>
            </motion.div>
          )}

          {persona && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 }}
              >
                <div className={cardClass()}>
                  <p className="text-[24px] font-semibold text-white mb-6">AI Prospect</p>
                  <div className="flex flex-col lg:flex-row gap-6">
                    <div className="flex items-center gap-4 shrink-0">
                      <div
                        className="h-14 w-14 rounded-2xl flex items-center justify-center font-bold text-lg shadow-sm"
                        style={{ background: "rgba(59,130,246,0.15)", color: "#3b82f6" }}
                      >
                        {persona.name.split(" ").map((n) => n[0]).join("")}
                      </div>
                      <div>
                        <p className="text-base font-semibold text-white">{persona.name}</p>
                        <p className="text-sm text-zinc-500">{persona.jobTitle}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="inline-flex items-center rounded-lg border border-white/10 px-2 py-0.5 text-[11px] font-medium text-zinc-500">
                            {persona.companySize}
                          </span>
                          <span className="text-[13px] text-zinc-500">{persona.age} yrs</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 grid grid-cols-2 gap-3">
                      {METRICS_CONFIG.map(({ key, label }) => (
                        <div
                          key={key}
                          className="rounded-xl border p-3"
                          style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.06)" }}
                        >
                          <p className="text-[11px] text-zinc-500 font-medium mb-1">{label}</p>
                          <div className="flex items-center gap-2">
                            <p className="text-lg font-bold text-white tabular-nums">{persona[key]}</p>
                            <span className="text-[11px] text-zinc-600">/100</span>
                          </div>
                          <div className="mt-1.5 h-1 rounded-full w-full" style={{ background: "rgba(255,255,255,0.06)" }}>
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{ width: `${persona[key]}%`, background: "#3b82f6" }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
              >
                <div className={cardClass()}>
                  <p className="text-[24px] font-semibold text-white mb-6">Personality</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <p className="text-[12px] uppercase tracking-widest text-zinc-500 font-medium mb-2">Communication Style</p>
                      <select
                        value={persona.communicationStyle}
                        onChange={(e) => updatePersona("communicationStyle", e.target.value as CommunicationStyle)}
                        className="w-full h-11 rounded-xl border border-white/10 bg-white/5 px-3 text-[15px] text-white outline-none focus:border-[#3b82f6]/50 transition-all"
                      >
                        {COMM_STYLES.map((s) => (
                          <option className="bg-zinc-900 text-white" key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <p className="text-[12px] uppercase tracking-widest text-zinc-500 font-medium mb-2">Speaking Style</p>
                      <select
                        value={persona.speakingStyle}
                        onChange={(e) => updatePersona("speakingStyle", e.target.value)}
                        className="w-full h-11 rounded-xl border border-white/10 bg-white/5 px-3 text-[15px] text-white outline-none focus:border-[#3b82f6]/50 transition-all"
                      >
                        {personalities.speakingStyles.map((s) => (
                          <option className="bg-zinc-900 text-white" key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <p className="text-[12px] uppercase tracking-widest text-zinc-500 font-medium mb-2">Buying Power</p>
                      <select
                        value={persona.buyingPower}
                        onChange={(e) => updatePersona("buyingPower", e.target.value as Persona["buyingPower"])}
                        className="w-full h-11 rounded-xl border border-white/10 bg-white/5 px-3 text-[15px] text-white outline-none focus:border-[#3b82f6]/50 transition-all"
                      >
                        {BUYING_POWERS.map((p) => (
                          <option className="bg-zinc-900 text-white" key={p} value={p}>{p.replace("-", " ")}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <p className="text-[12px] uppercase tracking-widest text-zinc-500 font-medium mb-2">Budget</p>
                      <select
                        value={persona.budget}
                        onChange={(e) => updatePersona("budget", e.target.value)}
                        className="w-full h-11 rounded-xl border border-white/10 bg-white/5 px-3 text-[15px] text-white outline-none focus:border-[#3b82f6]/50 transition-all"
                      >
                        {BUDGET_OPTIONS.map((b) => (
                          <option className="bg-zinc-900 text-white" key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mt-5">
                    <p className="text-[12px] uppercase tracking-widest text-zinc-500 font-medium mb-2">Personality Traits</p>
                    <div className="flex flex-wrap gap-2">
                      {personalities.traits.map((trait) => {
                        const active = persona.personality.includes(trait);
                        return (
                          <button
                            key={trait}
                            onClick={() => {
                              const current = persona.personality;
                              const next = current.includes(trait)
                                ? current.filter((t) => t !== trait)
                                : [...current, trait];
                              updatePersona("personality", next);
                            }}
                            className={cn(
                              "h-9 rounded-full border px-4 text-sm transition-all duration-200",
                              active
                                ? "border-transparent text-white shadow-sm" : "border-white/10 text-zinc-500 hover:text-white hover:bg-black/5",
                            )}
                            style={active ? { background: "#3b82f6" } : { background: "transparent" }}
                          >
                            {active && <Check className="w-3.5 h-3.5 inline mr-1" weight="bold" />}
                            {trait}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
              >
                <div className={cardClass()}>
                  <p className="text-[24px] font-semibold text-white mb-6">Behaviour Controls</p>
                  <div className="space-y-5">
                    {METRICS_CONFIG.map(({ key, label }) => (
                      <div key={key}>
                        <div className="flex items-center justify-between mb-1.5">
                          <p className="text-[13px] font-medium text-zinc-500">{label}</p>
                          <p className="text-lg font-bold text-white tabular-nums">{persona[key]}</p>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={persona[key]}
                          onChange={(e) => updatePersona(key, Number(e.target.value))}
                          className="w-full h-1.5 rounded-full appearance-none cursor-pointer transition-all"
                          style={{
                            background: `linear-gradient(to right, #3b82f6 ${persona[key]}%, rgba(255,255,255,0.06) ${persona[key]}%)`,
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </div>

        <div className="lg:col-span-4">
          <div className="sticky top-8">
            {persona ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0 }}
                className={cn(cardClass(), "flex flex-col")}
              >
                <div className="flex flex-col items-center text-center">
                  <div
                    className="h-16 w-16 rounded-2xl flex items-center justify-center font-bold text-xl shadow-sm mb-2.5"
                    style={{ background: "rgba(59,130,246,0.15)", color: "#3b82f6" }}
                  >
                    {persona.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <p className="text-[15px] font-semibold text-white">{persona.name}</p>
                  <p className="text-[13px] text-zinc-500">{persona.jobTitle}</p>
                  <p className="text-[12px] text-zinc-500 mt-1">{persona.companySize}</p>
                  <div className="flex items-center gap-2 mt-1.5 text-[12px]">
                    <span className="text-zinc-500">🧠</span>
                    <span className="text-zinc-500 font-medium capitalize">{persona.communicationStyle}</span>
                    <span className="text-zinc-600">·</span>
                    <span className="text-zinc-500">★★★★☆</span>
                    <span className="text-zinc-500">Challenge</span>
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-1.5 mt-3 mb-4">
                  {[
                    { label: DIFFICULTY_LABELS[difficulty], red: true },
                    { label: persona.industry, red: false },
                    { label: roleplayType.replace("-", " "), red: false },
                  ].map(({ label, red }) => (
                    <span
                      key={label}
                      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-medium leading-none"
                      style={red
                        ? { background: "#3b82f6", color: "#fff" }
                        : { border: "1px solid rgba(255,255,255,0.08)", color: "#a1a1aa", background: "transparent" }}
                    >
                      {label}
                    </span>
                  ))}
                </div>

                <div className="border-t border-white/[0.06] pt-3.5 pb-3">
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium mb-1.5">Prospect Summary</p>
                  <p className="text-[13px] text-zinc-500 leading-relaxed">{summary}</p>
                </div>

                <div className="border-t border-white/[0.06] pt-3.5 pb-3">
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium mb-1.5">Pain Points</p>
                  <div className="flex flex-wrap gap-1.5">
                    {persona.painPoints.map((pp) => (
                      <span
                        key={pp}
                        className="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] text-zinc-500"
                        style={{ borderColor: "border-white/10", background: "rgba(255,255,255,0.03)" }}
                      >
                        {pp}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border-t border-white/[0.06] pt-3.5 pb-3">
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium mb-1.5">Likely Objections</p>
                  <div className="flex flex-wrap gap-1.5">
                    {persona.objectionTypes.map((obj) => (
                      <span
                        key={obj}
                        className="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] text-zinc-500"
                        style={{ borderColor: "border-white/10", background: "rgba(255,255,255,0.03)" }}
                      >
                        {obj}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border-t border-white/[0.06] pt-3.5 pb-3">
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium mb-2">Conversation Difficulty</p>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-zinc-500">Easy</span>
                    <div className="flex-1 flex gap-1">
                      {DIFFICULTY_ORDER.map((d, i) => (
                        <div
                          key={d}
                          className="h-1 rounded-full flex-1 transition-all duration-300"
                          style={{ background: i <= difficultyIndex ? "#3b82f6" : "rgba(255,255,255,0.06)" }}
                        />
                      ))}
                    </div>
                    <span className="text-[10px] text-zinc-500">Hard</span>
                  </div>
                </div>

                <div className="border-t border-white/[0.06] pt-4 mt-1 space-y-2.5">
                  <button
                    onClick={startCall}
                    className="w-full h-11 rounded-full text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 inline-flex items-center justify-center gap-2"
                    style={{ background: "#3b82f6" }}
                  >
                    <Sparkle className="w-4 h-4" weight="fill" />
                    Start Call
                  </button>
                  <button
                    onClick={rollPersona}
                    className="w-full h-10 rounded-full border border-white/10 text-sm font-medium text-zinc-500 hover:text-white hover:bg-black/5 transition-all duration-200 inline-flex items-center justify-center gap-2"
                  >
                    <ArrowClockwise className="w-3.5 h-3.5" />
                    New Prospect
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0 }}
                className={cn(cardClass(), "flex flex-col items-center py-12 text-center")}
              >
                <p className="text-sm font-semibold text-white mb-1">Preview</p>
                <p className="text-xs text-zinc-500">Your prospect preview will appear here</p>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
