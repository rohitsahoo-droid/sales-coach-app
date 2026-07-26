"use client";

import { motion, useReducedMotion } from "motion/react";
import { FadeIn } from "@/components/motion/FadeIn";
import {
  PencilSimpleLine,
  Robot,
  Microphone,
  Lightbulb,
  ChartBar,
} from "@phosphor-icons/react";
import { Icon } from "@/components/ui/Icon";

const STEPS = [
  {
    icon: PencilSimpleLine,
    title: "Choose Scenario",
    desc: "Select your roleplay type, industry, and difficulty level.",
    color: "from-primary to-accent",
  },
  {
    icon: Robot,
    title: "AI Generates Prospect",
    desc: "A dynamic AI persona is created with pain points and objections.",
    color: "from-accent to-primary",
  },
  {
    icon: Microphone,
    title: "Real-Time Voice Call",
    desc: "Speak naturally with the AI prospect using your microphone.",
    color: "from-primary to-accent/80",
  },
  {
    icon: Lightbulb,
    title: "AI Coaching",
    desc: "Get instant feedback on each reply during the conversation.",
    color: "from-accent/80 to-primary",
  },
  {
    icon: ChartBar,
    title: "Detailed Report",
    desc: "Review your performance with scores, insights, and improvement tips.",
    color: "from-primary to-accent",
  },
];

export function HowItWorks() {
  const reduced = useReducedMotion();

  return (
    <section>
      <FadeIn distance={12}>
        <div className="text-center mb-10">
          <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-2">
            How It Works
          </p>
          <h2 className="text-2xl font-semibold text-text-primary tracking-tight">
            From Practice to Performance
          </h2>
          <p className="text-sm text-text-secondary mt-2 max-w-lg mx-auto">
            Five simple steps to transform your sales skills with AI-powered roleplay.
          </p>
        </div>
      </FadeIn>

      <div className="relative">
        {/* Connector line */}
        {!reduced && (
          <div className="hidden lg:block absolute left-1/2 top-12 bottom-12 w-px bg-gradient-to-b from-primary/30 via-accent/20 to-primary/30 -translate-x-1/2" />
        )}

        <div className="space-y-8 lg:space-y-12">
          {STEPS.map((step, i) => (
            <FadeIn key={i} delay={0.08 * i} distance={16}>
              <motion.div
                className={`flex items-center gap-6 ${i % 2 === 0 ? "lg:flex-row" : "lg:flex-row-reverse"}`}
                whileHover={reduced ? undefined : { x: i % 2 === 0 ? 4 : -4 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex-1 hidden lg:block" />
                <div className="flex items-center justify-center shrink-0">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg relative z-10`}>
                    <Icon icon={step.icon} size="md" className="text-white" weight="fill" />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="rounded-2xl border border-surface-border bg-white/5 p-5 shadow-sm hover:shadow-hover transition-shadow duration-300">
                    <p className="text-xs font-semibold text-primary mb-1">Step {i + 1}</p>
                    <h3 className="text-base font-semibold text-text-primary mb-1">{step.title}</h3>
                    <p className="text-sm text-text-secondary">{step.desc}</p>
                  </div>
                </div>
              </motion.div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
