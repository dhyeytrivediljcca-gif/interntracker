import * as React from "react";
import { cn } from "@/lib/utils/cn";

export type BadgeTone =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "danger";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]",
  info: "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]",
  success: "bg-[#ECFDF5] text-[#16A36A] border-[#BBF7D0]",
  warning: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
  danger: "bg-[#FEF2F2] text-[#DC3545] border-[#FECACA]",
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-[#64748B]",
  info: "bg-[#2563EB]",
  success: "bg-[#16A36A]",
  warning: "bg-[#D97706]",
  danger: "bg-[#DC3545]",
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
