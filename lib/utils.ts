import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export function gradeFromScore(score: number): string {
  const normalized = Math.max(0, Math.min(100, Math.round(Number.isFinite(score) ? score : 0)));
  if (normalized >= 97) return "A+";
  if (normalized >= 93) return "A";
  if (normalized >= 90) return "A-";
  if (normalized >= 87) return "B+";
  if (normalized >= 83) return "B";
  if (normalized >= 80) return "B-";
  if (normalized >= 77) return "C+";
  if (normalized >= 73) return "C";
  if (normalized >= 70) return "C-";
  if (normalized >= 67) return "D+";
  if (normalized >= 63) return "D";
  if (normalized >= 60) return "D-";
  return "F";
}
