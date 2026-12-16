"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  FileText,
  History,
  Loader2,
  Lock,
  Save,
  Send,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import {
  Badge,
  formatStatusLabel,
  getStatusBadgeTone,
} from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format";

export interface SerializedSlot {
  weekNumber: number;
  weekStartDate: string;
  weekEndDate: string;
  isCurrent: boolean;
  isPastDue: boolean;
  isFuture: boolean;
  effectiveStatus: string;
  report: {
    id: string;
    tasksAssigned: string;
    activitiesPerformed: string;
    keyLearnings: string;
    additionalRemarks: string | null;
    status: string;
    submittedAt: string | null;
    reviewedAt: string | null;
    reopenedAt: string | null;
    isLocked: boolean;
    feedbacks: Array<{
      id: string;
      decision: string;
      comment: string;
      createdAt: string;
      adminName: string;
    }>;
    documents: Array<{
      id: string;
      originalName: string;
    }>;
  } | null;
}

export function WeeklyReportsClient({
  internship,
  currentWeek,
  slots,
}: {
  internship: {
    id: string;
    title: string;
    companyName: string;
    startDate: string;
    endDate: string;
    durationWeeks: number;
  } | null;
  currentWeek: number;
  slots: SerializedSlot[];
}) {
  const [selectedWeek, setSelectedWeek] = useState<number>(currentWeek);
  const [tasksAssigned, setTasksAssigned] = useState("");
  const [activitiesPerformed, setActivitiesPerformed] = useState("");
  const [keyLearnings, setKeyLearnings] = useState("");
  const [additionalRemarks, setAdditionalRemarks] = useState("");
  const [attachmentDoc, setAttachmentDoc] = useState<{
    id: string;
    originalName: string;
  } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectedSlot = useMemo(
    () => slots.find((s) => s.weekNumber === selectedWeek) ?? slots[0] ?? null,
    [slots, selectedWeek]
  );

  const submittedTotal = useMemo(
    () =>
      slots.filter(
        (s) =>
          s.report &&
          ["SUBMITTED", "UNDER_REVIEW", "APPROVED", "REVISION_REQUIRED"].includes(
            s.report.status
          )
      ).length,
    [slots]
  );

  const localDraftKey = internship
    ? `interntracker:weekly-draft:${internship.id}:week-${selectedWeek}`
    : null;

  const isLocked =
    Boolean(selectedSlot?.report?.isLocked) ||
    selectedSlot?.report?.status === "APPROVED";

  const isSubmittedPendingReview =
    selectedSlot?.report?.status === "SUBMITTED" ||
    selectedSlot?.report?.status === "UNDER_REVIEW";

  useEffect(() => {
    if (!selectedSlot) return;
    let active = true;
    const serverReport = selectedSlot.report;

    queueMicrotask(() => {
      if (!active) return;
      let restoredFromLocal = false;

      if (localDraftKey && !isLocked && !isSubmittedPendingReview) {
        try {
          const raw = localStorage.getItem(localDraftKey);
          if (raw) {
            const parsed = JSON.parse(raw) as {
              tasksAssigned?: string;
              activitiesPerformed?: string;
              keyLearnings?: string;
              additionalRemarks?: string;
            };
            setTasksAssigned(
              parsed.tasksAssigned ?? serverReport?.tasksAssigned ?? ""
            );
            setActivitiesPerformed(
              parsed.activitiesPerformed ??
                serverReport?.activitiesPerformed ??
                ""
            );
            setKeyLearnings(
              parsed.keyLearnings ?? serverReport?.keyLearnings ?? ""
            );
            setAdditionalRemarks(
              parsed.additionalRemarks ?? serverReport?.additionalRemarks ?? ""
            );
            restoredFromLocal = true;
          }
        } catch {
          // Ignore storage errors
        }
      }

      if (!restoredFromLocal) {
        setTasksAssigned(serverReport?.tasksAssigned ?? "");
        setActivitiesPerformed(serverReport?.activitiesPerformed ?? "");
        setKeyLearnings(serverReport?.keyLearnings ?? "");
        setAdditionalRemarks(serverReport?.additionalRemarks ?? "");
      }

      setAttachmentDoc(serverReport?.documents?.[0] ?? null);
    });

    return () => {
      active = false;
    };
  }, [selectedSlot, localDraftKey, isLocked, isSubmittedPendingReview]);

  useEffect(() => {
    if (!localDraftKey || isLocked || isSubmittedPendingReview) return;
    if (
      !tasksAssigned &&
      !activitiesPerformed &&
      !keyLearnings &&
      !additionalRemarks
    ) {
      return;
    }
    try {
      localStorage.setItem(
        localDraftKey,
        JSON.stringify({
          tasksAssigned,
          activitiesPerformed,
          keyLearnings,
          additionalRemarks,
          savedAt: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [
    localDraftKey,
    tasksAssigned,
    activitiesPerformed,
    keyLearnings,
    additionalRemarks,
    isLocked,
    isSubmittedPendingReview,
  ]);

  if (!internship) {
    return (
      <EmptyState
        icon={FileText}
        title="Weekly Reporting Unlocks After Approval"
        description="Your internship registration must be approved by a college administrator before you can submit weekly progress reports."
        action={
          <Link
            href="/student/internship"
            className="inline-flex h-9 items-center rounded-lg bg-[#2563EB] px-4 text-xs font-medium text-white hover:bg-[#1D4ED8]"
          >
            View My Internship
          </Link>
        }
      />
    );
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("documentType", "WEEKLY_REPORT_ATTACHMENT");
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as {
        document?: { id: string; originalName: string };
        error?: string;
      };
      if (!res.ok || !data.document) {
        toast.error(data.error ?? "Upload failed.");
        return;
      }
      setAttachmentDoc(data.document);
      toast.success("Supporting attachment uploaded.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (action: "DRAFT" | "SUBMITTED") => {
    setSaving(true);
    try {
      const res = await fetch("/api/student/weekly-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          internshipId: internship.id,
          weekNumber: selectedWeek,
          tasksAssigned,
          activitiesPerformed,
          keyLearnings,
          additionalRemarks,
          attachmentDocumentId: attachmentDoc?.id ?? null,
          action,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Failed to save weekly report.");
        return;
      }
      if (localDraftKey) {
        localStorage.removeItem(localDraftKey);
      }
      toast.success(
        action === "SUBMITTED"
          ? `Week ${selectedWeek} report submitted.`
          : `Week ${selectedWeek} draft saved.`
      );
      window.location.reload();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Page Summary Header */}
      <div className="rounded-xl border border-hairline bg-surface p-4 sm:p-5 shadow-[var(--shadow-card)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
              Weekly Progress Reports
            </h1>
            <Badge dot tone="info">
              {submittedTotal} / {internship.durationWeeks} weeks submitted
            </Badge>
          </div>
          <p className="text-xs text-muted truncate">
            {internship.title} · {internship.companyName} · Week 1 starts{" "}
            {formatDate(internship.startDate)}
          </p>
        </div>

        <Link
          href="/student/report-history"
          className="inline-flex h-10 sm:h-9 shrink-0 items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 text-xs font-medium text-ink hover:bg-subtle hover:border-hairline-strong transition-colors"
        >
          <History className="h-3.5 w-3.5 text-muted" />
          View Report History
        </Link>
      </div>

      {/* Balanced Two-Column Layout */}
      <div className="grid gap-5 lg:grid-cols-[268px_1fr] xl:grid-cols-[284px_1fr] items-start">
        {/* Week Selection Rail */}
        <Card className="lg:sticky lg:top-[76px]">
          <CardHeader className="px-4 py-3.5 sm:px-5">
            <CardTitle>Internship Weeks</CardTitle>
            <CardDescription>
              Select a week to draft, submit, or check status.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-3 sm:p-3.5">
            <div
              data-lenis-prevent
              className="space-y-2 lg:max-h-[calc(100vh-230px)] lg:overflow-y-auto pr-0.5"
            >
              {slots.map((slot) => {
                const active = slot.weekNumber === selectedWeek;
                return (
                  <button
                    key={slot.weekNumber}
                    type="button"
                    onClick={() => setSelectedWeek(slot.weekNumber)}
                    className={cn(
                      "w-full rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer",
                      active
                        ? "border-[#2563EB] bg-[#EFF6FF]/75 dark:border-[#3B82F6]/60 dark:bg-[#2563EB]/15 shadow-[var(--shadow-card)]"
                        : "border-hairline bg-surface hover:border-hairline-strong hover:bg-subtle"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-semibold text-ink flex items-center gap-1.5 min-w-0 tabular-nums">
                        <span>Week {slot.weekNumber}</span>
                        {slot.isCurrent ? (
                          <span className="rounded bg-[#2563EB]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#2563EB] dark:bg-[#3B82F6]/20 dark:text-[#60A5FA]">
                            Current
                          </span>
                        ) : null}
                      </span>
                      <Badge
                        dot
                        tone={getStatusBadgeTone(slot.effectiveStatus)}
                        className="shrink-0"
                      >
                        {formatStatusLabel(slot.effectiveStatus)}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-[11px] text-muted flex items-center gap-1.5 tabular-nums">
                      <Calendar className="h-3 w-3 shrink-0" />
                      <span className="truncate">
                        {formatDate(slot.weekStartDate)} –{" "}
                        {formatDate(slot.weekEndDate)}
                      </span>
                    </p>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Report Editor Form */}
        <Card>
          <CardHeader className="flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Week {selectedWeek} Report</CardTitle>
              {selectedSlot ? (
                <CardDescription className="tabular-nums">
                  Reporting window: {formatDate(selectedSlot.weekStartDate)} –{" "}
                  {formatDate(selectedSlot.weekEndDate)}
                </CardDescription>
              ) : null}
            </div>
            {selectedSlot ? (
              <Badge dot tone={getStatusBadgeTone(selectedSlot.effectiveStatus)}>
                {formatStatusLabel(selectedSlot.effectiveStatus)}
              </Badge>
            ) : null}
          </CardHeader>

          <CardContent className="space-y-5">
            {isLocked ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#BBF7D0] bg-[#ECFDF5] p-3.5 text-xs text-[#16A36A] dark:border-[#22C55E]/30 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
                <Lock className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  This report is approved and locked. Only an administrator can
                  reopen it for edits.
                </span>
              </div>
            ) : null}

            {isSubmittedPendingReview ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3.5 text-xs text-[#1D4ED8] dark:border-[#3B82F6]/30 dark:bg-[#2563EB]/15 dark:text-[#60A5FA]">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  This report is currently{" "}
                  {formatStatusLabel(selectedSlot?.report?.status ?? "SUBMITTED")}{" "}
                  by your coordinator.
                </span>
              </div>
            ) : null}

            {selectedSlot?.report?.feedbacks?.[0] ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs text-[#92400E] dark:border-[#F59E0B]/30 dark:bg-[#D97706]/15 dark:text-[#FBBF24]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    Latest Feedback ({selectedSlot.report.feedbacks[0].adminName})
                  </p>
                  <p className="mt-0.5">
                    {selectedSlot.report.feedbacks[0].comment}
                  </p>
                </div>
              </div>
            ) : null}

            {/* Primary Work Logs (2-Column Balanced Grid on Desktop) */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="tasksAssigned">Tasks Assigned</Label>
                <Textarea
                  id="tasksAssigned"
                  className="min-h-[140px]"
                  disabled={isLocked || isSubmittedPendingReview}
                  placeholder="List the tasks and deliverables assigned by your mentor this week..."
                  value={tasksAssigned}
                  onChange={(e) => setTasksAssigned(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="activitiesPerformed">Activities Performed</Label>
                <Textarea
                  id="activitiesPerformed"
                  className="min-h-[140px]"
                  disabled={isLocked || isSubmittedPendingReview}
                  placeholder="Describe implementation details, meetings, debugging, or deliverables completed..."
                  value={activitiesPerformed}
                  onChange={(e) => setActivitiesPerformed(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="keyLearnings">Key Learnings</Label>
                <Textarea
                  id="keyLearnings"
                  className="min-h-[120px]"
                  disabled={isLocked || isSubmittedPendingReview}
                  placeholder="Summarize technical skills, tools, or workflows learned..."
                  value={keyLearnings}
                  onChange={(e) => setKeyLearnings(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="additionalRemarks">
                  Additional Remarks (Optional)
                </Label>
                <Textarea
                  id="additionalRemarks"
                  className="min-h-[120px]"
                  disabled={isLocked || isSubmittedPendingReview}
                  placeholder="Any blockers, mentor feedback, or next week goals..."
                  value={additionalRemarks}
                  onChange={(e) => setAdditionalRemarks(e.target.value)}
                />
              </div>
            </div>

            {/* Supporting Attachment Row */}
            <div className="surface-inset rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <Label className="block">
                  Supporting Attachment (Optional)
                </Label>
                <p className="text-xs text-muted truncate">
                  {attachmentDoc ? (
                    <a
                      href={`/api/documents/${attachmentDoc.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                    >
                      Attached: {attachmentDoc.originalName}
                    </a>
                  ) : (
                    "PDF, PNG, JPEG, or WebP up to 5 MB"
                  )}
                </p>
              </div>

              {!isLocked && !isSubmittedPendingReview ? (
                <label className="inline-flex h-10 sm:h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-hairline bg-surface px-3.5 text-xs font-medium text-ink hover:bg-subtle shadow-[var(--shadow-card)] transition-colors">
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                  )}
                  {attachmentDoc ? "Replace Attachment" : "Upload File"}
                  <input
                    type="file"
                    accept=".pdf,image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={handleUpload}
                  />
                </label>
              ) : null}
            </div>

            {!isLocked && !isSubmittedPendingReview ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-hairline pt-4">
                <p className="text-xs text-muted">
                  Drafts are automatically backed up locally while you type.
                </p>
                <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={saving}
                    onClick={() => handleSave("DRAFT")}
                  >
                    <Save className="h-4 w-4" />
                    Save Draft
                  </Button>
                  <Button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave("SUBMITTED")}
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    Submit Report
                  </Button>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
