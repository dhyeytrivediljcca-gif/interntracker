import * as React from "react";
import { cn } from "@/lib/utils/cn";

export const InputLabel = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => {
  return (
    <label
      ref={ref}
      className={cn(
        "block font-heading text-[11px] font-bold uppercase tracking-[0.08em] text-[#1E293B] mb-1.5",
        className
      )}
      {...props}
    />
  );
});
InputLabel.displayName = "InputLabel";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-12 sm:h-11 w-full rounded-[8px] border-2 border-[#CBD5E1] bg-white px-3.5 py-2 text-[15px] font-medium text-[#1E293B] placeholder:text-[#64748B] transition-all duration-200 focus-visible:outline-none focus-visible:border-[#8B5CF6] focus-visible:shadow-[4px_4px_0_#8B5CF6] disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#64748B]",
        className
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";
