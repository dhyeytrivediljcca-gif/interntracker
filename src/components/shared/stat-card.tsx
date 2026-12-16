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
  const iconToneClasses = {
    default:
      "bg-subtle text-muted border-hairline",
    blue:
      "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]/80 dark:bg-[#2563EB]/15 dark:text-[#60A5FA] dark:border-[#3B82F6]/30",
    green:
      "bg-[#ECFDF5] text-[#16A36A] border-[#BBF7D0]/80 dark:bg-[#16A36A]/15 dark:text-[#4ADE80] dark:border-[#22C55E]/30",
    red:
      "bg-[#FEF2F2] text-[#DC3545] border-[#FECACA]/80 dark:bg-[#DC3545]/15 dark:text-[#F87171] dark:border-[#EF4444]/30",
  }[tone];

  const accentBar = {
    default: "bg-hairline",
    blue: "bg-[#2563EB]",
    green: "bg-[#16A36A]",
    red: "bg-[#DC3545]",
  }[tone];

  return (
    <div className="group relative overflow-hidden rounded-xl border border-hairline bg-surface p-4 shadow-[var(--shadow-card)] transition-[border-color,box-shadow,background-color] duration-200 hover:border-hairline-strong hover:shadow-[var(--shadow-card-hover)]">
      <div
        aria-hidden="true"
        className={cn("absolute inset-x-0 top-0 h-[1.5px] opacity-85", accentBar)}
      />
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-muted truncate">
            {label}
          </p>
          <p className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-ink tabular-nums">
            <MetricCounter value={value} />
          </p>
        </div>
        {Icon ? (
          <div
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors duration-200",
              iconToneClasses
            )}
          >
            <Icon className="h-3.5 w-3.5" />
          </div>
        ) : null}
      </div>
      {hint ? (
        <p className="mt-2 text-[11px] text-muted truncate">{hint}</p>
      ) : null}
    </div>
  );
}
