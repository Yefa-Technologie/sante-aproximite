"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const ACCENTS = {
  blue: "from-[#2563eb] to-[#1d4ed8]",
  green: "from-[#16a34a] to-[#15803d]",
  red: "from-[#dc2626] to-[#b91c1c]",
  amber: "from-[#f59e0b] to-[#d97706]",
  orange: "from-[#f97316] to-[#ea580c]",
  teal: "from-[#0d9488] to-[#0f766e]",
  purple: "from-[#7c3aed] to-[#6d28d9]",
  slate: "from-[#475569] to-[#334155]",
} as const;

export function KpiCard({
  icon: Icon,
  tag,
  value,
  sub,
  detail,
  accent = "blue",
  onClick,
  action,
}: {
  icon: LucideIcon;
  tag: string;
  value: React.ReactNode;
  sub: string;
  detail?: React.ReactNode;
  accent?: keyof typeof ACCENTS;
  onClick?: () => void;
  action?: React.ReactNode;
}) {
  const label = tag.charAt(0) + tag.slice(1).toLowerCase();
  return (
    <div
      onClick={onClick}
      className={cn(
        "flex items-center gap-4 rounded-xl bg-gradient-to-br p-5 text-white shadow-sm transition-transform",
        ACCENTS[accent],
        onClick && "cursor-pointer hover:-translate-y-0.5 hover:shadow-lg"
      )}
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/20">
        <Icon className="h-6 w-6" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-3xl font-black leading-tight">{value}</div>
        <p className="text-sm font-bold">{label}</p>
        <p className="text-xs text-white/85">{sub}</p>
        {action ? <div className="mt-1.5">{action}</div> : null}
        {detail ? <p className="mt-1 text-xs text-white/75">{detail}</p> : null}
      </div>
    </div>
  );
}
