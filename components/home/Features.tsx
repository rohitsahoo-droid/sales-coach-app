"use client";

import { motion, useReducedMotion } from "motion/react";
import { MessageSquare, HeartHandshake, AlertTriangle, BarChart3, Sliders, RefreshCw } from "lucide-react";

const features = [
  { icon: MessageSquare, title: "Real-time AI Coaching", desc: "Get instant in-ear guidance on tone, pacing, and objection responses as you speak. Like a world-class coach in every call." },
  { icon: HeartHandshake, title: "Sentiment Analysis", desc: "Know exactly how the prospect feels. Live sentiment tracking flags buying signals, hesitation, and disinterest the moment they appear." },
  { icon: AlertTriangle, title: "Objection Detection", desc: "AI identifies objections in real time and surfaces proven rebuttals tailored to your industry, product, and buyer persona." },
  { icon: BarChart3, title: "Performance Insights", desc: "Track every competency from rapport to closing. Watch your scores improve over time with detailed session breakdowns and trends." },
  { icon: Sliders, title: "Custom Scenarios", desc: "Create your own role-play scripts or import CRM data for hyper-realistic practice sessions tailored to your exact selling situation." },
  { icon: RefreshCw, title: "Seamless CRM Sync", desc: "Automatically log call summaries, sentiment scores, and transcripts directly into Salesforce, HubSpot, and other leading CRMs." },
];

export function Features() {
  const reduced = useReducedMotion();

  return (
    <section id="features" className="relative px-4 sm:px-6 lg:px-8 py-24">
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
            Features
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
            Everything You Need to
            <span className="block text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/40">
              Elevate Your Performance
            </span>
          </h2>
          <p className="mt-5 text-[1.05rem] max-w-xl mx-auto leading-relaxed text-zinc-400">
            Everything you need to elevate your sales performance.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              className="rounded-2xl p-6 bg-white/5 border border-white/10 backdrop-blur-md shadow-lg"
              initial={reduced ? {} : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06, ease: "easeOut" }}
              whileHover={reduced ? {} : { y: -4, borderColor: "rgba(59,130,246,0.3)", boxShadow: "0 12px 40px rgba(59,130,246,0.08)" }}
            >
              <div
                className="flex items-center justify-center w-12 h-12 rounded-xl mb-4"
                style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)" }}
              >
                <Icon className="w-5 h-5" style={{ color: "#3b82f6" }} />
              </div>
              <h3 className="text-[1rem] font-bold mb-2 text-white">{title}</h3>
              <p className="text-[13px] leading-relaxed text-zinc-400">{desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
