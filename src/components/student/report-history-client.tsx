"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, FileText, History } from "lucide-react";
import {
  Badge,
  formatStatusLabel,
  getStatusBadgeTone,
} from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ModalDialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import {
  EnterpriseTable,
  EnterpriseTableHead,
  EnterpriseTableRow,
} from "@/components/ui/table";
import { formatDate, formatDateTime } from "@/lib/utils/format";

export interface ReportHistoryItem {
  id: string;
  weekNumber: number;
  weekStartDate: string;
  weekEndDate: string;
  tasksAssigned: string;
  activitiesPerformed: string;
  keyLearnings: string;
  additionalRemarks: string | null;
  status: string;
  submittedAt: string | null;
  internshipTitle: string;
  companyName: string;
  feedbacks: Array<{
    id: string;
    comment: string;
    decision: string;
    createdAt: string;
    adminName: string;
  }>;
  documents: Array<{
    id: string;
    originalName: string;
  }>;
}

export function ReportHistoryClient({
  reports,
}: {
  reports: ReportHistoryItem[];
}) {
  const [selected, setSelected] = useState<ReportHistoryItem | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
            Report History
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Complete timeline of your weekly progress reports and faculty
            feedback.
          </p>
        </div>
        <Link
          href="/student/weekly-reports"
          className="inline-flex h-11 sm:h-9 items-center rounded-full border-2 border-[#1E293B] bg-[#7C3AED] px-4 font-heading text-xs font-bold text-white shadow-[2px_2px_0_#1E293B] hover:bg-[#6D28D9] transition-colors"
        >
          Open Weekly Reporting
        </Link>
      </div>

      {reports.length === 0 ? (
        <EmptyState
          icon={History}
          title="No Weekly Reports Recorded Yet"
          description="Once your internship is approved and you save or submit weekly reports, they will appear here."
        />
      ) : (
        <>
          <Card className="hidden md:block">
            <CardHeader>
            <CardTitle>
              Submitted &amp; Draft Reports ({reports.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <EnterpriseTable>
              <EnterpriseTableHead>
                <tr>
                  <th className="px-4 py-2.5">Week</th>
                  <th className="px-4 py-2.5">Period</th>
                  <th className="px-4 py-2.5">Submission Date</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Latest Feedback</th>
                  <th className="px-4 py-2.5 text-right">Details</th>
                </tr>
              </EnterpriseTableHead>
              <tbody>
                {reports.map((r) => (
                  <EnterpriseTableRow key={r.id}>
                    <td className="px-4 py-2.5 font-medium text-ink tabular-nums">
                      Week {r.weekNumber}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted tabular-nums">
                      {formatDate(r.weekStartDate)} –{" "}
                      {formatDate(r.weekEndDate)}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted tabular-nums">
                      {formatDateTime(r.submittedAt)}
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge dot tone={getStatusBadgeTone(r.status)}>
                        {formatStatusLabel(r.status)}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted max-w-xs truncate">
                      {r.feedbacks[0]?.comment ?? "—"}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelected(r)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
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
            {reports.map((r) => (
              <Card key={r.id}>
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-ink tabular-nums">
                        Week {r.weekNumber}
                      </p>
                      <p className="text-xs text-muted tabular-nums">
                        {formatDate(r.weekStartDate)} –{" "}
                        {formatDate(r.weekEndDate)}
                      </p>
                    </div>
                    <Badge dot tone={getStatusBadgeTone(r.status)}>
                      {formatStatusLabel(r.status)}
                    </Badge>
                  </div>
                  {r.feedbacks[0]?.comment ? (
                    <p className="text-xs text-muted line-clamp-2">
                      Feedback: {r.feedbacks[0].comment}
                    </p>
                  ) : null}
                  <div className="pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => setSelected(r)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Report
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      <ModalDialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Week ${selected.weekNumber} Report Details` : ""}
        subtitle={
          selected
            ? `${selected.internshipTitle} · ${selected.companyName}`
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
              <div>
                <p className="text-[11px] font-semibold text-muted uppercase tracking-wider mb-1.5">
                  Supporting Attachments
                </p>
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
              </div>
            ) : null}

            {selected.feedbacks.length > 0 ? (
              <div className="border-t border-hairline pt-4 space-y-2">
                <p className="text-[11px] font-semibold text-muted uppercase tracking-wider">
                  Faculty Feedback History
                </p>
                {selected.feedbacks.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-lg border border-hairline bg-subtle p-3 text-xs"
                  >
                    <div className="flex items-center justify-between font-semibold text-ink">
                      <span>{f.adminName}</span>
                      <span className="font-normal text-dim tabular-nums">
                        {formatDateTime(f.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-muted">{f.comment}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </ModalDialog>
    </div>
  );
}
