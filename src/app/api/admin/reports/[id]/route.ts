import { NextResponse } from "next/server";
import type { WeeklyReportStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, HttpError, requireApiUser } from "@/lib/permissions";
import { weeklyReportReviewSchema } from "@/lib/validations/admin";
import { logAudit } from "@/services/audit.service";
import { createNotification } from "@/services/notification.service";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    if (!admin.adminProfile) {
      throw new HttpError(400, "Admin profile missing.");
    }

    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = weeklyReportReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid report action" },
        { status: 400 }
      );
    }

    const existing = await prisma.weeklyReport.findUnique({
      where: { id },
      include: {
        student: { include: { user: { select: { id: true, name: true } } } },
        internship: { select: { id: true, title: true } },
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Weekly report not found" }, { status: 404 });
    }

    const isReopen = parsed.data.action === "REOPEN";
    const nextStatus: WeeklyReportStatus =
      parsed.data.action === "REOPEN"
        ? "REVISION_REQUIRED"
        : parsed.data.action;

    const updated = await prisma.$transaction(async (tx) => {
      const report = await tx.weeklyReport.update({
        where: { id },
        data: {
          status: nextStatus,
          reviewedAt: new Date(),
          reopenedAt: isReopen ? new Date() : existing.reopenedAt,
          isLocked: nextStatus === "APPROVED",
        },
      });

      if (parsed.data.comment && parsed.data.comment.trim().length > 0) {
        await tx.reportFeedback.create({
          data: {
            weeklyReportId: report.id,
            adminId: admin.adminProfile!.id,
            decision: nextStatus,
            comment: parsed.data.comment.trim(),
          },
        });
      }

      return report;
    });

    await logAudit({
      actorId: admin.id,
      action: isReopen
        ? "WEEKLY_REPORT_REOPENED"
        : `WEEKLY_REPORT_${nextStatus}`,
      entityType: "WeeklyReport",
      entityId: updated.id,
      metadata: {
        weekNumber: existing.weekNumber,
        comment: parsed.data.comment ?? null,
      },
    });

    await createNotification({
      userId: existing.student.user.id,
      type: "REPORT_STATUS",
      title: isReopen
        ? `Week ${existing.weekNumber} Report Reopened`
        : `Week ${existing.weekNumber} Report ${nextStatus.replaceAll("_", " ")}`,
      message: parsed.data.comment
        ? `Week ${existing.weekNumber} (${existing.internship.title}): ${parsed.data.comment}`
        : `Your Week ${existing.weekNumber} report for "${existing.internship.title}" is now ${nextStatus.replaceAll("_", " ")}.`,
      linkUrl: "/student/weekly-reports",
      sendEmailCopy: nextStatus === "APPROVED" || nextStatus === "REVISION_REQUIRED",
    });

    return NextResponse.json({ report: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
