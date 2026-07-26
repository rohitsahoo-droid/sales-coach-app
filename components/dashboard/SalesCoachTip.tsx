"use client";

import { Card, CardBody } from "@/components/ui/card";
import { Lightbulb, ArrowRight } from "@phosphor-icons/react";
import { Icon } from "@/components/ui/Icon";
import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

const TIPS = [
  "Instead of pitching immediately, ask one discovery question first.",
  "Use the customer's name during the conversation to build rapport.",
  "When facing an objection, validate it before responding.",
  "Silence is powerful — pause 2 seconds after the customer finishes speaking.",
  "Ask 'What does success look like for you?' early in the call.",
  "Mirror the customer's communication style to build trust faster.",
  "Never interrupt — let the customer finish their thought completely.",
  "Use 'help me understand' instead of 'why' to sound less confrontational.",
  "Summarize the customer's pain point before offering your solution.",
  "End every call with a clear, specific next step.",
  "Talk less, listen more — aim for 40% talk time.",
  "Probe on stated pain points with 'Tell me more about that.'",
  "Use stories instead of features to make your value tangible.",
  "If the customer goes silent, let them speak first.",
  "Prepare 3 open-ended questions before every discovery call.",
];

export function SalesCoachTip() {
  const [tip, setTip] = useState(TIPS[0]);
  const [key, setKey] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const idx = Math.floor(Math.random() * TIPS.length);
    setTip(TIPS[idx]);
    setKey((k) => k + 1);
  }, []);

  const refreshTip = () => {
    const idx = Math.floor(Math.random() * TIPS.length);
    setTip(TIPS[idx]);
    setKey((k) => k + 1);
  };

  return (
    <Card className="bg-gradient-to-r from-primary-soft/50 to-accent-soft/30 border-primary/10">
      <CardBody>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary-soft border border-primary/20 flex items-center justify-center shrink-0">
            <Icon icon={Lightbulb} size="sm" className="text-primary" weight="fill" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1.5">
              Today's Coaching Tip
            </p>
            <AnimatePresence mode="wait">
              <motion.p
                key={key}
                initial={reduced ? {} : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="text-sm text-text-primary leading-relaxed"
              >
                {tip}
              </motion.p>
            </AnimatePresence>
          </div>
          <button
            onClick={refreshTip}
            className="shrink-0 w-7 h-7 rounded-lg hover:bg-primary/10 flex items-center justify-center transition-colors"
            title="New tip"
          >
            <Icon icon={ArrowRight} size="xs" className="text-primary" />
          </button>
        </div>
      </CardBody>
    </Card>
  );
}
