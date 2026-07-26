import { cn } from "@/lib/utils";

export function Badge({ className, children, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-lg border border-white/10 px-2.5 py-0.5 text-xs font-semibold text-zinc-400 bg-white/5",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export function TagBadge({ className, tag }: { className?: string; tag: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border border-white/10 px-2 py-0.5 text-[11px] font-medium text-zinc-500 bg-white/5",
        className,
      )}
    >
      {tag}
    </span>
  );
}
