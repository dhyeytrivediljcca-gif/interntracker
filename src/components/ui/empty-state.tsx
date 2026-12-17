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
        "flex flex-col items-center justify-center rounded-[16px] border-2 border-dashed border-[#CBD5E1] bg-white px-5 py-10 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-[12px] border-2 border-[#1E293B] bg-[#FBBF24] text-[#1E293B] shadow-[2px_2px_0_#1E293B]">
        <Icon className="h-5 w-5" strokeWidth={2.5} />
      </div>
      <h4 className="font-heading text-[16px] font-bold text-[#1E293B]">
        {title}
      </h4>
      <p className="mt-1 max-w-md text-[13px] text-[#64748B] leading-relaxed">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
