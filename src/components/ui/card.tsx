import * as React from "react";
import { cn } from "@/lib/utils/cn";

export function Card({
  className,
  interactive = false,
  glass = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  interactive?: boolean;
  glass?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-hairline shadow-[var(--shadow-card)] transition-[border-color,box-shadow,background-color] duration-200",
        glass ? "glass-surface" : "bg-surface",
        interactive &&
          "hover:border-hairline-strong hover:shadow-[var(--shadow-card-hover)]",
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col gap-0.5 border-b border-hairline px-4 py-3 sm:px-5",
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
        "text-sm font-semibold text-ink tracking-[-0.02em] leading-snug",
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
  return <p className={cn("text-xs text-muted", className)} {...props} />;
}

export function CardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-4 sm:p-5", className)} {...props} />;
}
