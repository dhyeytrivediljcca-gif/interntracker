import * as React from "react";
import { cn } from "@/lib/utils/cn";

export function PageHeader({
  title,
  description,
  badge,
  actions,
  backLink,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  backLink?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
        className
      )}
    >
      <div className="space-y-1 min-w-0">
        {backLink ? <div>{backLink}</div> : null}
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[#172033] truncate">
            {title}
          </h1>
          {badge}
        </div>
        {description ? (
          <p className="text-xs text-[#64748B] leading-relaxed">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
