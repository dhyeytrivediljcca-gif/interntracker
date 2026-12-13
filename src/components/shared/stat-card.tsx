import type { LucideIcon } from "lucide-react";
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
    default: "bg-[#F8FAFC] text-[#475569] border-[#E5E7EB]",
    blue: "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]/70",
    green: "bg-[#ECFDF5] text-[#16A36A] border-[#BBF7D0]/70",
    red: "bg-[#FEF2F2] text-[#DC3545] border-[#FECACA]/70",
  }[tone];

  const accentBar = {
    default: "bg-[#E5E7EB]",
    blue: "bg-[#2563EB]",
    green: "bg-[#16A36A]",
    red: "bg-[#DC3545]",
  }[tone];

  return (
    <div className="group relative overflow-hidden rounded-xl border border-[#E5E7EB] bg-white p-3.5 sm:p-4 shadow-[0_1px_2px_rgba(23,32,51,0.04),0_4px_12px_-4px_rgba(23,32,51,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_2px_6px_rgba(23,32,51,0.05),0_12px_24px_-8px_rgba(37,99,235,0.09)]">
      <div
        aria-hidden="true"
        className={cn("absolute inset-x-0 top-0 h-[2px] opacity-80", accentBar)}
      />
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#64748B] truncate">
            {label}
          </p>
          <p className="mt-1 text-xl font-semibold tracking-[-0.02em] text-[#172033] tabular-nums">
            {value}
          </p>
        </div>
        {Icon ? (
          <div
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-transform duration-200 group-hover:scale-105",
              iconToneClasses
            )}
          >
            <Icon className="h-3.5 w-3.5" />
          </div>
        ) : null}
      </div>
      {hint ? (
        <p className="mt-1.5 text-[11px] text-[#64748B] truncate">{hint}</p>
      ) : null}
    </div>
  );
}
