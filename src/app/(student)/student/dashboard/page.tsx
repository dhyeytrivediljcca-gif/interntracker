import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Users,
} from "lucide-react";
import { StaggerGrid, StaggerItem } from "@/components/shared/motion";
import { StatCard } from "@/components/shared/stat-card";
import {
  Badge,
  formatStatusLabel,
  getStatusBadgeTone,
} from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/db/prisma";
import { requireStudentPage } from "@/lib/permissions";
import { formatDate, formatDateTime } from "@/lib/utils/format";
import { getStudentCurrentInternship } from "@/services/internship.service";
import { getStudentWeeklyReportingContext } from "@/services/weekly-report.service";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const { user, profile } = await requireStudentPage();

  const [internship, reporting, recentNotifications] = await Promise.all([
    getStudentCurrentInternship(profile.id),
    getStudentWeeklyReportingContext(profile.id),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const submittedCount = reporting.slots.filter(
    (s) =>
      s.report &&
      ["SUBMITTED", "UNDER_REVIEW", "APPROVED", "REVISION_REQUIRED"].includes(
        s.report.status
      )
  ).length;

  const pendingSlots = reporting.slots.filter(
    (s) =>
      !s.isFuture &&
      (!s.report ||
        s.effectiveStatus === "NOT_SUBMITTED" ||
        s.effectiveStatus === "OVERDUE" ||
        s.effectiveStatus === "REVISION_REQUIRED")
  );

  const pendingCount = pendingSlots.length;
  const totalWeeks = internship?.durationWeeks ?? 0;
  const progressPct =
    totalWeeks > 0 ? Math.min(100, Math.round((submittedCount / totalWeeks) * 100)) : 0;

  const profileIncomplete =
    !profile.enrollmentNo || !profile.semesterId || !profile.academicYearId;

  return (
    <div className="space-y-5">
      {/* Welcome Banner */}
      <div className="rounded-xl border border-hairline bg-surface p-4 sm:p-5 shadow-[var(--shadow-card)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
              Welcome back, {user.name}
            </h1>
            {internship ? (
              <Badge dot tone={getStatusBadgeTone(internship.status)}>
                {formatStatusLabel(internship.status)}
              </Badge>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="rounded-md border border-hairline bg-subtle px-2.5 py-1 font-mono text-ink">
              {profile.enrollmentNo ?? "Enrollment pending"}
            </span>
            <span className="rounded-md border border-hairline bg-subtle px-2.5 py-1">
              {profile.semester?.name ?? "Semester not set"}
            </span>
            <span className="rounded-md border border-hairline bg-subtle px-2.5 py-1">
              {profile.academicYear?.name ?? "2026-2027"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {internship?.status === "APPROVED" ? (
            <Link
              href="/student/weekly-reports"
              className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-medium text-white hover:bg-[#1D4ED8] shadow-[0_1px_2px_rgba(9,9,11,0.18)] transition-colors"
            >
              <FileText className="h-3.5 w-3.5" />
              Submit Weekly Report
            </Link>
          ) : (
            <Link
              href="/student/internship"
              className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-medium text-white hover:bg-[#1D4ED8] shadow-[0_1px_2px_rgba(9,9,11,0.18)] transition-colors"
            >
              <ClipboardList className="h-3.5 w-3.5" />
              {internship ? "View Internship" : "Register Internship"}
            </Link>
          )}
        </div>
      </div>

      {profileIncomplete ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-sm text-[#92400E] dark:border-[#F59E0B]/30 dark:bg-[#D97706]/15 dark:text-[#FBBF24]">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-[#D97706] dark:text-[#FBBF24]" />
            <div>
              <p className="font-semibold">Complete your academic profile</p>
              <p className="text-xs mt-0.5 opacity-90">
                Add your enrollment number, department, and semester before
                registering your internship.
              </p>
            </div>
          </div>
          <Link
            href="/student/profile"
            className="inline-flex h-10 sm:h-9 shrink-0 items-center rounded-lg bg-surface border border-[#FDE68A] dark:border-[#F59E0B]/30 px-3.5 text-xs font-semibold text-[#92400E] dark:text-[#FBBF24] hover:bg-subtle"
          >
            Complete Profile
          </Link>
        </div>
      ) : null}

      <StaggerGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StaggerItem>
          <StatCard
            label="Internship Status"
            value={
              internship ? formatStatusLabel(internship.status) : "Not Registered"
            }
            hint={internship ? internship.company.name : "No application yet"}
            icon={ClipboardList}
            tone={
              internship?.status === "APPROVED"
                ? "green"
                : internship?.status === "REJECTED"
                  ? "red"
                  : "blue"
            }
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Company & Role"
            value={internship ? internship.role : "—"}
            hint={
              internship ? internship.company.name : "Register to link company"
            }
            icon={Building2}
            tone="default"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Reports Submitted"
            value={submittedCount}
            hint={
              internship
                ? `${progressPct}% of ${totalWeeks} planned weeks`
                : "Starts after approval"
            }
            icon={CheckCircle2}
            tone="green"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Reports Pending"
            value={pendingCount}
            hint={
              pendingCount > 0
                ? "Due or awaiting revision"
                : "All current weeks up to date"
            }
            icon={Clock}
            tone={pendingCount > 0 ? "red" : "default"}
          />
        </StaggerItem>
      </StaggerGrid>

      <div className="grid gap-5 lg:grid-cols-12 items-start">
        {/* Left: Internship + Progress + Deadlines */}
        <div className="lg:col-span-7 space-y-5">
          <Card interactive>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Internship &amp; Progress Overview</CardTitle>
              {internship ? (
                <Badge dot tone={getStatusBadgeTone(internship.status)}>
                  {formatStatusLabel(internship.status)}
                </Badge>
              ) : null}
            </CardHeader>
            <CardContent>
              {internship ? (
                <div className="space-y-4">
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div>
                      <p className="text-[11px] text-muted">Internship Title</p>
                      <p className="text-[13px] font-medium text-ink">
                        {internship.title}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted">Company Name</p>
                      <p className="text-[13px] font-medium text-ink">
                        {internship.company.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted">Role / Designation</p>
                      <p className="text-[13px] font-medium text-ink">
                        {internship.role}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted">Duration</p>
                      <p className="text-[13px] font-medium text-ink flex items-center gap-1.5 tabular-nums">
                        <Calendar className="h-3.5 w-3.5 text-muted" />
                        {formatDate(internship.startDate)} –{" "}
                        {formatDate(internship.endDate)} (
                        {internship.durationWeeks} wks)
                      </p>
                    </div>
                  </div>

                  {/* Weekly Completion Progress Bar */}
                  <div className="rounded-xl border border-hairline bg-subtle p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-ink">
                        Weekly Reporting Progress
                      </span>
                      <span className="font-mono text-[#2563EB] dark:text-[#60A5FA] font-semibold tabular-nums">
                        {submittedCount} / {totalWeeks} weeks ({progressPct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-hairline overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  {internship.adminRemarks ? (
                    <div className="rounded-xl border border-[#BFDBFE]/70 bg-[#EFF6FF]/60 dark:border-[#3B82F6]/30 dark:bg-[#2563EB]/15 p-3.5 text-xs text-ink">
                      <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                        Coordinator Remarks:{" "}
                      </span>
                      {internship.adminRemarks}
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-4 pt-1 border-t border-hairline">
                    <Link
                      href="/student/internship"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                    >
                      Manage Registration <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href="/student/team"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                    >
                      <Users className="h-3.5 w-3.5" />
                      Team ({internship.members.length} / 6)
                    </Link>
                    <Link
                      href="/student/company"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
                    >
                      Company Details
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 py-4">
                  <p className="text-sm text-muted">
                    You have not registered an internship for{" "}
                    {profile.academicYear?.name ?? "2026-2027"} yet. Complete
                    your profile and submit your internship, company, and team
                    details.
                  </p>
                  <Link
                    href="/student/internship"
                    className="inline-flex h-10 sm:h-9 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-xs font-medium text-white hover:bg-[#1D4ED8]"
                  >
                    Start Internship Registration
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {pendingSlots.length > 0 ? (
            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle>Pending Report Deadlines</CardTitle>
                <Link
                  href="/student/weekly-reports"
                  className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                >
                  Submit now →
                </Link>
              </CardHeader>
              <CardContent className="divide-y divide-hairline">
                {pendingSlots.slice(0, 3).map((slot) => (
                  <div
                    key={slot.weekNumber}
                    className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-ink">
                        Week {slot.weekNumber}
                      </p>
                      <p className="text-muted tabular-nums">
                        Due {formatDate(slot.weekEndDate)}
                      </p>
                    </div>
                    <Badge dot tone={getStatusBadgeTone(slot.effectiveStatus)}>
                      {formatStatusLabel(slot.effectiveStatus)}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}
        </div>

        {/* Right: Recent Notifications */}
        <Card className="lg:col-span-5 flex flex-col" interactive>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" />
              Recent Notifications
            </CardTitle>
            <Link
              href="/student/notifications"
              className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {recentNotifications.length === 0 ? (
              <p className="text-sm text-muted py-4">
                No notifications yet.
              </p>
            ) : (
              <div className="divide-y divide-hairline">
                {recentNotifications.map((n) => (
                  <div key={n.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-ink">
                        {n.title}
                      </p>
                      {!n.isRead ? (
                        <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs text-muted line-clamp-2">
                      {n.message}
                    </p>
                    <p className="mt-1 text-[11px] text-dim tabular-nums">
                      {formatDateTime(n.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
