"use client";

import Link from "next/link";
import { Card, CardBody } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Microphone,
  ClockCounterClockwise,
  ChartBar,
  ChalkboardTeacher,
  Sparkle,
  ArrowRight,
} from "@phosphor-icons/react";
import { Icon } from "@/components/ui/Icon";
import { motion, useReducedMotion } from "motion/react";
import { motionSpring } from "@/components/motion/tokens";

const ACTIONS = [
  {
    label: "Start Roleplay",
    desc: "Practice with an AI prospect",
    icon: Microphone,
    href: "/call/new",
    color: "from-primary to-accent",
    primary: true,
  },
  {
    label: "View History",
    desc: "Review past sessions",
    icon: ClockCounterClockwise,
    href: "/history",
    color: "from-primary/80 to-primary/60",
    primary: false,
  },
  {
    label: "View Reports",
    desc: "Check your progress",
    icon: ChartBar,
    href: "/history",
    color: "from-accent to-primary/70",
    primary: false,
  },
  {
    label: "Practice Objections",
    desc: "Handle tough scenarios",
    icon: ChalkboardTeacher,
    href: "/call/new",
    color: "from-primary/60 to-accent/70",
    primary: false,
  },
];

export function QuickActions() {
  const reduced = useReducedMotion();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {ACTIONS.map((action, i) => (
        <Link key={i} href={action.href}>
          <motion.div
            whileHover={reduced ? undefined : { y: -3, boxShadow: "0 8px 24px rgba(59,130,246,0.12)" }}
            whileTap={reduced ? undefined : { scale: 0.98 }}
            transition={motionSpring}
          >
            <Card
              hover={false}
              className={`h-full cursor-pointer ${action.primary ? "bg-gradient-to-br " + action.color + " text-white border-transparent" : ""}`}
            >
              <CardBody>
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${action.primary ? "bg-white/20" : "bg-primary-soft border border-primary/20"}`}>
                    <Icon icon={action.icon} size="sm" className={action.primary ? "text-white" : "text-primary"} weight="fill" />
                  </div>
                  {action.primary && (
                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                      <Icon icon={ArrowRight} size="xs" className="text-white" weight="bold" />
                    </div>
                  )}
                </div>
                <p className={`text-sm font-semibold mb-0.5 ${action.primary ? "text-white" : "text-text-primary"}`}>
                  {action.label}
                </p>
                <p className={`text-xs ${action.primary ? "text-white/70" : "text-text-muted"}`}>
                  {action.desc}
                </p>
              </CardBody>
            </Card>
          </motion.div>
        </Link>
      ))}
    </div>
  );
}
