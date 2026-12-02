import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-5 flex flex-wrap items-start justify-between gap-4", className)}>
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center text-slate-800">
          <Icon className="h-8 w-8" strokeWidth={1.6} />
        </div>
        <div>
          <h1 className="text-2xl font-black text-slate-900">{title}</h1>
          {subtitle ? <p className="text-sm font-medium text-[#0e7a3c]">{subtitle}</p> : null}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-slate-500">Situation au {new Intl.DateTimeFormat("fr-FR").format(new Date())}</span>
        {action}
      </div>
    </div>
  );
}
