"use client";

import { motion, useReducedMotion, useInView } from "motion/react";
import { useRef, useState, useEffect } from "react";
import { RobotAssistant } from "./RobotAssistant";

const conversations = [
  {
    text: "How do I handle a price objection?",
    isUser: true,
  },
  {
    text: "Great question! Let's practice the value-first framework. Start by acknowledging their budget concern...",
    isUser: false,
  },
  {
    text: "Try leading with the ROI your solution delivers — then reframe the conversation around value vs cost.",
    isUser: false,
  },
];

function BotAvatarChip({ reduced }: { reduced: boolean | null }) {
  return (
    <div className="relative flex-shrink-0 w-7 h-7">
      <div
        className="w-full h-full rounded-full flex items-center justify-center"
        style={{
          background: "radial-gradient(circle at 35% 35%, rgba(227,153,60,0.2), rgba(15,42,44,0.4))",
          border: "1.5px solid rgba(227,153,60,0.35)",
          boxShadow: "0 0 8px rgba(227,153,60,0.06)",
        }}
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <rect x="2" y="2" width="6" height="6" rx="2" stroke="#E3993C" strokeWidth="1.2" fill="none" opacity={0.7} />
          <circle cx="4" cy="4" r="1" fill="#E3993C" opacity={0.4} />
          <circle cx="7" cy="4" r="1" fill="#E3993C" opacity={0.4} />
          <path d="M3.5 7.5 C4 7.8, 6 7.8, 6.5 7.5" stroke="#E3993C" strokeWidth="0.6" strokeLinecap="round" fill="none" opacity={0.3} />
        </svg>
      </div>
      {!reduced && (
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            border: "1.5px solid rgba(227,153,60,0.08)",
          }}
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
    </div>
  );
}

