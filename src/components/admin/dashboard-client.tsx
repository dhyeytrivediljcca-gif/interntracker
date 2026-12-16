"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Loader2,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import {
  AnalyticsChartsGrid,
  type AnalyticsChartsData,
} from "@/components/charts/analytics-charts";
import { StaggerGrid, StaggerItem } from "@/components/shared/motion";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatDateTime } from "@/lib/utils/format";

interface FilterOptions {
  academicYears: Array<{
    id: string;
    name: string;
    semesters: Array<{ id: string; name: string }>;
  }>;
  companies: Array<{ id: string; name: string }>;
}

interface Kpis {
  totalRegisteredStudents: number;
  studentsWithSubmittedInternships: number;
  totalActiveInternships: number;
  totalCompletedInternships: number;
  totalPendingApprovals: number;
  totalUniqueCompanies: number;
  paidCount: number;
  unpaidCount: number;
  chargeableCount: number;
  pendingWeeklyReports: number;
  overdueWeeklyReports: number;
}

export interface RecentActivityItem {
  id: string;
  action: string;
  entityType: string;
  actorName: string;
  createdAt: string;
}

export function AdminDashboardClient({
  initialData,
  filterOptions,
  recentActivities,
}: {
  initialData: { kpis: Kpis; charts: AnalyticsChartsData };
  filterOptions: FilterOptions;
  recentActivities: RecentActivityItem[];
}) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);

  const [academicYearId, setAcademicYearId] = useState("");
  const [semesterId, setSemesterId] = useState("");
  const [department, setDepartment] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [status, setStatus] = useState("");

  const hasFilters = Boolean(
    academicYearId || semesterId || department.trim() || companyId || status
  );

  const semesters = academicYearId
    ? filterOptions.academicYears.find((y) => y.id === academicYearId)
        ?.semesters ?? []
    : filterOptions.academicYears.flatMap((y) => y.semesters);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (academicYearId) params.set("academicYearId", academicYearId);
    if (semesterId) params.set("semesterId", semesterId);
    if (department.trim()) params.set("department", department.trim());
    if (companyId) params.set("companyId", companyId);
    if (status) params.set("status", status);

    queueMicrotask(() => {
      if (!active) return;
      setLoading(true);
      fetch(`/api/admin/analytics?${params.toString()}`)
        .then((r) => r.json())
        .then((res) => {
          if (active && res?.kpis && res?.charts) {
            setData(res);
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    });

    return () => {
      active = false;
    };
  }, [academicYearId, semesterId, department, companyId, status]);

  const resetFilters = () => {
    setAcademicYearId("");
    setSemesterId("");
    setDepartment("");
    setCompanyId("");
    setStatus("");
  };

  const { kpis, charts } = data;

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="rounded-xl border border-hairline bg-surface p-4 sm:p-5 shadow-[var(--shadow-card)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
              Administrative Overview
            </h1>
            {loading ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-medium text-[#2563EB] dark:bg-[#2563EB]/15 dark:text-[#60A5FA]">
                <Loader2 className="h-3 w-3 animate-spin" />
                Syncing
              </span>
            ) : null}
          </div>
          <p className="text-xs text-muted">
            Real-time database telemetry across student placements, company
            partnerships, and weekly reporting compliance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/internships"
            className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 text-xs font-medium text-ink hover:bg-subtle hover:border-hairline-strong transition-colors shadow-[var(--shadow-card)]"
          >
            <Clock className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
            Pending Approvals ({kpis.totalPendingApprovals})
          </Link>
          <Link
            href="/admin/reports"
            className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 text-xs font-medium text-ink hover:bg-subtle hover:border-hairline-strong transition-colors shadow-[var(--shadow-card)]"
          >
            <FileText className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
            Review Reports ({kpis.pendingWeeklyReports})
          </Link>
          <Link
            href="/admin/analytics"
            className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-medium text-white hover:bg-[#1D4ED8] transition-colors shadow-[0_1px_2px_rgba(9,9,11,0.18)]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Analytics &amp; Exports
          </Link>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-surface rounded-xl p-3 sm:p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Dataset Filters
          </p>
          {hasFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-7 px-2 text-xs text-[#DC3545] hover:bg-[#FEF2F2] dark:text-[#F87171] dark:hover:bg-[#DC3545]/15"
            >
              <RotateCcw className="h-3 w-3" />
              Reset filters
            </Button>
          ) : null}
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          <Select
            aria-label="Filter by academic year"
            value={academicYearId}
            onChange={(e) => {
              setAcademicYearId(e.target.value);
              setSemesterId("");
            }}
          >
            <option value="">All Years</option>
            {filterOptions.academicYears.map((y) => (
              <option key={y.id} value={y.id}>
                {y.name}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filter by semester"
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

          <Input
            aria-label="Filter by department"
            placeholder="Department..."
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          />

          <Select
            aria-label="Filter by company"
            value={companyId}
            onChange={(e) => setCompanyId(e.target.value)}
          >
            <option value="">All Companies</option>
            {filterOptions.companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filter by internship status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="APPROVED">Approved</option>
            <option value="REVISION_REQUIRED">Revision Required</option>
            <option value="REJECTED">Rejected</option>
            <option value="COMPLETED">Completed</option>
          </Select>
        </div>
      </div>

      {/* KPIs */}
      <StaggerGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StaggerItem>
          <StatCard
            label="Registered Students"
            value={kpis.totalRegisteredStudents}
            hint={`${kpis.studentsWithSubmittedInternships} with submitted internships`}
            icon={GraduationCap}
            tone="blue"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Active Internships"
            value={kpis.totalActiveInternships}
            hint={`${kpis.totalCompletedInternships} completed`}
            icon={CheckCircle2}
            tone="green"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Pending Approvals"
            value={kpis.totalPendingApprovals}
            hint="Submitted or under review"
            icon={Clock}
            tone="blue"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Registered Companies"
            value={kpis.totalUniqueCompanies}
            hint="Centralized company directory"
            icon={Building2}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Paid Internships"
            value={kpis.paidCount}
            hint={`${kpis.unpaidCount} unpaid`}
            icon={DollarSign}
            tone="green"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Chargeable Internships"
            value={kpis.chargeableCount}
            hint="Fee-bearing training tracks"
            icon={ClipboardList}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Pending Weekly Reports"
            value={kpis.pendingWeeklyReports}
            hint="Awaiting faculty review"
            icon={FileText}
            tone="blue"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Overdue Weekly Reports"
            value={kpis.overdueWeeklyReports}
            hint="Past due without submission"
            icon={AlertTriangle}
            tone={kpis.overdueWeeklyReports > 0 ? "red" : "default"}
          />
        </StaggerItem>
      </StaggerGrid>

      {/* Charts */}
      <AnalyticsChartsGrid data={charts} />

      {/* Recent Activities */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#2563EB]" />
              Recent System &amp; Review Activity
            </CardTitle>
            <CardDescription>
              Latest recorded audit events across student and coordinator
              workflows
            </CardDescription>
          </div>
          <Link
            href="/admin/audit-logs"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
          >
            Full Audit Log <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {recentActivities.length === 0 ? (
            <p className="p-6 text-sm text-muted">
              No audit activity recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-hairline">
              {recentActivities.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 sm:px-5 py-3 hover:bg-subtle/70 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Badge dot tone="info">
                      {item.action.replaceAll("_", " ")}
                    </Badge>
                    <p className="text-xs text-ink truncate">
                      <span className="font-medium">{item.actorName}</span> ·{" "}
                      <span className="text-muted">{item.entityType}</span>
                    </p>
                  </div>
                  <span className="text-xs text-dim tabular-nums shrink-0">
                    {formatDateTime(item.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
