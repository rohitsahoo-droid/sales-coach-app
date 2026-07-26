"use client";

import { motion, useReducedMotion } from "motion/react";
import { useInView } from "motion/react";
import { useRef } from "react";
import type { LucideIcon } from "lucide-react";

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  delay?: number;
}

export function FeatureCard({ icon: Icon, title, description, delay = 0 }: FeatureCardProps) {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <motion.div
      ref={ref}
      className="group relative overflow-hidden rounded-xl p-6 transition-all duration-300 bg-white/5 border border-white/10 backdrop-blur-md"
      style={{
        boxShadow: "0 1px 3px rgba(0,0,0,0.03), 0 1px 2px rgba(0,0,0,0.04)",
      }}
      initial={reduced ? {} : { opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.4, delay }}
      whileHover={reduced ? {} : {
        y: -4,
        boxShadow: "0 16px 48px rgba(0,0,0,0.06), 0 0 0 1px rgba(59,130,246,0.10)",
        transition: { duration: 0.2 },
      }}
    >
      {/* Gradient overlay on hover */}
      <div
        className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          background: "linear-gradient(135deg, rgba(59,130,246,0.03), rgba(59,130,246,0.02))",
        }}
      />

      {/* Icon with glow */}
      <motion.div
        className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4"
        style={{
          background: "linear-gradient(135deg, rgba(59,130,246,0.1), rgba(59,130,246,0.06))",
          border: "1px solid rgba(59,130,246,0.2)",
          color: "#3b82f6",
        }}
        whileHover={reduced ? {} : { scale: 1.08 }}
      >
        <Icon className="w-6 h-6" />
      </motion.div>

      {/* Content */}
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      <p className="text-sm text-zinc-500 leading-relaxed">{description}</p>
    </motion.div>
  );
}
