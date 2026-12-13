import {
  WeeklyReportsClient,
  type SerializedSlot,
} from "@/components/student/weekly-reports-client";
import { requireStudentPage } from "@/lib/permissions";
import { getStudentWeeklyReportingContext } from "@/services/weekly-report.service";

export const dynamic = "force-dynamic";

export default async function StudentWeeklyReportsPage() {
  const { profile } = await requireStudentPage();
  const context = await getStudentWeeklyReportingContext(profile.id);

  const slots: SerializedSlot[] = context.slots.map((s) => ({
    weekNumber: s.weekNumber,
    weekStartDate: s.weekStartDate.toISOString(),
    weekEndDate: s.weekEndDate.toISOString(),
    isCurrent: s.isCurrent,
    isPastDue: s.isPastDue,
    isFuture: s.isFuture,
    effectiveStatus: s.effectiveStatus,
    report: s.report
      ? {
          id: s.report.id,
          tasksAssigned: s.report.tasksAssigned,
          activitiesPerformed: s.report.activitiesPerformed,
          keyLearnings: s.report.keyLearnings,
          additionalRemarks: s.report.additionalRemarks,
          status: s.report.status,
          submittedAt: s.report.submittedAt
            ? s.report.submittedAt.toISOString()
            : null,
          reviewedAt: s.report.reviewedAt
            ? s.report.reviewedAt.toISOString()
            : null,
          reopenedAt: s.report.reopenedAt
            ? s.report.reopenedAt.toISOString()
            : null,
          isLocked: s.report.isLocked,
          feedbacks: s.report.feedbacks.map((f) => ({
            id: f.id,
            decision: f.decision,
            comment: f.comment,
            createdAt: f.createdAt.toISOString(),
            adminName: f.admin.user.name,
          })),
          documents: s.report.documents.map((d) => ({
            id: d.id,
            originalName: d.originalName,
          })),
        }
      : null,
  }));

  return (
    <WeeklyReportsClient
      internship={
        context.internship
          ? {
              id: context.internship.id,
              title: context.internship.title,
              companyName: context.internship.company.name,
              startDate: context.internship.startDate.toISOString(),
              endDate: context.internship.endDate.toISOString(),
              durationWeeks: context.internship.durationWeeks,
            }
          : null
      }
      currentWeek={context.currentWeek}
      slots={slots}
    />
  );
}
