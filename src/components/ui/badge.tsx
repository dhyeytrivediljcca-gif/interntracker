import * as React from "react";
import { cn } from "@/lib/utils/cn";

export type BadgeTone =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "danger";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    "bg-subtle text-muted border-hairline",
  info:
    "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]/80 dark:bg-[#2563EB]/15 dark:text-[#60A5FA] dark:border-[#3B82F6]/30",
  success:
    "bg-[#ECFDF5] text-[#16A36A] border-[#BBF7D0]/80 dark:bg-[#16A36A]/15 dark:text-[#4ADE80] dark:border-[#22C55E]/30",
  warning:
    "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]/80 dark:bg-[#D97706]/15 dark:text-[#FBBF24] dark:border-[#F59E0B]/30",
  danger:
    "bg-[#FEF2F2] text-[#DC3545] border-[#FECACA]/80 dark:bg-[#DC3545]/15 dark:text-[#F87171] dark:border-[#EF4444]/30",
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-[#71717A] dark:bg-[#A1A1AA]",
  info: "bg-[#2563EB] dark:bg-[#60A5FA]",
  success: "bg-[#16A36A] dark:bg-[#4ADE80]",
  warning: "bg-[#D97706] dark:bg-[#FBBF24]",
  danger: "bg-[#DC3545] dark:bg-[#F87171]",
};

export function Badge({
  tone = "neutral",
  dot = false,
  className,
  children,
}: {
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-medium whitespace-nowrap",
        TONE_CLASSES[tone],
        className
      )}
    >
      {dot ? (
        <span className={cn("h-1.5 w-1.5 rounded-full", DOT_CLASSES[tone])} />
      ) : null}
      {children}
    </span>
  );
}

export function getStatusBadgeTone(status: string): BadgeTone {
  switch (status) {
    case "APPROVED":
    case "COMPLETED":
    case "CONFIRMED":
      return "success";
    case "SUBMITTED":
    case "UNDER_REVIEW":
      return "info";
    case "REVISION_REQUIRED":
    case "PENDING":
      return "warning";
    case "REJECTED":
    case "OVERDUE":
    case "DECLINED":
      return "danger";
    default:
      return "neutral";
  }
}

export function formatStatusLabel(status: string): string {
  return status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
