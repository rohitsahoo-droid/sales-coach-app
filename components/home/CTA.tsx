"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";

export function CTA() {
  const reduced = useReducedMotion();

  return (
    <section className="relative px-4 sm:px-6 lg:px-8 py-28">
      <div className="max-w-3xl mx-auto text-center">
        <motion.div
          initial={reduced ? {} : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <div
            className="relative rounded-3xl px-8 py-16 overflow-hidden"
            style={{
              background: "linear-gradient(135deg, rgba(59,130,246,0.08) 0%, rgba(0,0,0,0.4) 100%)",
              border: "1px solid rgba(59,130,246,0.15)",
              boxShadow: "0 8px 48px rgba(59,130,246,0.06)",
            }}
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-px"
              style={{ background: "linear-gradient(to right, transparent, rgba(59,130,246,0.3), transparent)" }} />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-48 h-px"
              style={{ background: "linear-gradient(to right, transparent, rgba(59,130,246,0.15), transparent)" }} />

            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight mb-5 text-white">
              Ready to Close More?
            </h2>
            <p className="text-[1.05rem] mb-10 max-w-lg mx-auto leading-relaxed text-zinc-400">
              Join hundreds of high-performing sales teams. Start free — no credit card required.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <motion.button
                className="group relative overflow-hidden rounded-full px-9 py-4 text-[15px] font-semibold text-white w-full sm:w-auto"
                style={{
                  background: "#3b82f6",
                  boxShadow: "0 8px 32px rgba(59,130,246,0.25)",
                }}
                whileHover={reduced ? {} : { scale: 1.02, boxShadow: "0 14px 44px rgba(59,130,246,0.35)" }}
                whileTap={reduced ? {} : { scale: 0.97 }}
              >
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 rounded-full" />
                <span className="relative flex items-center justify-center gap-2">
                  Start for Free
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </motion.button>

              <p className="text-[12.5px] text-zinc-500">
                Setup takes under 2 minutes
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
