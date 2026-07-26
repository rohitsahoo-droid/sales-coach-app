"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  return mounted;
}

export function Background() {
  const mounted = useMounted();
  const reduced = useReducedMotion();

  if (!mounted || reduced) {
    return (
      <div className="fixed inset-0 pointer-events-none" aria-hidden>
        <div className="absolute inset-0 bg-gradient-to-b from-[#000510] to-black" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-gradient-to-b from-[#000510] to-black" />

      {/* Stars */}
      <div className="absolute top-0 left-0 w-[1px] h-[1px] bg-transparent stars-1 animate-[animStar_50s_linear_infinite]" />
      <div className="absolute top-0 left-0 w-[2px] h-[2px] bg-transparent stars-2 animate-[animStar_80s_linear_infinite]" />

      {/* Center glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full blur-[120px]"
        style={{ background: "rgba(59, 130, 246, 0.06)" }}
      />

      {/* Grid overlay */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          maskImage: "radial-gradient(circle at center, black 40%, transparent 80%)",
          WebkitMaskImage: "radial-gradient(circle at center, black 40%, transparent 80%)",
        }}
      />

      {/* Animated blue glow top */}
      <motion.div
        className="absolute top-[-5%] left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full"
        style={{ background: "radial-gradient(ellipse at center, rgba(59,130,246,0.08) 0%, transparent 55%)" }}
        animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Secondary blue glow right */}
      <motion.div
        className="absolute top-[15%] right-[6%] w-[400px] h-[400px] rounded-full"
        style={{ background: "radial-gradient(circle at center, rgba(59,130,246,0.04) 0%, transparent 55%)" }}
        animate={{ x: [0, 20, -8, 0], y: [0, -15, 10, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Blue glow bottom-left */}
      <motion.div
        className="absolute bottom-[18%] left-[4%] w-[380px] h-[380px] rounded-full"
        style={{ background: "radial-gradient(circle at center, rgba(59,130,246,0.03) 0%, transparent 55%)" }}
        animate={{ x: [0, -12, 18, 0], y: [0, 18, -14, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}
