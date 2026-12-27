import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export const PLAYFUL_PRIMARY_CTA_CLASSES =
  "group inline-flex min-h-10 sm:min-h-9.5 items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-[#1E293B] bg-[#7C3AED] px-4 py-1.5 font-heading text-[13.5px] font-bold text-white shadow-[2px_2px_0_#1E293B] sm:shadow-[3px_3px_0_#1E293B] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:bg-[#6D28D9] sm:hover:-translate-x-0.5 sm:hover:-translate-y-0.5 sm:hover:shadow-[5px_5px_0_#1E293B] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0_#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFDF5]";

export const PLAYFUL_SECONDARY_CTA_CLASSES =
  "group inline-flex min-h-10 sm:min-h-9.5 items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-[#1E293B] bg-transparent px-4 py-1.5 font-heading text-[13.5px] font-bold text-[#1E293B] shadow-[2px_2px_0_#1E293B] sm:shadow-[3px_3px_0_#1E293B] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:bg-[#FBBF24] hover:text-[#1E293B] sm:hover:-translate-x-0.5 sm:hover:-translate-y-0.5 sm:hover:shadow-[5px_5px_0_#1E293B] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0_#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFDF5]";

export function ButtonArrowCircle({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#1E293B] bg-white text-[#1E293B] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:translate-x-0.5",
        className
      )}
    >
      <ArrowRight className="h-3 w-3" strokeWidth={2.5} />
    </span>
  );
}

const buttonVariants = cva(
  "group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-heading text-[14px] font-bold transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFDF5] disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none",
  {
    variants: {
      variant: {
        default:
          "border-2 border-[#1E293B] bg-[#7C3AED] text-white shadow-[2px_2px_0_#1E293B] sm:shadow-[4px_4px_0_#1E293B] hover:bg-[#6D28D9] sm:hover:-translate-x-0.5 sm:hover:-translate-y-0.5 sm:hover:shadow-[6px_6px_0_#1E293B] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0_#1E293B]",
        destructive:
          "border-2 border-[#1E293B] bg-[#E11D48] text-white shadow-[2px_2px_0_#1E293B] sm:shadow-[4px_4px_0_#1E293B] hover:bg-[#BE123C] sm:hover:-translate-x-0.5 sm:hover:-translate-y-0.5 sm:hover:shadow-[6px_6px_0_#1E293B] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0_#1E293B]",
        success:
          "border-2 border-[#1E293B] bg-[#34D399] text-[#1E293B] shadow-[2px_2px_0_#1E293B] sm:shadow-[4px_4px_0_#1E293B] hover:bg-[#10B981] sm:hover:-translate-x-0.5 sm:hover:-translate-y-0.5 sm:hover:shadow-[6px_6px_0_#1E293B] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0_#1E293B]",
        outline:
          "border-2 border-[#1E293B] bg-transparent text-[#1E293B] shadow-[2px_2px_0_#1E293B] sm:shadow-[4px_4px_0_#1E293B] hover:bg-[#FBBF24] hover:text-[#1E293B] sm:hover:-translate-x-0.5 sm:hover:-translate-y-0.5 sm:hover:shadow-[6px_6px_0_#1E293B] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0_#1E293B]",
        secondary:
          "border-2 border-[#1E293B] bg-transparent text-[#1E293B] shadow-[2px_2px_0_#1E293B] sm:shadow-[4px_4px_0_#1E293B] hover:bg-[#FBBF24] hover:text-[#1E293B] sm:hover:-translate-x-0.5 sm:hover:-translate-y-0.5 sm:hover:shadow-[6px_6px_0_#1E293B] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0_#1E293B]",
        ghost:
          "border-2 border-transparent text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E293B]",
        link: "text-[#7C3AED] underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-12 sm:min-h-10 px-5 py-2",
        sm: "min-h-12 sm:min-h-9 rounded-full px-4 text-[13px]",
        lg: "min-h-12 px-6 py-2.5 text-[15px]",
        icon: "h-12 w-12 sm:h-10 sm:w-10 p-0",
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
    VariantProps<typeof buttonVariants> {
  withArrow?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, withArrow = false, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        <span className="inline-flex items-center justify-center gap-2">
          {children}
        </span>
        {withArrow ? <ButtonArrowCircle /> : null}
      </button>
    );
  }
);
Button.displayName = "Button";
