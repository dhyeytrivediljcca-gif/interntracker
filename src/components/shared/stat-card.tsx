import type { LucideIcon } from "lucide-react";
import { MetricCounter } from "@/components/shared/metric-counter";
import { cn } from "@/lib/utils/cn";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
  tone?: "default" | "blue" | "green" | "red";
}) {
  const iconShapeClasses = {
    default: "bg-[#FBBF24] text-[#1E293B]",
    blue: "bg-[#8B5CF6] text-white",
    green: "bg-[#34D399] text-[#1E293B]",
    red: "bg-[#F472B6] text-[#1E293B]",
  }[tone];

  return (
    <div className="rounded-[16px] border-2 border-[#1E293B] bg-white p-4 shadow-[2px_2px_0_#E2E8F0] sm:shadow-[4px_4px_0_#E2E8F0]">
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <p className="font-heading text-[11px] font-bold uppercase tracking-[0.06em] text-[#64748B] truncate">
            {label}
          </p>
          <p className="mt-1.5 font-heading text-2xl font-extrabold tracking-[-0.03em] text-[#1E293B] tabular-nums">
            <MetricCounter value={value} />
          </p>
        </div>
        {Icon ? (
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border-2 border-[#1E293B] shadow-[2px_2px_0_#1E293B]",
              iconShapeClasses
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={2.5} />
          </div>
        ) : null}
      </div>
      {hint ? (
        <p className="mt-2 text-[12px] font-medium text-[#64748B] truncate">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
