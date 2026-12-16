import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => {
  return (
    <div className="relative w-full">
      <select
        ref={ref}
        className={cn(
          "flex h-11 sm:h-9 w-full appearance-none rounded-lg border border-hairline bg-surface pl-2.5 pr-7 py-1.5 text-xs sm:text-[13px] text-ink shadow-[inset_0_1px_2px_rgba(9,9,11,0.025)] transition-[border-color,box-shadow,background-color] duration-150 hover:border-hairline-strong focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#2563EB]/20 focus-visible:border-[#2563EB] disabled:cursor-not-allowed disabled:bg-subtle disabled:text-muted",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
      />
    </div>
  );
});
Select.displayName = "Select";
