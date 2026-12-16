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
        "flex min-h-[88px] w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-xs sm:text-[13px] text-ink shadow-[inset_0_1px_2px_rgba(9,9,11,0.025)] placeholder:text-dim transition-[border-color,box-shadow,background-color] duration-150 hover:border-hairline-strong focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#2563EB]/20 focus-visible:border-[#2563EB] disabled:cursor-not-allowed disabled:bg-subtle disabled:text-muted",
        className
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";
