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
        "flex min-h-[96px] w-full rounded-[8px] border-2 border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[15px] font-medium text-[#1E293B] placeholder:text-[#64748B] transition-all duration-200 focus-visible:outline-none focus-visible:border-[#8B5CF6] focus-visible:shadow-[4px_4px_0_#8B5CF6] disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#64748B]",
        className
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";
