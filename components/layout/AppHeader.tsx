"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Microphone, ClockCounterClockwise } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import { motionSpring } from "@/components/motion/tokens";

interface AppHeaderProps {
  actions?: React.ReactNode;
  title?: string;
  subtitle?: string;
  eyebrow?: React.ReactNode;
  showNav?: boolean;
}

export function AppHeader({ actions, title, subtitle, eyebrow, showNav = true }: AppHeaderProps) {
  const pathname = usePathname();
  const reduced = useReducedMotion();

  const navActions = (
    <div className="flex items-center gap-2">
      {pathname !== "/history" && (
        <Link href="/history">
          <Button variant="secondary" size="sm">
            <Icon icon={ClockCounterClockwise} size="sm" />
            History
          </Button>
        </Link>
      )}
      {pathname !== "/call/new" && !pathname.startsWith("/call/") && (
        <Link href="/call/new">
          <Button size="sm">New roleplay</Button>
        </Link>
      )}
    </div>
  );

  const logo = (
    <Link href="/dashboard" className="flex items-center gap-3 group">
      <motion.div
        className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-glow"
        whileHover={reduced ? undefined : { scale: 1.05 }}
        whileTap={reduced ? undefined : { scale: 0.95 }}
        transition={motionSpring}
      >
        <Icon icon={Microphone} size="sm" className="text-white" weight="fill" />
      </motion.div>
      <div className="flex items-center gap-2">
        <span className="text-lg font-semibold text-text-primary tracking-tight">Sales Coach AI</span>
      </div>
    </Link>
  );

  if (title) {
    return (
      <header className="flex items-start justify-between gap-6 mb-8">
        <div className="space-y-1.5">
          {eyebrow && (
            <div className="text-xs font-semibold text-primary uppercase tracking-wider">
              {eyebrow}
            </div>
          )}
          <h1 className="text-2xl font-semibold text-text-primary tracking-tight">{title}</h1>
          {subtitle && <p className="text-sm text-text-secondary">{subtitle}</p>}
        </div>
        {actions ?? (showNav ? navActions : null)}
      </header>
    );
  }

  return (
    <header className={cn("flex items-center justify-between mb-8")}>
      {logo}
      {actions ?? (showNav ? navActions : null)}
    </header>
  );
}
