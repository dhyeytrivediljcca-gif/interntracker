import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-[#CBD5E1] bg-white px-5 py-10 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]",
        className
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#BFDBFE]/60 bg-[#EFF6FF] text-[#2563EB]">
        <Icon className="h-5 w-5" />
      </div>
      <h4 className="text-sm font-semibold text-[#172033]">{title}</h4>
      <p className="mt-1 max-w-md text-xs text-[#64748B] leading-relaxed">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
