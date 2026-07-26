"use client";

import { motion, useReducedMotion } from "motion/react";
import { Mic, MessageSquare, Zap, BarChart3, Target } from "lucide-react";

const steps = [
  { num: 1, icon: Mic, title: "Start a Session", desc: "Pick a scenario — cold call, discovery, or closing. The AI adapts to your role and industry in seconds." },
  { num: 2, icon: MessageSquare, title: "Speak Naturally", desc: "Talk to the AI prospect like you would on a real call. No scripts, no menus — just a natural conversation." },
  { num: 3, icon: Zap, title: "Get Live Coaching", desc: "Receive real-time guidance on objection handling, tone, and pacing. The AI coaches you as the call unfolds." },
  { num: 4, icon: BarChart3, title: "Track Performance", desc: "Review every session with detailed metrics on rapport, discovery, value prop, and closing technique." },
  { num: 5, icon: Target, title: "Close More Deals", desc: "Apply what you learn. Each practice session sharpens your edge so you walk into every real call confident and prepared." },
];

export function HowItWorks() {
  const reduced = useReducedMotion();

  return (
    <section id="how-it-works" className="relative px-4 sm:px-6 lg:px-8 py-24">
      <div className="max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-16"
          initial={reduced ? {} : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <div
            className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold mb-5"
            style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.25)", color: "#3b82f6" }}
          >
            How It Works
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
            Five Simple Steps to
            <span className="block text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/40">
              Transform Your Conversations
            </span>
          </h2>
          <p className="mt-5 text-[1.05rem] max-w-xl mx-auto leading-relaxed text-zinc-400">
            Five simple steps to transform your conversations and close more deals.
          </p>
        </motion.div>

        <div className="relative">
          <div className="absolute top-[28px] left-[8%] right-[8%] h-0 border-t-2 border-dashed hidden lg:block" style={{ borderColor: "rgba(59,130,246,0.15)" }} />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {steps.map(({ num, icon: Icon, title, desc }, i) => (
              <motion.div
                key={num}
                className="relative flex flex-col items-center text-center"
                initial={reduced ? {} : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08, ease: "easeOut" }}
              >
                <div
                  className="relative z-10 flex items-center justify-center w-14 h-14 rounded-full mb-5 text-lg font-bold text-white"
                  style={{ background: "#3b82f6", boxShadow: "0 4px 16px rgba(59,130,246,0.3)" }}
                >
                  {num}
                </div>

                <div className="w-full rounded-2xl p-6 bg-white/5 border border-white/10 backdrop-blur-md shadow-lg">
                  <div
                    className="flex items-center justify-center w-10 h-10 rounded-xl mx-auto mb-4"
                    style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)" }}
                  >
                    <Icon className="w-5 h-5" style={{ color: "#3b82f6" }} />
                  </div>
                  <h3 className="text-[0.95rem] font-bold mb-2 text-white">{title}</h3>
                  <p className="text-[12.5px] leading-relaxed text-zinc-400">{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
