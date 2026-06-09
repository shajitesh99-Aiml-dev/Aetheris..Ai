import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatDate(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return "This Week";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export type BeastMode = "cfo" | "opportunity" | "doctor" | null;

export function getBeastColor(beast: BeastMode): string {
  switch (beast) {
    case "cfo": return "#7C3AED";
    case "opportunity": return "#2563EB";
    case "doctor": return "#059669";
    default: return "#6366F1";
  }
}

export function getBeastGradient(beast: BeastMode): string {
  switch (beast) {
    case "cfo": return "from-purple-600 via-violet-500 to-purple-800";
    case "opportunity": return "from-blue-600 via-blue-400 to-blue-800";
    case "doctor": return "from-emerald-600 via-green-400 to-emerald-800";
    default: return "from-indigo-600 via-purple-500 to-blue-600";
  }
}

export function getBeastName(beast: BeastMode): string {
  switch (beast) {
    case "cfo": return "CFO Beast";
    case "opportunity": return "Opportunity Beast";
    case "doctor": return "Doctor Beast";
    default: return "Aetheris";
  }
}

export function getBeastDescription(beast: BeastMode): string {
  switch (beast) {
    case "cfo": return "Personal Financial Intelligence Engine";
    case "opportunity": return "Income Growth & Career Engine";
    case "doctor": return "Human Capital Optimization Engine";
    default: return "AI Board of Directors For Your Life";
  }
}
