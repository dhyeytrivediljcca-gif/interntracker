import type { InternshipStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { getAllWeekWindows } from "@/lib/utils/week";

export interface AnalyticsFilterInput {
  academicYearId?: string;
  semesterId?: string;
  department?: string;
  companyId?: string;
  status?: InternshipStatus;
}

export async function getAdminAnalytics(filters: AnalyticsFilterInput = {}) {
  const internshipWhere: Prisma.InternshipWhereInput = {};
  if (filters.academicYearId) internshipWhere.academicYearId = filters.academicYearId;
  if (filters.semesterId) internshipWhere.semesterId = filters.semesterId;
  if (filters.companyId) internshipWhere.companyId = filters.companyId;
  if (filters.status) internshipWhere.status = filters.status;
  if (filters.department) {
    internshipWhere.leader = {
      department: { equals: filters.department, mode: "insensitive" },
    };
  }

  const studentWhere: Prisma.StudentProfileWhereInput = {};
  if (filters.academicYearId) studentWhere.academicYearId = filters.academicYearId;
  if (filters.semesterId) studentWhere.semesterId = filters.semesterId;
  if (filters.department) {
    studentWhere.department = { equals: filters.department, mode: "insensitive" };
  }

  const now = new Date();

  const [
    totalRegisteredStudents,
    studentsWithSubmittedInternships,
    internships,
    totalUniqueCompanies,
    pendingWeeklyReports,
    explicitOverdueReports,
    submittedWeeklyReports,
  ] = await Promise.all([
    prisma.studentProfile.count({ where: studentWhere }),
    prisma.studentProfile.count({
      where: {
        ...studentWhere,
        OR: [
          {
            ledInternships: {
              some: { status: { not: "DRAFT" } },
            },
          },
          {
            memberships: {
              some: {
                invitationStatus: "CONFIRMED",
                internship: { status: { not: "DRAFT" } },
              },
            },
          },
        ],
      },
    }),
    prisma.internship.findMany({
      where: internshipWhere,
      select: {
        id: true,
        status: true,
        type: true,
        isChargeable: true,
        stipendApplicable: true,
        stipendAmount: true,
        startDate: true,
        endDate: true,
        studentId: true,
        company: { select: { id: true, name: true } },
        semester: { select: { id: true, name: true, number: true } },
        members: {
          where: { invitationStatus: "CONFIRMED" },
          select: { id: true, studentId: true },
        },
        weeklyReports: {
          select: {
            studentId: true,
            weekNumber: true,
            status: true,
          },
        },
      },
    }),
    prisma.company.count(),
    prisma.weeklyReport.count({
      where: {
        status: { in: ["SUBMITTED", "UNDER_REVIEW"] },
        internship: internshipWhere,
      },
    }),
    prisma.weeklyReport.count({
      where: {
        status: "OVERDUE",
        internship: internshipWhere,
      },
    }),
    prisma.weeklyReport.findMany({
      where: {
        status: { in: ["SUBMITTED", "UNDER_REVIEW", "APPROVED", "REVISION_REQUIRED"] },
        internship: internshipWhere,
      },
      select: { weekNumber: true, status: true },
    }),
  ]);

  let totalActiveInternships = 0;
  let totalCompletedInternships = 0;
  let totalPendingApprovals = 0;
  let paidCount = 0;
  let unpaidCount = 0;
  let chargeableCount = 0;
  let calculatedMissingPastDueReports = 0;

  const companyCounts = new Map<string, { name: string; students: number; internships: number }>();
  const semesterCounts = new Map<string, { name: string; count: number; order: number }>();
  const statusCounts = new Map<string, number>();

  const stipendBrackets = [
    { label: "Unpaid / None", count: 0 },
    { label: "₹1 - ₹10,000", count: 0 },
    { label: "₹10,001 - ₹25,000", count: 0 },
    { label: "₹25,001 - ₹50,000", count: 0 },
    { label: "₹50,000+", count: 0 },
  ];

  const expectedByWeek = new Map<number, number>();
  const submittedByWeek = new Map<number, number>();

  for (const item of internships) {
    const isCompletedPhase =
      item.status === "COMPLETED" ||
      (item.status === "APPROVED" && item.endDate < now);
    const isActivePhase = item.status === "APPROVED" && item.endDate >= now;

    if (isActivePhase) totalActiveInternships += 1;
    if (isCompletedPhase) totalCompletedInternships += 1;
    if (item.status === "SUBMITTED" || item.status === "UNDER_REVIEW") {
      totalPendingApprovals += 1;
    }

    if (item.type === "PAID") paidCount += 1;
    else unpaidCount += 1;

    if (item.isChargeable) chargeableCount += 1;

    statusCounts.set(item.status, (statusCounts.get(item.status) ?? 0) + 1);

    const teamSize = Math.max(1, item.members.length);
    const compEntry = companyCounts.get(item.company.id) ?? {
      name: item.company.name,
      students: 0,
      internships: 0,
    };
    compEntry.internships += 1;
    compEntry.students += teamSize;
    companyCounts.set(item.company.id, compEntry);

    const semEntry = semesterCounts.get(item.semester.id) ?? {
      name: item.semester.name,
      count: 0,
      order: item.semester.number,
    };
    semEntry.count += 1;
    semesterCounts.set(item.semester.id, semEntry);

    const stipend = item.stipendApplicable && item.stipendAmount
      ? Number(item.stipendAmount)
      : 0;
    if (stipend <= 0) stipendBrackets[0].count += 1;
    else if (stipend <= 10000) stipendBrackets[1].count += 1;
    else if (stipend <= 25000) stipendBrackets[2].count += 1;
    else if (stipend <= 50000) stipendBrackets[3].count += 1;
    else stipendBrackets[4].count += 1;

    if (item.status === "APPROVED" || item.status === "COMPLETED") {
      const windows = getAllWeekWindows(item.startDate, item.endDate, now);
      const memberIds = item.members
        .map((m) => m.studentId)
        .filter((id): id is string => Boolean(id));
      const participantIds =
        memberIds.length > 0 ? memberIds : [item.studentId];
      const reportStatusByKey = new Map(
        item.weeklyReports.map((r) => [`${r.studentId}:${r.weekNumber}`, r.status])
      );

      for (const win of windows) {
        if (win.isPastDue || win.isCurrent) {
          expectedByWeek.set(
            win.weekNumber,
            (expectedByWeek.get(win.weekNumber) ?? 0) + participantIds.length
          );
        }
        if (win.isPastDue) {
          for (const pid of participantIds) {
            const reportStatus = reportStatusByKey.get(`${pid}:${win.weekNumber}`);
            if (!reportStatus || reportStatus === "NOT_SUBMITTED") {
              calculatedMissingPastDueReports += 1;
            }
          }
        }
      }
    }
  }

  for (const r of submittedWeeklyReports) {
    submittedByWeek.set(r.weekNumber, (submittedByWeek.get(r.weekNumber) ?? 0) + 1);
  }

  const allWeekNumbers = Array.from(
    new Set([...expectedByWeek.keys(), ...submittedByWeek.keys()])
  )
    .sort((a, b) => a - b)
    .slice(0, 16);

  const weeklySubmissionTrend = allWeekNumbers.map((week) => {
    const expected = expectedByWeek.get(week) ?? 0;
    const submitted = submittedByWeek.get(week) ?? 0;
    const rate = expected > 0 ? Math.min(100, Math.round((submitted / expected) * 100)) : 0;
    return {
      week: `Week ${week}`,
      submitted,
      expected,
      rate,
    };
  });

  return {
    kpis: {
      totalRegisteredStudents,
      studentsWithSubmittedInternships,
      totalActiveInternships,
      totalCompletedInternships,
      totalPendingApprovals,
      totalUniqueCompanies,
      paidCount,
      unpaidCount,
      chargeableCount,
      pendingWeeklyReports,
      overdueWeeklyReports: Math.max(
        explicitOverdueReports,
        calculatedMissingPastDueReports
      ),
      totalInternships: internships.length,
    },
    charts: {
      paidVsUnpaid: [
        { name: "Paid", value: paidCount, color: "#2563EB" },
        { name: "Unpaid", value: unpaidCount, color: "#64748B" },
      ],
      companyDistribution: Array.from(companyCounts.values())
        .sort((a, b) => b.students - a.students)
        .slice(0, 10),
      semesterDistribution: Array.from(semesterCounts.values()).sort(
        (a, b) => a.order - b.order
      ),
      statusDistribution: Array.from(statusCounts.entries()).map(
        ([status, count]) => ({
          status: status.replaceAll("_", " "),
          rawStatus: status,
          count,
        })
      ),
      weeklySubmissionTrend,
      stipendDistribution: stipendBrackets,
    },
  };
}
