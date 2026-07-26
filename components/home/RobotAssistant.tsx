"use client";

import { motion, useReducedMotion } from "motion/react";

export function RobotAssistant() {
  const reduced = useReducedMotion();
  if (reduced) return <StaticRobot />;

  return (
    <div className="relative flex items-center justify-center w-full h-full">
      <motion.div
        className="absolute w-[400px] h-[400px] rounded-full"
        style={{ background: "radial-gradient(circle at center, rgba(59,130,246,0.10) 0%, rgba(59,130,246,0.05) 25%, transparent 60%)" }}
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute w-[340px] h-[340px] rounded-full"
        style={{ background: "radial-gradient(circle at center, rgba(59,130,246,0.06) 0%, rgba(59,130,246,0.03) 30%, transparent 55%)" }}
        animate={{ scale: [1, 1.03, 1] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
      />
      <motion.div
        className="absolute w-[280px] h-[280px] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 45%)" }}
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="absolute w-[260px] h-[260px]"
        animate={{ rotate: 360 }}
        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
      >
        <svg width="260" height="260" viewBox="0 0 260 260" fill="none">
          <defs>
            <linearGradient id="rg1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%"   stopColor="#3b82f6" stopOpacity="0.7" />
              <stop offset="30%"  stopColor="#2563eb" stopOpacity="0.25" />
              <stop offset="60%"  stopColor="#1d4ed8" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.5" />
            </linearGradient>
          </defs>
          <motion.ellipse
            cx="130" cy="130" rx="125" ry="125"
            stroke="url(#rg1)" strokeWidth="1.5" fill="none"
            style={{ filter: "blur(0.5px)" }}
            animate={{ opacity: [0.4, 0.7, 0.4] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />
          <circle cx="255" cy="130" r="3" fill="#3b82f6" opacity={0.7} />
          <circle cx="255" cy="130" r="7" fill="#3b82f6" opacity={0.1} />
        </svg>
      </motion.div>

      <motion.div
        className="absolute w-[220px] h-[220px]"
        animate={{ rotate: -360 }}
        transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
      >
        <svg width="220" height="220" viewBox="0 0 220 220" fill="none">
          <defs>
            <linearGradient id="rg2" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#1d4ed8" stopOpacity="0.4" />
              <stop offset="50%"  stopColor="#3b82f6" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <motion.ellipse
            cx="110" cy="110" rx="105" ry="105"
            stroke="url(#rg2)" strokeWidth="1.2" fill="none"
            style={{ filter: "blur(1px)" }}
            animate={{ opacity: [0.25, 0.5, 0.25] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          />
          <circle cx="215" cy="110" r="2" fill="#1d4ed8" opacity={0.6} />
        </svg>
      </motion.div>

      <motion.div
        className="absolute w-[200px] h-[130px]"
        animate={{ rotate: 360 }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
      >
        <svg width="200" height="130" viewBox="0 0 200 130" fill="none">
          <defs>
            <linearGradient id="rg3" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%"   stopColor="#2563eb" stopOpacity="0.45" />
              <stop offset="50%"  stopColor="#3b82f6" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.3" />
            </linearGradient>
          </defs>
          <motion.ellipse
            cx="100" cy="65" rx="96" ry="60"
            stroke="url(#rg3)" strokeWidth="1.2" fill="none"
            style={{ filter: "blur(0.5px)" }}
            animate={{ opacity: [0.25, 0.45, 0.25] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          />
        </svg>
      </motion.div>

      <motion.div
        className="relative z-10"
        style={{ filter: "drop-shadow(0 8px 40px rgba(59,130,246,0.18))" }}
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg width="150" height="180" viewBox="0 0 150 180" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%"   stopColor="#3b82f6" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="headBorder" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%"   stopColor="#93c5fd" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#bfdbfe" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="headFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#1a1a1a" stopOpacity="1" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="headReflect" cx="50%" cy="50%" r="50%">
              <stop offset="0%"   stopColor="white" stopOpacity="0.3" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="torsoFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#1a1a1a" stopOpacity="1" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </linearGradient>
          </defs>

          <motion.ellipse
            cx="75" cy="48" rx="52" ry="52" fill="url(#halo)"
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />

          <ellipse cx="75" cy="48" rx="37" ry="41" fill="#111111" stroke="url(#headBorder)" strokeWidth="1.5" />
          <ellipse cx="75" cy="48" rx="37" ry="41" fill="url(#headFill)" opacity={0.6} />
          <motion.ellipse
            cx="75" cy="30" rx="24" ry="10" fill="url(#headReflect)" opacity={0.15}
            animate={{ opacity: [0.1, 0.25, 0.1] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />

          <motion.g
            animate={{ scaleY: [1, 0.1, 1] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", times: [0, 0.04, 0.08] }}
          >
            <ellipse cx="62" cy="45" rx="14" ry="14" fill="#3b82f6" opacity={0.08} />
            <ellipse cx="62" cy="45" rx="9"  ry="10" fill="#3b82f6" />
            <ellipse cx="62" cy="45" rx="7"  ry="8"  fill="#2563eb" />
            <ellipse cx="60" cy="43" rx="3.5" ry="3.5" fill="white" opacity={0.9} />
            <motion.ellipse
              cx="62" cy="45" rx="16" ry="16" fill="#3b82f6" opacity={0.06}
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            />
            <ellipse cx="88" cy="45" rx="14" ry="14" fill="#3b82f6" opacity={0.08} />
            <ellipse cx="88" cy="45" rx="9"  ry="10" fill="#3b82f6" />
            <ellipse cx="88" cy="45" rx="7"  ry="8"  fill="#2563eb" />
            <ellipse cx="86" cy="43" rx="3.5" ry="3.5" fill="white" opacity={0.9} />
            <motion.ellipse
              cx="88" cy="45" rx="16" ry="16" fill="#3b82f6" opacity={0.06}
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            />
          </motion.g>

          <path d="M52 33 C59 30, 68 30, 70 32" stroke="#3b82f6" strokeWidth="1" strokeLinecap="round" fill="none" opacity={0.3} />
          <path d="M80 32 C82 30, 91 30, 98 33" stroke="#3b82f6" strokeWidth="1" strokeLinecap="round" fill="none" opacity={0.3} />

          <motion.path
            d="M62 66 C68 70, 82 70, 88 66"
            stroke="#3b82f6" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity={0.3}
            animate={{ opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />

          <rect x="68" y="86" width="14" height="14" rx="4" fill="#1a1a1a" stroke="#333333" strokeWidth="1" />

          <motion.rect
            x="40" y="100" width="70" height="66" rx="18"
            fill="#111111" stroke="#333333" strokeWidth="1.5"
            animate={{ scaleY: [1, 1.008, 1] }}
            style={{ originY: 0.5 } as React.CSSProperties}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />
          <rect x="40" y="100" width="70" height="66" rx="18" fill="url(#torsoFill)" opacity={0.5} />

          <motion.ellipse
            cx="75" cy="124" rx="20" ry="18" fill="#3b82f6" opacity={0.05}
            animate={{ opacity: [0.02, 0.08, 0.02], scale: [1, 1.06, 1] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          />

          <rect x="61" y="114" width="28" height="16" rx="6" fill="#1a1a1a" stroke="#333333" strokeWidth="1" />

          <motion.path
            d="M65 122 L68 122 L70 117 L72 129 L74 117 L76 124 L79 122"
            stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.55}
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />

          <motion.circle
            cx="75" cy="146" r="4" fill="#3b82f6" opacity={0.4}
            animate={{ opacity: [0.2, 0.7, 0.2], scale: [1, 1.2, 1] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.circle
            cx="75" cy="146" r="7" fill="#3b82f6" opacity={0.06}
            animate={{ scale: [1, 1.6, 1] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          />

          <line x1="44"  y1="106" x2="30"  y2="110" stroke="#333333" strokeWidth="1.5" opacity={0.4} />
          <line x1="106" y1="106" x2="120" y2="110" stroke="#333333" strokeWidth="1.5" opacity={0.4} />
        </svg>

        <motion.div className="absolute -top-5 -right-4 w-3 h-3 rounded-full bg-blue-500/30"
          animate={{ y: [-4, 8, -4], opacity: [0.15, 0.5, 0.15] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }} />
        <motion.div className="absolute -bottom-3 -left-5 w-2.5 h-2.5 rounded-full bg-blue-400/30"
          animate={{ y: [4, -6, 4], opacity: [0.1, 0.4, 0.1] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.5 }} />
        <motion.div className="absolute top-1/3 -right-6 w-2 h-2 rounded-full bg-blue-500/25"
          animate={{ x: [0, 5, 0], opacity: [0.1, 0.35, 0.1] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }} />
        <motion.div className="absolute top-2/3 -left-5 w-1.5 h-1.5 rounded-full bg-blue-400/25"
          animate={{ x: [0, -4, 0], opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut", delay: 2 }} />
        <motion.div className="absolute bottom-1/3 -right-3 w-2 h-2 rounded-full bg-blue-500/25"
          animate={{ y: [0, -5, 0], opacity: [0.1, 0.35, 0.1] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: 0.8 }} />
      </motion.div>
    </div>
  );
}

function StaticRobot() {
  return (
    <div className="flex items-center justify-center">
      <svg width="130" height="155" viewBox="0 0 150 180" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="hgs" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#1a1a1a" stopOpacity="1" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="tgs" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#1a1a1a" stopOpacity="1" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </linearGradient>
        </defs>
        <ellipse cx="75" cy="48" rx="37" ry="41" fill="#111111" stroke="#333333" strokeWidth="1.5" />
        <ellipse cx="75" cy="48" rx="37" ry="41" fill="url(#hgs)" opacity={0.6} />
        <ellipse cx="62" cy="45" rx="9"  ry="10" fill="#3b82f6" />
        <ellipse cx="62" cy="45" rx="7"  ry="8"  fill="#2563eb" />
        <ellipse cx="88" cy="45" rx="9"  ry="10" fill="#3b82f6" />
        <ellipse cx="88" cy="45" rx="7"  ry="8"  fill="#2563eb" />
        <path d="M62 66 C68 70, 82 70, 88 66" stroke="#3b82f6" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity={0.3} />
        <rect x="68" y="86" width="14" height="14" rx="4" fill="#1a1a1a" stroke="#333333" strokeWidth="1" />
        <rect x="40" y="100" width="70" height="66" rx="18" fill="#111111" stroke="#333333" strokeWidth="1.5" />
        <rect x="40" y="100" width="70" height="66" rx="18" fill="url(#tgs)" opacity={0.5} />
        <rect x="61" y="114" width="28" height="16" rx="6" fill="#1a1a1a" stroke="#333333" strokeWidth="1" />
        <path d="M65 122 L68 122 L70 117 L72 129 L74 117 L76 124 L79 122" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.6} />
        <circle cx="75" cy="146" r="4" fill="#3b82f6" opacity={0.5} />
      </svg>
    </div>
  );
}
