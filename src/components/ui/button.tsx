import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:pointer-events-none disabled:opacity-50 active:scale-[0.99] cursor-pointer select-none",
  {
    variants: {
      variant: {
        default:
          "bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-[0_1px_2px_rgba(9,9,11,0.18),inset_0_1px_0_rgba(255,255,255,0.16)]",
        destructive:
          "bg-[#DC3545] text-white hover:bg-[#B91C1C] shadow-[0_1px_2px_rgba(9,9,11,0.18),inset_0_1px_0_rgba(255,255,255,0.14)]",
        success:
          "bg-[#16A36A] text-white hover:bg-[#15803D] shadow-[0_1px_2px_rgba(9,9,11,0.18),inset_0_1px_0_rgba(255,255,255,0.14)]",
        outline:
          "border border-hairline bg-surface text-ink hover:bg-subtle hover:border-hairline-strong shadow-[var(--shadow-card)]",
        secondary:
          "bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]/80 hover:bg-[#DBEAFE]/70 dark:bg-[#2563EB]/15 dark:text-[#60A5FA] dark:border-[#2563EB]/30 dark:hover:bg-[#2563EB]/25",
        ghost: "text-muted hover:bg-subtle hover:text-ink",
        link: "text-[#2563EB] dark:text-[#60A5FA] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 sm:h-9 px-3.5 py-2",
        sm: "h-9 sm:h-8 rounded-lg px-3 text-xs",
        lg: "h-11 sm:h-10 rounded-lg px-5 text-[13px]",
        icon: "h-11 w-11 sm:h-9 sm:w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
