import * as React from "react";
import { cn } from "@/lib/utils/cn";

export type StickerTone = "violet" | "pink" | "amber" | "mint";

const STICKER_BADGE_COLORS: Record<StickerTone, string> = {
  violet: "bg-[#8B5CF6] text-white",
  pink: "bg-[#F472B6] text-[#1E293B]",
  amber: "bg-[#FBBF24] text-[#1E293B]",
  mint: "bg-[#34D399] text-[#1E293B]",
};

export function Card({
  className,
  interactive = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  interactive?: boolean;
  glass?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-[16px] border-2 border-[#E2E8F0] bg-white shadow-[2px_2px_0_#E2E8F0] sm:shadow-[4px_4px_0_#E2E8F0] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
        interactive &&
          "hover:border-[#1E293B] sm:hover:shadow-[6px_6px_0_#1E293B]",
        className
      )}
      {...props}
    />
  );
}

export function StickerCard({
  className,
  featured = false,
  icon,
  iconTone = "amber",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  featured?: boolean;
  icon?: React.ReactNode;
  iconTone?: StickerTone;
}) {
  return (
    <div
      className={cn(
        "group relative rounded-[16px] border-2 border-[#1E293B] bg-white p-6 pt-8 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] sm:hover:-rotate-1 sm:hover:scale-[1.02] motion-reduce:hover:rotate-0 motion-reduce:hover:scale-100",
        featured
          ? "shadow-[2px_2px_0_#F472B6] sm:shadow-[8px_8px_0_#F472B6]"
          : "shadow-[2px_2px_0_#E2E8F0] sm:shadow-[8px_8px_0_#E2E8F0]",
        className
      )}
      {...props}
    >
      {icon ? (
        <div
          aria-hidden="true"
          className={cn(
            "pg-wiggle-target absolute -top-6 left-6 flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#1E293B] shadow-[2px_2px_0_#1E293B]",
            STICKER_BADGE_COLORS[iconTone]
          )}
        >
          {icon}
        </div>
      ) : null}
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1 border-b-2 border-[#E2E8F0] px-5 py-4",
        className
      )}
      {...props}
    />
  );
}

export function CardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "font-heading text-[18px] font-bold text-[#1E293B] tracking-[-0.02em] leading-snug",
        className
      )}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("text-[14px] text-[#64748B]", className)} {...props} />
  );
}

export function CardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5", className)} {...props} />;
}
