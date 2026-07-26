"use client";

import { motion, useReducedMotion } from "motion/react";
import { motionEaseOut } from "./tokens";

export function PageTransition({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={motionEaseOut}
    >
      {children}
    </motion.div>
  );
}
