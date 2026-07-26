import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export function Button({ className, variant = "primary", size = "md", children, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30",
        variant === "primary" && "bg-blue-500 text-white hover:bg-blue-600 shadow-sm",
        variant === "secondary" && "bg-white/5 text-white border border-white/10 hover:bg-white/10 shadow-sm",
        variant === "ghost" && "bg-transparent text-zinc-500 hover:bg-white/5",
        variant === "danger" && "bg-red-500 text-white hover:bg-red-600 shadow-sm",
        size === "sm" && "h-9 px-4 text-sm",
        size === "md" && "h-11 px-6 text-base",
        size === "lg" && "h-13 px-8 text-lg",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
