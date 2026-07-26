"use client";

import { motion, useReducedMotion } from "motion/react";

const testimonials = [
  {
    quote: "My team's average deal size jumped 38% in 90 days. The real-time objection handling alone paid for itself.",
    author: "Marcus T.",
    role: "VP of Sales, Series B SaaS",
    avatar: "MT",
  },
  {
    quote: "New reps used to take 6 months to ramp. Now they're booking meetings in week 3. This tool changed everything.",
    author: "Priya S.",
    role: "Head of Revenue, Fintech",
    avatar: "PS",
  },
  {
    quote: "I practice every morning before calls. My confidence went from nervous to locked-in. Close rate up 44%.",
    author: "Daniel R.",
    role: "Senior AE, Enterprise SaaS",
    avatar: "DR",
  },
];

export function Testimonials() {
  const reduced = useReducedMotion();

  return (
    <section className="relative px-4 sm:px-6 lg:px-8 py-24">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-20"
        style={{ background: "linear-gradient(to bottom, transparent, rgba(59,130,246,0.15), transparent)" }} />

      <div className="max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-14"
          initial={reduced ? {} : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
            Results That Speak
          </h2>
          <p className="mt-4 text-[1.05rem] text-zinc-400">
            Real outcomes from real sales professionals.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {testimonials.map(({ quote, author, role, avatar }, i) => (
            <motion.div
              key={author}
              className="rounded-3xl p-7 flex flex-col justify-between bg-white/5 border border-white/10 backdrop-blur-md"
              initial={reduced ? {} : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1, ease: "easeOut" }}
              whileHover={reduced ? {} : { y: -3, borderColor: "rgba(59,130,246,0.25)", boxShadow: "0 10px 36px rgba(59,130,246,0.08)" }}
            >
              <div className="flex gap-0.5 mb-4">
                {[...Array(5)].map((_, s) => (
                  <svg key={s} className="w-4 h-4" viewBox="0 0 16 16" fill="#3b82f6">
                    <path d="M8 1l1.8 3.6L14 5.4l-3 2.9.7 4.1L8 10.4l-3.7 2 .7-4.1-3-2.9 4.2-.8z" />
                  </svg>
                ))}
              </div>

              <p className="text-[14px] leading-relaxed flex-1 mb-6 text-zinc-300">
                &ldquo;{quote}&rdquo;
              </p>

              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                  style={{ background: "#3b82f6" }}
                >
                  {avatar}
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-white">{author}</p>
                  <p className="text-[11.5px] text-zinc-500">{role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
