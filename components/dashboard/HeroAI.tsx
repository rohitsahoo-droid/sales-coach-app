"use client";

import { motion, useReducedMotion } from "motion/react";
import { Microphone, Sparkle } from "@phosphor-icons/react";
import { Icon } from "@/components/ui/Icon";

export function HeroAI() {
  const reduced = useReducedMotion();

  if (reduced) {
    return (
      <div className="relative w-64 h-64 mx-auto">
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/15 via-accent/10 to-primary/5" />
        <div className="absolute inset-4 rounded-full bg-black/60 border border-primary/20 flex items-center justify-center shadow-lg backdrop-blur-md">
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-glow">
              <Icon icon={Microphone} size="lg" className="text-white" weight="fill" />
            </div>
            <span className="text-sm font-semibold text-primary">AI Coach</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-64 h-64 mx-auto">
      {/* Glow rings */}
      <motion.div
        className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/10 via-accent/8 to-primary/5"
        animate={{
          scale: [1, 1.03, 1],
          opacity: [0.6, 0.8, 0.6],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute inset-4 rounded-full bg-gradient-to-br from-primary/8 via-accent/5 to-transparent"
        animate={{
          scale: [1, 1.05, 1],
          opacity: [0.4, 0.6, 0.4],
        }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
      />

      {/* Orbiting particles */}
      <motion.div
        className="absolute w-2 h-2 rounded-full bg-primary/30"
        animate={{
          x: [0, 60, 0, -60, 0],
          y: [0, -60, 0, 60, 0],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute w-1.5 h-1.5 rounded-full bg-accent/40"
        animate={{
          x: [0, -50, 0, 50, 0],
          y: [0, 50, 0, -50, 0],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear", delay: 1 }}
      />
      <motion.div
        className="absolute w-1 h-1 rounded-full bg-primary/20"
        animate={{
          x: [0, 40, 0, -40, 0],
          y: [0, 40, 0, -40, 0],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear", delay: 2 }}
      />

      {/* Main AI Avatar */}
      <motion.div
        className="absolute inset-8 rounded-full bg-black/60 border border-primary/20 flex items-center justify-center shadow-[0_8px_40px_-12px_rgba(59,130,246,0.30)] backdrop-blur-md"
        animate={{
          y: [0, -8, 0],
          scale: [1, 1.02, 1],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="flex flex-col items-center gap-2">
          <motion.div
            className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg"
            animate={{
              scale: [1, 1.05, 1],
              boxShadow: [
                "0 4px 12px rgba(59,130,246,0.3)",
                "0 8px 24px rgba(59,130,246,0.4)",
                "0 4px 12px rgba(59,130,246,0.3)",
              ],
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <Icon icon={Microphone} size="lg" className="text-white" weight="fill" />
          </motion.div>
          <motion.div
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-soft border border-primary/20"
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <motion.div
              className="w-1.5 h-1.5 rounded-full bg-primary"
              animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            />
            <span className="text-xs font-semibold text-primary">AI Sales Coach</span>
            <Icon icon={Sparkle} size="xs" className="text-primary" weight="fill" />
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
