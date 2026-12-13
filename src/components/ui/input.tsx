import * as React from "react";
import { cn } from "@/lib/utils/cn";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-9 w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs sm:text-[13px] text-[#172033] shadow-[inset_0_1px_2px_rgba(23,32,51,0.025)] placeholder:text-[#94A3B8] transition-all duration-150 hover:border-[#CBD5E1] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#2563EB]/15 focus-visible:border-[#2563EB] disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:text-[#64748B] disabled:hover:border-[#E5E7EB]",
        className
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";
