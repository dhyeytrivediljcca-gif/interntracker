import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-[13px] font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.985] cursor-pointer select-none",
  {
    variants: {
      variant: {
        default:
          "bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-[0_1px_2px_rgba(37,99,235,0.28),inset_0_1px_0_rgba(255,255,255,0.16)]",
        destructive:
          "bg-[#DC3545] text-white hover:bg-[#B91C1C] shadow-[0_1px_2px_rgba(220,53,69,0.28),inset_0_1px_0_rgba(255,255,255,0.14)]",
        success:
          "bg-[#16A36A] text-white hover:bg-[#15803D] shadow-[0_1px_2px_rgba(22,163,106,0.25),inset_0_1px_0_rgba(255,255,255,0.14)]",
        outline:
          "border border-[#E5E7EB] bg-white text-[#172033] hover:bg-[#F8FAFC] hover:border-[#CBD5E1] shadow-[0_1px_2px_rgba(23,32,51,0.03)]",
        secondary:
          "bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]/70 hover:bg-[#DBEAFE]/70",
        ghost: "text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172033]",
        link: "text-[#2563EB] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-3.5 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-10 rounded-lg px-5 text-[13px]",
        icon: "h-9 w-9",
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
