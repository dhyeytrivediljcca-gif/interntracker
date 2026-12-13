import * as React from "react";
import { cn } from "@/lib/utils/cn";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[88px] w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs sm:text-[13px] text-[#172033] shadow-[inset_0_1px_2px_rgba(23,32,51,0.025)] placeholder:text-[#94A3B8] transition-all duration-150 hover:border-[#CBD5E1] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#2563EB]/15 focus-visible:border-[#2563EB] disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:text-[#64748B]",
        className
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";
