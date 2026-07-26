"use client";

import { motion, useReducedMotion } from "motion/react";
import { useInView } from "motion/react";
import { useRef } from "react";
import { FeatureCard } from "./FeatureCard";
import { MessageSquare, Zap, Shield, BarChart3, Users, Settings } from "lucide-react";

const features = [
  {
    icon: MessageSquare,
    title: "Conversation Simulations",
    description: "Practice with AI prospects that react like real buyers. Supports cold calls, discovery, demos, and closings — all with natural voice.",
  },
  {
    icon: Zap,
    title: "Real-Time Feedback",
    description: "Get instant suggestions on tone, pacing, filler words, and objection responses as you speak. It's like having a coach in the room.",
  },
  {
    icon: Shield,
    title: "Objection Handling",
    description: "Train against hundreds of common objections. AI adapts to your industry, product, and prospect persona for realistic practice.",
  },
  {
    icon: BarChart3,
    title: "Performance Analytics",
    description: "Track scores across key competencies like rapport, discovery, value prop, and closing. Watch your improvement over time.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description: "Share session recordings and scores with managers. Get coaching notes and collaborate on winning playbooks as a team.",
  },
  {
    icon: Settings,
    title: "Custom Scenarios",
    description: "Create your own role-play scripts or import CRM data for hyper-realistic practice sessions tailored to your exact selling situation.",
  },
];

export function FeaturesGrid() {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background glows */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <motion.div
          className="absolute bottom-1/3 right-0 w-[500px] h-[500px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(59,130,246,0.03) 0%, transparent 60%)",
          }}
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute top-1/4 left-0 w-[400px] h-[400px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(59,130,246,0.03) 0%, transparent 60%)",
          }}
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 3 }}
        />
      </div>

      <div ref={ref} className="max-w-7xl mx-auto relative">
        {/* Section header */}
        <motion.div
          className="text-center mb-14"
          initial={reduced ? {} : { opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            Everything You Need to Succeed
          </h2>
          <p className="text-zinc-500 max-w-2xl mx-auto">
            From real-time AI coaching to detailed analytics — Sales Coach AI is the complete practice platform for modern sales teams.
          </p>
        </motion.div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {features.map((feature, i) => (
            <FeatureCard
              key={feature.title}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
              delay={i * 0.08}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
