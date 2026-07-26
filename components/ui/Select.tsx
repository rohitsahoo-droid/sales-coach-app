"use client";

import { cn } from "@/lib/utils";
import { CaretDown } from "@phosphor-icons/react";
import { forwardRef, SelectHTMLAttributes } from "react";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <div className="relative">
      <select
        ref={ref}
        className={cn(
          "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 pr-10 text-sm text-white appearance-none",
          "transition-all duration-200 cursor-pointer",
          "hover:border-primary/30 hover:bg-white/10",
          "focus-visible:outline-none focus-visible:border-primary/50 focus-visible:ring-2 focus-visible:ring-primary/15",
          "disabled:opacity-50 disabled:pointer-events-none",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <CaretDown
        size={16}
        weight="bold"
        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
      />
    </div>
  )
);
Select.displayName = "Select";
