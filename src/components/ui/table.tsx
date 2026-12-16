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
    <thead className="sticky top-0 z-10 border-b border-hairline bg-subtle/95 backdrop-blur-xs text-left text-[10.5px] font-semibold uppercase tracking-[0.04em] text-muted">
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
        "border-b border-hairline/75 last:border-b-0 transition-colors hover:bg-subtle/65",
        className
      )}
      {...props}
    >
      {children}
    </tr>
  );
}
