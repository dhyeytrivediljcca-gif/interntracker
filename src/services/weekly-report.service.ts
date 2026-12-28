import type { WeeklyReportStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import {
  getAllWeekWindows,
  getCurrentWeekNumber,
  getWeekWindow,
} from "@/lib/utils/week";
import type { WeeklyReportInput } from "@/lib/validations/weekly-report";
import { logAudit } from "@/services/audit.service";
import { notifyAllAdmins } from "@/services/notification.service";

export interface WeeklyReportSlot {
  weekNumber: number;
  weekStartDate: Date;
  weekEndDate: Date;
  isCurrent: boolean;
  isPastDue: boolean;
  isFuture: boolean;
  effectiveStatus: WeeklyReportStatus;
  report: {
    id: string;
    tasksAssigned: string;
    activitiesPerformed: string;
    keyLearnings: string;
    additionalRemarks: string | null;
    status: WeeklyReportStatus;
    submittedAt: Date | null;
    reviewedAt: Date | null;
    reopenedAt: Date | null;
    isLocked: boolean;
    feedbacks: Array<{
      id: string;
      decision: WeeklyReportStatus;
      comment: string;
      createdAt: Date;
      admin: { user: { name: string } };
    }>;
    documents: Array<{
      id: string;
      originalName: string;
      mimeType: string;
      sizeBytes: number;
    }>;
  } | null;
}

export async function getStudentWeeklyReportingContext(studentProfileId: string) {
  const internship = await prisma.internship.findFirst({
    where: {
      status: { in: ["APPROVED", "COMPLETED"] },
      OR: [
        { studentId: studentProfileId },
        {
          members: {
            some: {
              studentId: studentProfileId,
              invitationStatus: "CONFIRMED",
            },
          },
        },
      ],
    },
    orderBy: { startDate: "desc" },
    include: {
      company: { select: { id: true, name: true } },
    },
  });

  if (!internship) {
    return { internship: null, currentWeek: 1, slots: [] as WeeklyReportSlot[] };
  }

  const reports = await prisma.weeklyReport.findMany({
    where: {
      internshipId: internship.id,
      studentId: studentProfileId,
    },
    orderBy: { weekNumber: "asc" },
    include: {
      feedbacks: {
        orderBy: { createdAt: "desc" },
        include: {
          admin: { include: { user: { select: { name: true } } } },
        },
      },
      documents: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          originalName: true,
          mimeType: true,
          sizeBytes: true,
        },
      },
    },
  });

  const reportByWeek = new Map(reports.map((r) => [r.weekNumber, r]));
  const windows = getAllWeekWindows(internship.startDate, internship.endDate);
  const currentWeek = getCurrentWeekNumber(
    internship.startDate,
    internship.endDate
  );

  const slots: WeeklyReportSlot[] = windows.map((win) => {
    const existing = reportByWeek.get(win.weekNumber) ?? null;
    let effectiveStatus: WeeklyReportStatus = existing?.status ?? "NOT_SUBMITTED";
    if (
      win.isPastDue &&
      (!existing || existing.status === "NOT_SUBMITTED")
    ) {
      effectiveStatus = "OVERDUE";
    }

    return {
      ...win,
      effectiveStatus,
      report: existing
        ? {
            id: existing.id,
            tasksAssigned: existing.tasksAssigned,
            activitiesPerformed: existing.activitiesPerformed,
            keyLearnings: existing.keyLearnings,
            additionalRemarks: existing.additionalRemarks,
            status: existing.status,
            submittedAt: existing.submittedAt,
            reviewedAt: existing.reviewedAt,
            reopenedAt: existing.reopenedAt,
            isLocked: existing.isLocked,
            feedbacks: existing.feedbacks,
            documents: existing.documents,
          }
        : null,
    };
  });

  return { internship, currentWeek, slots };
}

