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
          "flex h-12 sm:h-11 w-full appearance-none rounded-[8px] border-2 border-[#CBD5E1] bg-white pl-3.5 pr-10 py-2 text-[15px] font-medium text-[#1E293B] transition-all duration-200 focus-visible:outline-none focus-visible:border-[#8B5CF6] focus-visible:shadow-[4px_4px_0_#8B5CF6] disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#64748B]",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        strokeWidth={2.5}
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1E293B]"
      />
    </div>
  );
});
Select.displayName = "Select";
