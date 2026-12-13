import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, HttpError, requireApiUser } from "@/lib/permissions";
import { internshipReviewSchema } from "@/lib/validations/admin";
import { logAudit } from "@/services/audit.service";
import { createNotification } from "@/services/notification.service";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const { id } = await context.params;

    const [internship, auditHistory] = await Promise.all([
      prisma.internship.findUnique({
        where: { id },
        include: {
          company: true,
          academicYear: true,
          semester: true,
          leader: {
            include: { user: { select: { id: true, name: true, email: true } } },
          },
          members: {
            orderBy: [{ isLeader: "desc" }, { createdAt: "asc" }],
            include: {
              student: {
                include: { user: { select: { id: true, name: true, email: true } } },
              },
            },
          },
          documents: true,
          reviewedBy: {
            include: { user: { select: { name: true, email: true } } },
          },
        },
      }),
      prisma.auditLog.findMany({
        where: { entityType: "Internship", entityId: id },
        orderBy: { createdAt: "desc" },
        include: {
          actor: { select: { id: true, name: true, email: true, role: true } },
        },
      }),
    ]);

    if (!internship) {
      return NextResponse.json({ error: "Internship not found" }, { status: 404 });
    }

    return NextResponse.json({ internship, auditHistory });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    if (!admin.adminProfile) {
      throw new HttpError(400, "Admin profile not configured.");
    }

    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = internshipReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid review decision" },
        { status: 400 }
      );
    }

    const existing = await prisma.internship.findUnique({
      where: { id },
      include: {
        leader: { include: { user: { select: { id: true, name: true } } } },
        members: {
          where: { invitationStatus: "CONFIRMED" },
          include: { student: { select: { userId: true } } },
        },
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Internship not found" }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const saved = await tx.internship.update({
        where: { id },
        data: {
          status: parsed.data.decision,
          adminRemarks: parsed.data.remarks?.trim() || null,
          reviewedAt: new Date(),
          reviewedById: admin.adminProfile!.id,
        },
      });

      // Lock academic identifiers once an internship is approved
      if (parsed.data.decision === "APPROVED") {
        await tx.studentProfile.update({
          where: { id: existing.studentId },
          data: { isAcademicLocked: true },
        });
        await tx.company.update({
          where: { id: existing.companyId },
          data: { isVerified: true },
        });
      }

      return saved;
    });

    await logAudit({
      actorId: admin.id,
      action: `INTERNSHIP_${parsed.data.decision}`,
      entityType: "Internship",
      entityId: updated.id,
      metadata: {
        previousStatus: existing.status,
        newStatus: parsed.data.decision,
        remarks: parsed.data.remarks ?? null,
      },
    });

    const recipientUserIds = new Set<string>([existing.leader.user.id]);
    for (const member of existing.members) {
      if (member.student?.userId) recipientUserIds.add(member.student.userId);
    }

    const titleMap: Record<string, string> = {
      UNDER_REVIEW: "Internship Application Under Review",
      APPROVED: "Internship Application Approved",
      REJECTED: "Internship Application Rejected",
      REVISION_REQUIRED: "Internship Revision Requested",
      COMPLETED: "Internship Marked Completed",
    };

    for (const uid of recipientUserIds) {
      await createNotification({
        userId: uid,
        type: "INTERNSHIP_STATUS",
        title: titleMap[parsed.data.decision] ?? "Internship Status Updated",
        message: parsed.data.remarks
          ? `Status for "${existing.title}" updated to ${parsed.data.decision.replaceAll("_", " ")}. Remarks: ${parsed.data.remarks}`
          : `Status for "${existing.title}" updated to ${parsed.data.decision.replaceAll("_", " ")}.`,
        linkUrl: "/student/internship",
        sendEmailCopy:
          parsed.data.decision === "APPROVED" ||
          parsed.data.decision === "REVISION_REQUIRED" ||
          parsed.data.decision === "REJECTED",
      });
    }

    return NextResponse.json({ internship: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