export async function upsertStudentWeeklyReport(params: {
  actorUserId: string;
  actorName: string;
  studentProfileId: string;
  input: WeeklyReportInput;
}) {
  const { actorUserId, actorName, studentProfileId, input } = params;

  const internship = await prisma.internship.findFirst({
    where: {
      id: input.internshipId,
      status: { in: ["APPROVED", "COMPLETED"] },
      OR: [
        { studentId: studentProfileId },
        {
          members: {
            some: {
              studentId: studentProfileId,
              invitationStatus: "CONFIRMED",
            },
          },
        },
      ],
    },
  });

  if (!internship) {
    throw new Error(
      "Approved internship not found or you are not an active team member."
    );
  }

  if (input.weekNumber < 1 || input.weekNumber > internship.durationWeeks) {
    throw new Error(
      `Week number must be between 1 and ${internship.durationWeeks} for this internship.`
    );
  }

  const weekWindow = getWeekWindow(
    internship.startDate,
    internship.endDate,
    input.weekNumber
  );

  const existing = await prisma.weeklyReport.findUnique({
    where: {
      internshipId_studentId_weekNumber: {
        internshipId: internship.id,
        studentId: studentProfileId,
        weekNumber: input.weekNumber,
      },
    },
  });

  if (existing && (existing.status === "APPROVED" || existing.isLocked)) {
    throw new Error(
      "This weekly report is approved and locked. An administrator must reopen it before you can make changes."
    );
  }

  if (
    existing &&
    (existing.status === "SUBMITTED" || existing.status === "UNDER_REVIEW") &&
    input.action === "DRAFT"
  ) {
    throw new Error(
      "A submitted report cannot be reverted to draft unless revision is requested."
    );
  }

  const nextStatus: WeeklyReportStatus =
    input.action === "SUBMITTED" ? "SUBMITTED" : "NOT_SUBMITTED";

  const saved = await prisma.$transaction(async (tx) => {
    const report = existing
      ? await tx.weeklyReport.update({
          where: { id: existing.id },
          data: {
            tasksAssigned: input.tasksAssigned.trim(),
            activitiesPerformed: input.activitiesPerformed.trim(),
            keyLearnings: input.keyLearnings.trim(),
            additionalRemarks: input.additionalRemarks?.trim() || null,
            status: nextStatus,
            submittedAt:
              nextStatus === "SUBMITTED" ? new Date() : existing.submittedAt,
          },
        })
      : await tx.weeklyReport.create({
          data: {
            internshipId: internship.id,
            studentId: studentProfileId,
            weekNumber: input.weekNumber,
            weekStartDate: weekWindow.weekStartDate,
            weekEndDate: weekWindow.weekEndDate,
            tasksAssigned: input.tasksAssigned.trim(),
            activitiesPerformed: input.activitiesPerformed.trim(),
            keyLearnings: input.keyLearnings.trim(),
            additionalRemarks: input.additionalRemarks?.trim() || null,
            status: nextStatus,
            submittedAt: nextStatus === "SUBMITTED" ? new Date() : null,
          },
        });

    if (input.attachmentDocumentId) {
      const attached = await tx.internshipDocument.updateMany({
        where: {
          id: input.attachmentDocumentId,
          uploadedById: actorUserId,
        },
        data: {
          internshipId: internship.id,
          weeklyReportId: report.id,
        },
      });
      if (attached.count > 0) {
        // Unlink the attachment this one replaces
        await tx.internshipDocument.updateMany({
          where: {
            weeklyReportId: report.id,
            id: { not: input.attachmentDocumentId },
          },
          data: { internshipId: null, weeklyReportId: null },
        });
      }
    }

    return report;
  });

  await logAudit({
    actorId: actorUserId,
    action:
      nextStatus === "SUBMITTED"
        ? "WEEKLY_REPORT_SUBMITTED"
        : "WEEKLY_REPORT_DRAFT_SAVED",
    entityType: "WeeklyReport",
    entityId: saved.id,
    metadata: { weekNumber: input.weekNumber, internshipId: internship.id },
  });

  if (nextStatus === "SUBMITTED") {
    await notifyAllAdmins({
      type: "REPORT_STATUS",
      title: `Week ${input.weekNumber} Report Submitted`,
      message: `${actorName} submitted Week ${input.weekNumber} progress report for "${internship.title}".`,
      linkUrl: `/admin/reports?reportId=${saved.id}`,
    });
  }

  return saved;
}
