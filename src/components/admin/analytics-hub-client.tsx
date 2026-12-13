"use client";

import { useEffect, useState } from "react";
import { Download, FileSpreadsheet, Loader2 } from "lucide-react";
import {
  AnalyticsChartsGrid,
  type AnalyticsChartsData,
} from "@/components/charts/analytics-charts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Select } from "@/components/ui/select";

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

  const semesters = academicYearId
    ? academicYears.find((y) => y.id === academicYearId)?.semesters ?? []
    : academicYears.flatMap((y) => y.semesters);

  useEffect(() => {
    let active = true;
    const p = new URLSearchParams();
    if (academicYearId) p.set("academicYearId", academicYearId);
    if (semesterId) p.set("semesterId", semesterId);
    if (companyId) p.set("companyId", companyId);
    if (status) p.set("status", status);

    queueMicrotask(() => {
      if (!active) return;
      setLoading(true);
      fetch(`/api/admin/analytics?${p.toString()}`)
        .then((r) => r.json())
        .then((res) => {
          if (active && res?.charts) setCharts(res.charts);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    });

    return () => {
      active = false;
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
          <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[#172033]">
            Analytics &amp; Export Center
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Filter analytics across academic years, semesters, companies, and
            export CSV or Excel workbooks.
          </p>
        </div>
        {loading ? (
          <div className="inline-flex items-center gap-2 text-xs text-[#64748B]">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2563EB]" />
            Updating charts...
          </div>
        ) : null}
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-[0_1px_2px_rgba(23,32,51,0.03)]">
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
              className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 flex flex-col justify-between gap-3 transition-colors hover:border-[#BFDBFE]"
            >
              <div>
                <p className="text-[13px] font-semibold text-[#172033]">
                  {r.label}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">{r.desc}</p>
              </div>
              <div className="flex gap-2">
                <a
                  href={buildExportUrl(r.type, "csv")}
                  className="inline-flex flex-1 h-8 items-center justify-center gap-1 rounded-md border border-[#E5E7EB] text-xs font-medium text-[#172033] hover:bg-[#F8FAFC]"
                >
                  <Download className="h-3 w-3" />
                  CSV
                </a>
                <a
                  href={buildExportUrl(r.type, "xlsx")}
                  className="inline-flex flex-1 h-8 items-center justify-center gap-1 rounded-md bg-[#2563EB] text-xs font-medium text-white hover:bg-[#1D4ED8]"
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
