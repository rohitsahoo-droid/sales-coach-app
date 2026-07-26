"use client";

import { cn } from "@/lib/utils";
import type { IconProps as PhosphorIconProps } from "@phosphor-icons/react";

export type IconSize = "xs" | "sm" | "md" | "lg";

const SIZE_MAP: Record<IconSize, number> = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
};

interface IconWrapperProps extends Omit<PhosphorIconProps, "size"> {
  icon: React.ComponentType<PhosphorIconProps>;
  size?: IconSize;
  className?: string;
  weight?: PhosphorIconProps["weight"];
}

export function Icon({
  icon: IconComponent,
  size = "sm",
  weight = "regular",
  className,
  ...props
}: IconWrapperProps) {
  return (
    <IconComponent
      size={SIZE_MAP[size]}
      weight={weight}
      className={cn("shrink-0", className)}
      aria-hidden
      {...props}
    />
  );
}
