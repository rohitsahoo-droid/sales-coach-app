"use client";

import { Card, CardBody } from "@/components/ui/card";
import { motion, useReducedMotion } from "motion/react";
import { TrendUp, Microphone, ChartBar, Target, ShieldCheck } from "@phosphor-icons/react";
import { Icon } from "@/components/ui/Icon";

interface PerformanceData {
  avgScore: number;
  completedCalls: number;
  discoveryScore: number;
  closingScore: number;
  confidence: number;
}

export function PerformanceCards({ data }: { data: PerformanceData }) {
  const reduced = useReducedMotion();

  const cards = [
    {
      label: "Average Score",
      value: data.avgScore,
      suffix: "",
      icon: ChartBar,
      color: data.avgScore >= 70 ? "text-success" : data.avgScore >= 50 ? "text-primary" : "text-warning",
      bg: data.avgScore >= 70 ? "bg-success-soft" : data.avgScore >= 50 ? "bg-primary-soft" : "bg-warning-soft",
    },
    {
      label: "Calls Completed",
      value: data.completedCalls,
      suffix: "",
      icon: Microphone,
      color: "text-primary",
      bg: "bg-primary-soft",
    },
    {
      label: "Discovery",
      value: data.discoveryScore,
      suffix: "",
      icon: Target,
      color: "text-accent",
      bg: "bg-accent-soft",
    },
    {
      label: "Closing",
      value: data.closingScore,
      suffix: "",
      icon: ShieldCheck,
      color: data.closingScore >= 70 ? "text-success" : "text-warning",
      bg: data.closingScore >= 70 ? "bg-success-soft" : "bg-warning-soft",
    },
  ];

  const animProps = reduced ? {} : {
    initial: { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <motion.div
          key={i}
          {...animProps}
          transition={{ duration: 0.4, delay: i * 0.08 }}
        >
          <Card>
            <CardBody>
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-9 h-9 rounded-xl ${card.bg} flex items-center justify-center`}>
                  <Icon icon={card.icon} size="sm" className={card.color} weight="fill" />
                </div>
              </div>
              <p className="text-xs text-text-muted mb-1 font-medium">{card.label}</p>
              <div className="flex items-baseline gap-1">
                <motion.span
                  className="text-2xl font-semibold text-text-primary tabular"
                  initial={reduced ? false : { opacity: 0 }}
                  whileInView={reduced ? undefined : { opacity: 1 }}
                  viewport={{ once: true }}
                >
                  {card.value}
                </motion.span>
                {card.suffix && (
                  <span className="text-sm text-text-muted">{card.suffix}</span>
                )}
              </div>
            </CardBody>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
