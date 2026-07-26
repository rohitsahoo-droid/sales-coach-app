"use client";

import { useRouter } from "next/navigation";
import { Zap, ChevronDown } from "lucide-react";

export function Navbar() {
  const router = useRouter();

  const handleScroll = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="fixed top-0 left-0 w-full z-50 pt-6 px-4">
      <nav className="max-w-5xl mx-auto flex items-center justify-between bg-black/60 backdrop-blur-xl border border-white/10 rounded-full px-6 py-3 shadow-2xl">
        <div className="flex items-center gap-2">
          <div
            className="flex items-center justify-center w-8 h-8 rounded-lg"
            style={{ background: "#3b82f6" }}
          >
            <Zap className="w-4 h-4 text-white" fill="white" />
          </div>
          <span className="text-[15px] font-bold tracking-tight text-white">
            Sales<span style={{ color: "#3b82f6" }}>Coach</span> AI
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-8">
          <a href="#features" onClick={handleScroll("features")} className="text-[13.5px] font-medium text-zinc-400 hover:text-white transition-colors">
            Features
          </a>
          <a href="#how-it-works" onClick={handleScroll("how-it-works")} className="text-[13.5px] font-medium text-zinc-400 hover:text-white transition-colors">
            How It Works
          </a>
          <a href="#pricing" onClick={handleScroll("pricing")} className="text-[13.5px] font-medium text-zinc-400 hover:text-white transition-colors">
            Pricing
          </a>
          <div className="relative group">
            <button className="flex items-center gap-1 text-[13.5px] font-medium text-zinc-400 hover:text-white transition-colors">
              Resources
              <ChevronDown className="w-3.5 h-3.5 transition-transform duration-200 group-hover:rotate-180" />
            </button>
            <div
              className="absolute top-full left-1/2 -translate-x-1/2 mt-3 min-w-[220px] rounded-lg bg-zinc-900 border border-white/10 shadow-xl p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50"
            >
              <a href="#" className="block rounded-lg px-4 py-2.5 hover:bg-white/5 transition-colors">
                <p className="text-[13px] font-medium text-white">Blog</p>
                <p className="text-[11px] text-zinc-500">Sales strategies and updates</p>
              </a>
              <a href="#" className="block rounded-lg px-4 py-2.5 hover:bg-white/5 transition-colors">
                <p className="text-[13px] font-medium text-white">Case Studies</p>
                <p className="text-[11px] text-zinc-500">Success stories from top teams</p>
              </a>
              <a href="#" className="block rounded-lg px-4 py-2.5 hover:bg-white/5 transition-colors">
                <p className="text-[13px] font-medium text-white">Help Center</p>
                <p className="text-[11px] text-zinc-500">Guides, FAQs, and support</p>
              </a>
              <a href="#" className="block rounded-lg px-4 py-2.5 hover:bg-white/5 transition-colors">
                <p className="text-[13px] font-medium text-white">Developer API</p>
                <p className="text-[11px] text-zinc-500">Build custom integrations</p>
              </a>
            </div>
          </div>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/call/new")}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[13.5px] font-semibold border border-white/10 text-zinc-300 hover:text-white hover:bg-white/5 transition-all"
          >
            Try Demo
          </button>
          <button
            onClick={() => router.push("/call/new")}
            className="group relative inline-flex items-center justify-center overflow-hidden rounded-full bg-white/5 px-5 py-2 transition-transform active:scale-95"
          >
            <span className="absolute inset-0 border border-white/10 rounded-full" />
            <span className="absolute inset-[-100%] animate-[spin_3s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,transparent_0%,transparent_75%,#3b82f6_100%)] opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="absolute inset-[1px] rounded-full bg-black" />
            <span className="relative z-10 text-[13.5px] font-semibold text-white">
              Get Started Free
            </span>
          </button>
        </div>
      </nav>
    </header>
  );
}
