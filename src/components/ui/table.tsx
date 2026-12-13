import * as React from "react";
import { cn } from "@/lib/utils/cn";

export function EnterpriseTable({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-x-auto">
      <table className={cn("w-full text-xs border-collapse", className)}>
        {children}
      </table>
    </div>
  );
}

export function EnterpriseTableHead({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <thead className="sticky top-0 z-10 border-b border-[#E5E7EB] bg-[#F8FAFC]/95 backdrop-blur-xs text-left text-[10.5px] font-semibold uppercase tracking-[0.03em] text-[#64748B]">
      {children}
    </thead>
  );
}

export function EnterpriseTableRow({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cn(
        "border-b border-[#E5E7EB]/70 last:border-b-0 transition-colors hover:bg-[#EFF6FF]/35",
        className
      )}
      {...props}
    >
      {children}
    </tr>
  );
}
