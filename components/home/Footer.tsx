"use client";

import { Zap } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative px-4 sm:px-6 lg:px-8 py-10 border-t border-zinc-900 overflow-hidden">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg" style={{ background: "#3b82f6" }}>
            <Zap className="w-3.5 h-3.5 text-white" fill="white" />
          </div>
          <span className="text-[14px] font-bold text-white">
            Sales<span style={{ color: "#3b82f6" }}>Coach</span> AI
          </span>
        </div>

        <p className="text-[12.5px] text-zinc-600">
          &copy; {new Date().getFullYear()} SalesCoach AI. All rights reserved.
        </p>

        <div className="flex items-center gap-5">
          {["Privacy", "Terms", "Contact"].map((item) => (
            <a key={item} href="#" className="text-[12.5px] text-zinc-500 hover:text-white transition-colors">
              {item}
            </a>
          ))}
        </div>
      </div>

      <div className="flex justify-center items-center py-10 opacity-[0.03] pointer-events-none absolute bottom-0 left-0 right-0">
        <h1 className="text-[15vw] leading-none font-bold tracking-tighter select-none text-stroke">
          SALESCOACH
        </h1>
      </div>
    </footer>
  );
}
