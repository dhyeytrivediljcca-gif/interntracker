"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Eye,
  FileText,
  Loader2,
  RotateCcw,
  Search,
  Unlock,
} from "lucide-react";
import { toast } from "sonner";
import {
  Badge,
  formatStatusLabel,
  getStatusBadgeTone,
} from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ModalDialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  EnterpriseTable,
  EnterpriseTableHead,
  EnterpriseTableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { formatDate, formatDateTime } from "@/lib/utils/format";

interface AdminReportRow {
  id: string;
  weekNumber: number;
  weekStartDate: string;
  weekEndDate: string;
  tasksAssigned: string;
  activitiesPerformed: string;
  keyLearnings: string;
  additionalRemarks: string | null;
  status: string;
  isLocked: boolean;
  submittedAt: string | null;
  student: {
    enrollmentNo: string | null;
    user: { id: string; name: string; email: string };
  };
  internship: {
    id: string;
    title: string;
    company: { id: string; name: string };
  };
  feedbacks: Array<{
    id: string;
    decision: string;
    comment: string;
    createdAt: string;
    admin: { user: { name: string } };
  }>;
  documents: Array<{
    id: string;
    originalName: string;
  }>;
}

export function AdminReportsClient({
  initialData,
  companies,
  initialReport = null,
}: {
  initialData: {
    items: AdminReportRow[];
    pagination: { page: number; pageSize: number; total: number; totalPages: number };
  };
  companies: Array<{ id: string; name: string }>;
  initialReport?: AdminReportRow | null;
}) {
  const [items, setItems] = useState<AdminReportRow[]>(initialData.items);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(initialData.pagination.page);
  const [totalPages, setTotalPages] = useState(initialData.pagination.totalPages);
  const hasMountedRef = useRef(false);

  const [search, setSearch] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [weekNumber, setWeekNumber] = useState("");
  const [status, setStatus] = useState("");

  const [selected, setSelected] = useState<AdminReportRow | null>(
    initialReport
  );
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const loadReports = useCallback(
    (signal?: AbortSignal) => {
      const p = new URLSearchParams();
      p.set("page", String(page));
      if (search.trim()) p.set("search", search.trim());
      if (companyId) p.set("companyId", companyId);
      if (weekNumber.trim()) p.set("weekNumber", weekNumber.trim());
      if (status) p.set("status", status);

      setLoading(true);
      fetch(`/api/admin/reports?${p.toString()}`, { signal })
        .then((r) => r.json())
        .then((data) => {
          setItems(data.items ?? []);
          setTotalPages(data.pagination?.totalPages ?? 1);
        })
        .catch(() => undefined)
        .finally(() => {
          if (!signal?.aborted) setLoading(false);
        });
    },
    [page, search, companyId, weekNumber, status]
  );

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(
      () => loadReports(controller.signal),
      search.trim() || weekNumber.trim() ? 180 : 0
    );
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadReports, search, weekNumber]);

  const handleAction = async (
    action: "UNDER_REVIEW" | "APPROVED" | "REVISION_REQUIRED" | "REOPEN"
  ) => {
    if (!selected) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/reports/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, comment }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Failed to update report.");
        return;
      }
      toast.success(
        action === "REOPEN"
          ? "Report reopened for student revision."
          : `Report marked as ${action.replaceAll("_", " ")}.`
      );
      setSelected(null);
      setComment("");
      loadReports();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
          Weekly Report Administration
        </h1>
        <p className="text-xs text-muted mt-0.5">
          Review weekly internship logs, provide structured feedback, approve, or
          reopen reports.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 rounded-[16px] border-2 border-[#1E293B] bg-white p-3.5 sm:p-4 shadow-[2px_2px_0_#E2E8F0]">
        <div className="relative">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            className="pl-9"
            placeholder="Student name or enrollment..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <Select
          value={companyId}
          onChange={(e) => {
            setCompanyId(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Input
          type="number"
          min="1"
          placeholder="Filter by Week #"
          value={weekNumber}
          onChange={(e) => {
            setWeekNumber(e.target.value);
            setPage(1);
          }}
        />
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Report Statuses</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="APPROVED">Approved</option>
          <option value="REVISION_REQUIRED">Revision Required</option>
          <option value="OVERDUE">Overdue</option>
          <option value="NOT_SUBMITTED">Not Submitted (Draft)</option>
        </Select>
      </div>

      {loading ? (
        <Skeleton className="h-72 w-full" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No Weekly Reports Found"
          description="No weekly reports match the current filters."
        />
      ) : (
        <>
          <Card className="hidden md:block">
            <CardContent className="p-0">
              <EnterpriseTable>
                <EnterpriseTableHead>
                  <tr>
                    <th className="px-3 py-2 whitespace-nowrap">Student</th>
                    <th className="px-3 py-2 whitespace-nowrap">Company</th>
                    <th className="px-3 py-2 whitespace-nowrap">Week</th>
                    <th className="px-3 py-2 whitespace-nowrap">Submission Date</th>
                    <th className="px-3 py-2 whitespace-nowrap">Status</th>
                    <th className="px-3 py-2 text-right whitespace-nowrap">Review</th>
                  </tr>
                </EnterpriseTableHead>
                <tbody>
                  {items.map((r) => (
                    <EnterpriseTableRow key={r.id}>
                      <td className="px-3 py-2">
                        <p className="font-medium text-ink whitespace-nowrap">
                          {r.student.user.name}
                        </p>
                        <p className="text-[11px] font-mono text-muted whitespace-nowrap tabular-nums">
                          {r.student.enrollmentNo ?? "—"}
                        </p>
                      </td>
                      <td className="px-3 py-2 font-medium text-ink">
                        <span
                          className="block max-w-[140px] truncate"
                          title={r.internship.company.name}
                        >
                          {r.internship.company.name}
                        </span>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <span className="font-semibold text-ink tabular-nums">
                          Week {r.weekNumber}
                        </span>
                        <p className="text-[11px] text-muted tabular-nums">
                          {formatDate(r.weekStartDate)} –{" "}
                          {formatDate(r.weekEndDate)}
                        </p>
                      </td>
                      <td className="px-3 py-2 text-[11px] text-muted tabular-nums whitespace-nowrap">
                        {formatDateTime(r.submittedAt)}
                      </td>
                      <td className="px-3 py-2">
                        <Badge dot tone={getStatusBadgeTone(r.status)}>
                          {formatStatusLabel(r.status)}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-right whitespace-nowrap">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelected(r);
                            setComment("");
                          }}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Open
                        </Button>
                      </td>
                    </EnterpriseTableRow>
                  ))}
                </tbody>
              </EnterpriseTable>
            </CardContent>
          </Card>

          {/* Mobile Cards */}
          <div className="grid gap-3 md:hidden">
            {items.map((r) => (
              <Card key={r.id}>
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">
                        {r.student.user.name}
                      </p>
                      <p className="text-xs font-mono text-muted tabular-nums">
                        {r.student.enrollmentNo ?? "—"} · Week {r.weekNumber}
                      </p>
                    </div>
                    <Badge dot tone={getStatusBadgeTone(r.status)}>
                      {formatStatusLabel(r.status)}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted space-y-0.5">
                    <p className="font-medium text-ink">
                      {r.internship.company.name}
                    </p>
                    <p className="tabular-nums">
                      Submitted {formatDateTime(r.submittedAt)}
                    </p>
                  </div>
                  <div className="pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        setSelected(r);
                        setComment("");
                      }}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Open Report
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-muted">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      <ModalDialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={
          selected
            ? `Week ${selected.weekNumber} — ${selected.student.user.name}`
            : ""
        }
        subtitle={
          selected
            ? `${selected.student.enrollmentNo ?? ""} · ${selected.internship.company.name} · ${selected.internship.title}`
            : undefined
        }
      >
        {selected ? (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted tabular-nums">
                {formatDate(selected.weekStartDate)} –{" "}
                {formatDate(selected.weekEndDate)}
              </span>
              <Badge dot tone={getStatusBadgeTone(selected.status)}>
                {formatStatusLabel(selected.status)}
              </Badge>
            </div>

            <div className="rounded-xl border border-hairline bg-subtle p-4 space-y-3">
              <div>
                <p className="text-[11px] font-semibold text-muted uppercase tracking-wider">
                  Tasks Assigned
                </p>
                <p className="mt-1 whitespace-pre-wrap text-ink">
                  {selected.tasksAssigned}
                </p>
              </div>
              <div className="border-t border-hairline pt-3">
                <p className="text-[11px] font-semibold text-muted uppercase tracking-wider">
                  Activities Performed
                </p>
                <p className="mt-1 whitespace-pre-wrap text-ink">
                  {selected.activitiesPerformed}
                </p>
              </div>
              <div className="border-t border-hairline pt-3">
                <p className="text-[11px] font-semibold text-muted uppercase tracking-wider">
                  Key Learnings
                </p>
                <p className="mt-1 whitespace-pre-wrap text-ink">
                  {selected.keyLearnings}
                </p>
              </div>
              {selected.additionalRemarks ? (
                <div className="border-t border-hairline pt-3">
                  <p className="text-[11px] font-semibold text-muted uppercase tracking-wider">
                    Additional Remarks
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-ink">
                    {selected.additionalRemarks}
                  </p>
                </div>
              ) : null}
            </div>

            {selected.documents.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {selected.documents.map((d) => (
                  <a
                    key={d.id}
                    href={`/api/documents/${d.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1E293B] bg-white px-3 py-1 font-heading text-xs font-bold text-[#7C3AED] hover:bg-[#FBBF24] hover:text-[#1E293B]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    {d.originalName}
                  </a>
                ))}
              </div>
            ) : null}

            {selected.feedbacks.length > 0 ? (
              <div className="border-t border-hairline pt-3 space-y-2">
                <p className="text-[11px] font-semibold text-muted uppercase tracking-wider">
                  Feedback History
                </p>
                {selected.feedbacks.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-lg border border-hairline bg-subtle p-3 text-xs"
                  >
                    <div className="flex justify-between font-semibold text-ink">
                      <span>{f.admin.user.name}</span>
                      <span className="text-dim font-normal tabular-nums">
                        {formatDateTime(f.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-muted">{f.comment}</p>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="border-t border-hairline pt-4 space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="reportComment">Review Feedback</Label>
                <Textarea
                  id="reportComment"
                  placeholder="Add review notes or revision instructions..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="success"
                  size="sm"
                  disabled={busy}
                  onClick={() => handleAction("APPROVED")}
                >
                  {busy ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  Approve Report
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => handleAction("UNDER_REVIEW")}
                >
                  Mark Under Review
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={busy}
                  onClick={() => handleAction("REVISION_REQUIRED")}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Request Revision
                </Button>
                {selected.isLocked || selected.status === "APPROVED" ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() => handleAction("REOPEN")}
                  >
                    <Unlock className="h-3.5 w-3.5" />
                    Reopen Report
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </ModalDialog>
    </div>
  );
}
