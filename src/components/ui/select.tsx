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
          "flex h-9 w-full appearance-none rounded-lg border border-[#E5E7EB] bg-white pl-2.5 pr-7 py-1.5 text-xs sm:text-[13px] text-[#172033] shadow-[inset_0_1px_2px_rgba(23,32,51,0.025)] transition-all duration-150 hover:border-[#CBD5E1] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#2563EB]/15 focus-visible:border-[#2563EB] disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:text-[#64748B]",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
      />
    </div>
  );
});
Select.displayName = "Select";
