import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileEdit,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

export type BadgeTone =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "danger";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-[#F1F5F9] text-[#1E293B] border-[#1E293B]",
  info: "bg-[#7C3AED] text-white border-[#1E293B]",
  success: "bg-[#34D399] text-[#1E293B] border-[#1E293B]",
  warning: "bg-[#FBBF24] text-[#1E293B] border-[#1E293B]",
  danger: "bg-[#F472B6] text-[#1E293B] border-[#1E293B]",
};

function DefaultToneIcon({ tone }: { tone: BadgeTone }) {
  switch (tone) {
    case "success":
      return <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />;
    case "info":
      return <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />;
    case "warning":
      return <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />;
    case "danger":
      return <XCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />;
    default:
      return <FileEdit className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />;
  }
}

export function Badge({
  tone = "neutral",
  icon,
  showIcon = true,
  className,
  children,
}: {
  tone?: BadgeTone;
  dot?: boolean;
  icon?: React.ReactNode;
  showIcon?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 font-heading text-[12px] font-bold tracking-[0.01em] whitespace-nowrap shadow-[2px_2px_0_#1E293B]",
        TONE_CLASSES[tone],
        className
      )}
    >
      {icon ? icon : showIcon ? <DefaultToneIcon tone={tone} /> : null}
      <span>{children}</span>
    </span>
  );
}

export type PlayfulStatus =
  | "DRAFT"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REVISION_REQUIRED";

const STATUS_META: Record<
  PlayfulStatus,
  { tone: BadgeTone; label: string }
> = {
  DRAFT: { tone: "neutral", label: "Draft" },
  UNDER_REVIEW: { tone: "info", label: "Under Review" },
  APPROVED: { tone: "success", label: "Approved" },
  REVISION_REQUIRED: { tone: "warning", label: "Needs Revision" },
};

export function StatusChip({
  status,
  className,
}: {
  status: PlayfulStatus;
  className?: string;
}) {
  const meta = STATUS_META[status];
  return (
    <Badge tone={meta.tone} className={className}>
      {meta.label}
    </Badge>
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
  if (status === "REVISION_REQUIRED") return "Needs Revision";
  return status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
