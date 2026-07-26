"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { X, Play } from "lucide-react";

export function DemoModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("open-demo", handler);
    return () => window.removeEventListener("open-demo", handler);
  }, []);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <motion.div
            className="relative w-full max-w-4xl rounded-3xl overflow-hidden"
            style={{
              background: "#0F172A",
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "0 32px 96px rgba(0,0,0,0.4)",
            }}
            initial={{ opacity: 0, scale: 0.93, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {/* Top bar */}
            <div className="flex items-center justify-between px-6 py-4">
              <span className="text-sm font-semibold text-white/80">AI Sales Coach — Live Demo</span>
              <button
                onClick={() => setOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 transition-colors"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>

            {/* Video placeholder */}
            <div className="relative aspect-video bg-gradient-to-br from-[#1A2E2A] to-[#0F2A2C] flex items-center justify-center">
              {/* Dashboard mockup grid */}
              <div className="absolute inset-0 opacity-[0.04]" style={{
                backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.3) 1px, transparent 0)",
                backgroundSize: "24px 24px",
              }} />
              <div className="relative flex flex-col items-center gap-4">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105"
                  style={{ background: "rgba(14,107,76,0.8)", boxShadow: "0 0 40px rgba(14,107,76,0.3)" }}
                >
                  <Play className="w-6 h-6 text-white ml-0.5" fill="white" />
                </div>
                <p className="text-white/40 text-xs font-medium tracking-wider uppercase">Product Tour</p>
              </div>
              {/* Decorative waveform */}
              <div className="absolute bottom-6 left-6 right-6 flex items-end gap-[2px] opacity-20">
                {[3,5,7,4,8,6,9,5,7,4,6,8,5,9,6,7,4,8,5,6].map((h,i) => (
                  <div key={i} className="flex-1 rounded-full" style={{ height: `${h*2}px`, background: "#22C55E" }} />
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
