import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-xl bg-gradient-to-r from-surface-border/40 via-surface-border/60 to-surface-border/40 animate-shimmer bg-[length:400%_100%]",
        className
      )}
      aria-hidden
    />
  );
}
