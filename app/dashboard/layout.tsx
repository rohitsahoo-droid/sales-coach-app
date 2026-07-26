"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { House, ClockCounterClockwise, ChartBar, Gear, Microphone } from "@phosphor-icons/react";

const SIDEBAR_ITEMS = [
  { label: "Overview", icon: House, href: "/dashboard" },
  { label: "History", icon: ClockCounterClockwise, href: "/dashboard/history" },
  { label: "Analytics", icon: ChartBar, href: "/dashboard/analytics" },
  { label: "Settings", icon: Gear, href: "/dashboard/settings" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-black">
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-full w-56 border-r z-30 bg-zinc-950 border-white/10">
        <Link href="/dashboard" className="flex items-center gap-2 px-5 h-16 border-b border-white/10">
          <div className="h-8 w-8 rounded-lg flex items-center justify-center bg-blue-500">
            <Microphone className="w-4 h-4 text-white" weight="fill" />
          </div>
          <span className="text-sm font-bold text-white">SalesCoach</span>
        </Link>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const IconComp = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-500/10 text-blue-400"
                    : "text-zinc-500 hover:bg-white/5 hover:text-zinc-200"
                }`}
              >
                <IconComp className="w-5 h-5" weight={active ? "fill" : "regular"} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/10">
          <div className="rounded-xl bg-white/5 border border-white/10 p-3">
            <p className="text-xs font-medium text-white">Need help?</p>
            <p className="text-[11px] mt-0.5 text-zinc-500">Check the docs or contact support.</p>
          </div>
        </div>
      </aside>
      <main className="flex-1 lg:ml-56 px-6 py-8 md:px-10 md:py-10 max-w-7xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
