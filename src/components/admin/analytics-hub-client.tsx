"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Download, FileSpreadsheet, Loader2 } from "lucide-react";
import type { AnalyticsChartsData } from "@/components/charts/analytics-charts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const AnalyticsChartsGrid = dynamic(
  () =>
    import("@/components/charts/analytics-charts").then(
      (mod) => mod.AnalyticsChartsGrid
    ),
  {
    ssr: false,
    loading: () => (
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-[320px] w-full rounded-[16px]" />
        <Skeleton className="h-[320px] w-full rounded-[16px]" />
      </div>
    ),
  }
);

const EXPORT_REPORTS = [
  {
    type: "student-internship",
    label: "Student Internship Report",
    desc: "Complete student placements, compensation, mode, and status.",
  },
  {
    type: "company-wise",
    label: "Company-Wise Report",
    desc: "Aggregated company placement counts, active, and completed internships.",
  },
  {
    type: "semester-wise",
    label: "Semester-Wise Report",
    desc: "Internships organized by semester with team size and type.",
  },
  {
    type: "academic-year",
    label: "Academic-Year Report",
    desc: "Full academic-year placement summary across departments.",
  },
  {
    type: "paid-unpaid",
    label: "Paid / Unpaid Report",
    desc: "Breakdown of paid vs unpaid internships and stipend amounts.",
  },
  {
    type: "chargeable",
    label: "Chargeable Internship Report",
    desc: "Internships marked as chargeable with fee amounts.",
  },
  {
    type: "weekly-activity",
    label: "Weekly Activity Report",
    desc: "All weekly student progress logs, tasks, learnings, and statuses.",
  },
  {
    type: "completion",
    label: "Completion Report",
    desc: "Completed internships ready for academic credit reconciliation.",
  },
] as const;

export function AnalyticsHubClient({
  initialCharts,
  academicYears,
  companies,
}: {
  initialCharts: AnalyticsChartsData;
  academicYears: Array<{
    id: string;
    name: string;
    semesters: Array<{ id: string; name: string }>;
  }>;
  companies: Array<{ id: string; name: string }>;
}) {
  const [charts, setCharts] = useState(initialCharts);
  const [loading, setLoading] = useState(false);

  const [academicYearId, setAcademicYearId] = useState("");
  const [semesterId, setSemesterId] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [status, setStatus] = useState("");

  const hasMountedRef = useRef(false);

  const semesters = academicYearId
    ? academicYears.find((y) => y.id === academicYearId)?.semesters ?? []
    : academicYears.flatMap((y) => y.semesters);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    const controller = new AbortController();
    const p = new URLSearchParams();
    if (academicYearId) p.set("academicYearId", academicYearId);
    if (semesterId) p.set("semesterId", semesterId);
    if (companyId) p.set("companyId", companyId);
    if (status) p.set("status", status);

    queueMicrotask(() => {
      if (controller.signal.aborted) return;
      setLoading(true);
      fetch(`/api/admin/analytics?${p.toString()}`, {
        signal: controller.signal,
      })
        .then((r) => r.json())
        .then((res) => {
          if (res?.charts) setCharts(res.charts);
        })
        .catch(() => undefined)
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    });

    return () => {
      controller.abort();
    };
  }, [academicYearId, semesterId, companyId, status]);

  const buildExportUrl = (type: string, format: "csv" | "xlsx") => {
    const p = new URLSearchParams();
    p.set("type", type);
    p.set("format", format);
    if (academicYearId) p.set("academicYearId", academicYearId);
    if (semesterId) p.set("semesterId", semesterId);
    if (companyId) p.set("companyId", companyId);
    if (status) p.set("status", status);
    return `/api/admin/exports?${p.toString()}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
            Analytics &amp; Export Center
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Filter analytics across academic years, semesters, companies, and
            export CSV or Excel workbooks.
          </p>
        </div>
        {loading ? (
          <div className="inline-flex items-center gap-2 text-xs text-muted">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#7C3AED]" />
            Updating charts...
          </div>
        ) : null}
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 rounded-[16px] border-2 border-[#1E293B] bg-white p-3.5 shadow-[2px_2px_0_#E2E8F0]">
        <Select
          value={academicYearId}
          onChange={(e) => {
            setAcademicYearId(e.target.value);
            setSemesterId("");
          }}
        >
          <option value="">All Years</option>
          {academicYears.map((y) => (
            <option key={y.id} value={y.id}>
              {y.name}
            </option>
          ))}
        </Select>
        <Select
          value={semesterId}
          onChange={(e) => setSemesterId(e.target.value)}
        >
          <option value="">All Semesters</option>
          {semesters.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
        <Select
          value={companyId}
          onChange={(e) => setCompanyId(e.target.value)}
        >
          <option value="">All Companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="APPROVED">Approved</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="REVISION_REQUIRED">Revision Required</option>
          <option value="COMPLETED">Completed</option>
          <option value="REJECTED">Rejected</option>
        </Select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtered Report Exports (CSV &amp; Excel)</CardTitle>
          <CardDescription>
            Active filters above are automatically applied to every downloaded
            report.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {EXPORT_REPORTS.map((r) => (
            <div
              key={r.type}
              className="rounded-xl border border-hairline bg-subtle/50 p-3.5 flex flex-col justify-between gap-3 transition-colors hover:border-hairline-strong hover:bg-subtle"
            >
              <div>
                <p className="text-[13px] font-semibold text-ink">
                  {r.label}
                </p>
                <p className="mt-1 text-xs text-muted">{r.desc}</p>
              </div>
              <div className="flex gap-2">
                <a
                  href={buildExportUrl(r.type, "csv")}
                  className="inline-flex flex-1 min-h-10 sm:min-h-8 items-center justify-center gap-1 rounded-full border-2 border-[#1E293B] bg-white font-heading text-xs font-bold text-[#1E293B] hover:bg-[#FBBF24] transition-colors"
                >
                  <Download className="h-3 w-3" strokeWidth={2.5} />
                  CSV
                </a>
                <a
                  href={buildExportUrl(r.type, "xlsx")}
                  className="inline-flex flex-1 min-h-10 sm:min-h-8 items-center justify-center gap-1 rounded-full border-2 border-[#1E293B] bg-[#7C3AED] font-heading text-xs font-bold text-white shadow-[2px_2px_0_#1E293B] hover:bg-[#6D28D9] transition-colors"
                >
                  <FileSpreadsheet className="h-3 w-3" />
                  Excel
                </a>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <AnalyticsChartsGrid data={charts} />
    </div>
  );
}
