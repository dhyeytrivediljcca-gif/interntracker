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
        "flex h-11 sm:h-9 w-full rounded-lg border border-hairline bg-surface px-2.5 py-1.5 text-xs sm:text-[13px] text-ink shadow-[inset_0_1px_2px_rgba(9,9,11,0.025)] placeholder:text-dim transition-[border-color,box-shadow,background-color] duration-150 hover:border-hairline-strong focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#2563EB]/20 focus-visible:border-[#2563EB] disabled:cursor-not-allowed disabled:bg-subtle disabled:text-muted disabled:hover:border-hairline",
        className
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";