export function MeetCoach() {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [visibleBubbles, setVisibleBubbles] = useState(0);
  const [showTyping, setShowTyping] = useState(false);

  useEffect(() => {
    if (reduced || !inView) {
      setVisibleBubbles(conversations.length);
      return;
    }

    setVisibleBubbles(0);
    const timers: ReturnType<typeof setTimeout>[] = [];

    conversations.forEach((msg, i) => {
      if (msg.isUser) {
        timers.push(setTimeout(() => {
          setVisibleBubbles((p) => p + 1);
        }, 300 + i * 400));
      } else {
        const isFirstBot = i === 1;
        const delay = isFirstBot ? 1000 : 800;
        const typingDelay = isFirstBot ? 600 : 400;
        timers.push(setTimeout(() => {
          setShowTyping(true);
        }, 300 + i * 400 + typingDelay));
        timers.push(setTimeout(() => {
          setShowTyping(false);
          setVisibleBubbles((p) => p + 1);
        }, 300 + i * 400 + delay));
      }
    });

    return () => timers.forEach(clearTimeout);
  }, [reduced, inView]);

  return (
    <section className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Dark ink-teal background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "linear-gradient(180deg, #0F2A2C 0%, #163B3D 100%)",
        }}
        aria-hidden
      />

      {/* Intentional copper radials: one behind avatar, one behind chat */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <motion.div
          className="absolute top-[5%] left-[15%] w-[600px] h-[600px] rounded-full blur-3xl"
          style={{
            background: "radial-gradient(circle, rgba(227,153,60,0.12) 0%, transparent 60%)",
          }}
          animate={{ opacity: [0.3, 0.5, 0.3], scale: [1, 1.04, 1] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute top-[15%] right-[5%] w-[450px] h-[450px] rounded-full blur-3xl"
          style={{
            background: "radial-gradient(circle, rgba(227,153,60,0.06) 0%, transparent 60%)",
          }}
          animate={{ opacity: [0.2, 0.4, 0.2], scale: [1, 1.06, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
        />
      </div>

      {/* Subtle noise/grain texture overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          opacity: 0.025,
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          backgroundRepeat: "repeat",
          backgroundSize: "256px 256px",
        }}
        aria-hidden
      />

      <div ref={ref} className="max-w-6xl mx-auto relative">
        <motion.div
          className="text-center mb-12"
          initial={reduced ? {} : { opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
        >
          <h2
            className="text-3xl sm:text-4xl font-bold mb-3 tracking-[-0.02em]"
            style={{ color: "#F4F1E8" }}
          >
            Meet Your AI Coach
          </h2>
          <p
            className="max-w-xl mx-auto text-base sm:text-lg leading-relaxed"
            style={{ color: "#9FB3AE", fontWeight: 400 }}
          >
            Available 24/7. Always ready to role-play, critique, and celebrate your wins — just like a world-class sales trainer.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left: Robot with copper rim + status label */}
          <motion.div
            className="flex flex-col items-center justify-center"
            initial={reduced ? {} : { opacity: 0, x: -20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="w-full max-w-[340px] aspect-square relative">
              {/* Copper luminous rim glow */}
              <motion.div
                className="absolute inset-0 rounded-full"
                style={{
                  background: "radial-gradient(circle at center, rgba(227,153,60,0.10) 0%, transparent 55%)",
                  boxShadow: "0 0 60px rgba(227,153,60,0.06), 0 0 120px rgba(227,153,60,0.03)",
                }}
                animate={reduced ? {} : { scale: [1, 1.04, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* Avatar with breathing */}
              <motion.div
                animate={reduced ? {} : { scale: [1, 1.025, 1] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                <RobotAssistant />
              </motion.div>
            </div>

            {/* Live status label below avatar */}
            <motion.div
              className="mt-4 flex items-center gap-2"
              initial={reduced ? {} : { opacity: 0, y: 8 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              <span className="relative flex h-2 w-2">
                {!reduced && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60" style={{ background: "#E3993C" }} />
                )}
                <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: "#E3993C" }} />
              </span>
              <span className="text-xs font-medium tracking-wide" style={{ color: "rgba(227,153,60,0.6)" }}>
                Live &middot; Coaching session
              </span>
            </motion.div>
          </motion.div>

          {/* Right: Conversation bubbles */}
          <motion.div
            className="space-y-5 relative"
            initial={reduced ? {} : { opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {conversations.map((msg, i) => {
              const isVisible = reduced || visibleBubbles > i;
              const isBot = !msg.isUser;

              return (
                <div key={i} className="relative">
                  {/* Waveform line from avatar into bot bubble */}
                  {isBot && isVisible && !reduced && (
                    <motion.div
                      className="absolute -left-6 top-0 w-[1px]"
                      style={{
                        background: "linear-gradient(to bottom, rgba(227,153,60,0.4), rgba(227,153,60,0.08))",
                        height: "100%",
                      }}
                      initial={{ scaleY: 0, originY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                    >
                      <motion.div
                        className="absolute -top-[2px] -left-[3px] w-[7px] h-[7px] rounded-full"
                        style={{ background: "#E3993C" }}
                        animate={{ opacity: [0.3, 0.8, 0.3], scale: [1, 1.3, 1] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      />
                    </motion.div>
                  )}

                  <div className={`flex items-start gap-2.5 ${msg.isUser ? "flex-row-reverse" : ""}`}>
                    {/* Bot avatar chip (only on bot messages) */}
                    {isBot && (
                      <motion.div
                        className="flex-shrink-0 mt-1"
                        initial={reduced ? {} : { opacity: 0, scale: 0.8 }}
                        animate={isVisible ? { opacity: 1, scale: 1 } : {}}
                        transition={{ duration: 0.3, delay: 0.1 }}
                      >
                        <BotAvatarChip reduced={reduced} />
                      </motion.div>
                    )}

                    {/* Spacer for user messages (keeps alignment) */}
                    {msg.isUser && <div className="flex-shrink-0 w-7" />}

                    <motion.div
                      className="flex-shrink"
                      initial={reduced || !inView ? {} : { opacity: 0, y: 14 }}
                      animate={isVisible ? { opacity: 1, y: 0 } : {}}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                    >
                      <div
                        className="relative max-w-[85%] rounded-xl px-5 py-3.5"
                        style={{
                          borderTopLeftRadius: msg.isUser ? "12px" : "4px",
                          borderTopRightRadius: msg.isUser ? "4px" : "12px",
                          background: msg.isUser
                            ? "rgba(27,58,60,0.6)"
                            : "linear-gradient(135deg, #1A2E2A, #16302C)",
                          border: msg.isUser
                            ? "1px solid rgba(255,255,255,0.06)"
                            : "1px solid rgba(227,153,60,0.12)",
                          boxShadow: msg.isUser
                            ? "0 4px 16px rgba(227,153,60,0.04)"
                            : "0 4px 20px rgba(227,153,60,0.06)",
                        }}
                      >
                        {/* Copper left-edge accent — gradient fade for bot bubbles */}
                        {isBot && (
                          <span
                            className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full pointer-events-none"
                            style={{
                              background: "linear-gradient(to bottom, rgba(227,153,60,0.5), rgba(227,153,60,0.08))",
                            }}
                          />
                        )}
                        <p className="text-sm leading-relaxed" style={{ color: "#F4F1E8" }}>
                          {msg.text}
                        </p>
                      </div>
                    </motion.div>
                  </div>
                </div>
              );
            })}

            {/* Typing indicator */}
            {showTyping && !reduced && (
              <motion.div
                className="flex justify-start"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-start gap-2.5">
                  <BotAvatarChip reduced={reduced} />
                  <div
                    className="flex items-center gap-2 px-4 py-3.5 rounded-xl"
                    style={{
                      borderTopLeftRadius: "4px",
                      background: "linear-gradient(135deg, #1A2E2A, #16302C)",
                      border: "1px solid rgba(227,153,60,0.12)",
                      position: "relative",
                    }}
                  >
                    <span
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full pointer-events-none"
                      style={{
                        background: "linear-gradient(to bottom, rgba(227,153,60,0.5), rgba(227,153,60,0.08))",
                      }}
                    />
                    {[...Array(3)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 rounded-full"
                        style={{ background: "#E3993C" }}
                        animate={{
                          y: [0, -5, 0],
                          opacity: [0.4, 1, 0.4],
                        }}
                        transition={{
                          duration: 0.9,
                          repeat: Infinity,
                          delay: i * 0.18,
                          ease: "easeInOut",
                        }}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Ambient copper glow shadow beneath chat stack */}
            <div
              className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-[80%] h-14 rounded-full blur-2xl pointer-events-none"
              style={{
                background: "radial-gradient(ellipse at center, rgba(227,153,60,0.08) 0%, transparent 70%)",
              }}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
