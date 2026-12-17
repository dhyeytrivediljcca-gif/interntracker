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
    <div
      data-lenis-prevent
      className="relative overflow-x-auto overscroll-x-contain"
    >
      <table className={cn("w-full text-[13px] border-collapse", className)}>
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
    <thead className="sticky top-0 z-10 border-b-2 border-[#E2E8F0] bg-[#F1F5F9] text-left font-heading text-[11px] font-bold uppercase tracking-[0.06em] text-[#1E293B]">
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
        "border-b border-[#E2E8F0] last:border-b-0 transition-colors hover:bg-[#FFFDF5]",
        className
      )}
      {...props}
    >
      {children}
    </tr>
  );
}
