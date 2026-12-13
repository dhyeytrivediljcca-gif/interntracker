import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, requireApiUser } from "@/lib/permissions";
import { logAudit } from "@/services/audit.service";

const updateStudentFlagsSchema = z.object({
  isAcademicLocked: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const { id } = await context.params;

    const student = await prisma.studentProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            isActive: true,
            emailVerified: true,
            lastLoginAt: true,
            createdAt: true,
          },
        },
        academicYear: true,
        semester: true,
        ledInternships: {
          orderBy: { createdAt: "desc" },
          include: {
            company: true,
            members: { orderBy: [{ isLeader: "desc" }, { createdAt: "asc" }] },
            documents: true,
          },
        },
        memberships: {
          orderBy: { createdAt: "desc" },
          include: {
            internship: {
              include: {
                company: true,
                members: { orderBy: [{ isLeader: "desc" }, { createdAt: "asc" }] },
              },
            },
          },
        },
        weeklyReports: {
          orderBy: [{ weekNumber: "desc" }],
          include: {
            internship: { select: { id: true, title: true } },
            feedbacks: {
              orderBy: { createdAt: "desc" },
              include: { admin: { include: { user: { select: { name: true } } } } },
            },
          },
        },
      },
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    return NextResponse.json({ student });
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
    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = updateStudentFlagsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const student = await prisma.studentProfile.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      if (parsed.data.isAcademicLocked !== undefined) {
        await tx.studentProfile.update({
          where: { id: student.id },
          data: { isAcademicLocked: parsed.data.isAcademicLocked },
        });
      }
      if (parsed.data.isActive !== undefined) {
        await tx.user.update({
          where: { id: student.userId },
          data: { isActive: parsed.data.isActive },
        });
      }
    });

    await logAudit({
      actorId: admin.id,
      action: "STUDENT_FLAGS_UPDATED",
      entityType: "StudentProfile",
      entityId: student.id,
      metadata: parsed.data,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
