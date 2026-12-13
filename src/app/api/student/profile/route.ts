import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, requireApiUser } from "@/lib/permissions";
import { sanitizeText } from "@/lib/security/sanitize";
import { studentProfileSchema } from "@/lib/validations/profile";
import { logAudit } from "@/services/audit.service";

export async function GET() {
  try {
    const apiUser = await requireApiUser(["STUDENT"]);
    const profile = await prisma.studentProfile.findUnique({
      where: { userId: apiUser.id },
      include: {
        user: {
          select: { id: true, name: true, email: true, emailVerified: true },
        },
        academicYear: true,
        semester: true,
      },
    });
    const academicYears = await prisma.academicYear.findMany({
      orderBy: [{ isDefault: "desc" }, { name: "desc" }],
      include: {
        semesters: {
          where: { isActive: true },
          orderBy: { number: "asc" },
        },
      },
    });

    return NextResponse.json({ profile, academicYears });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    const apiUser = await requireApiUser(["STUDENT"]);
    const body = await req.json().catch(() => null);
    const parsed = studentProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid profile data",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const existing = await prisma.studentProfile.findUnique({
      where: { userId: apiUser.id },
    });

    const enrollmentNo = parsed.data.enrollmentNo.toUpperCase();

    // Enforce unique enrollment number across students
    const duplicateEnrollment = await prisma.studentProfile.findFirst({
      where: {
        enrollmentNo,
        userId: { not: apiUser.id },
      },
    });
    if (duplicateEnrollment) {
      return NextResponse.json(
        { error: "This enrollment number is already registered to another student." },
        { status: 409 }
      );
    }

    // Verify semester belongs to chosen academic year
    const semester = await prisma.semester.findFirst({
      where: {
        id: parsed.data.semesterId,
        academicYearId: parsed.data.academicYearId,
      },
    });
    if (!semester) {
      return NextResponse.json(
        { error: "Selected semester does not belong to the chosen academic year." },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: apiUser.id },
        data: { name: sanitizeText(parsed.data.name) },
      });

      // If academic identifiers are locked by admin verification, only allow personal fields
      if (existing?.isAcademicLocked) {
        return tx.studentProfile.update({
          where: { userId: apiUser.id },
          data: {
            contactNumber: sanitizeText(parsed.data.contactNumber),
            profilePhotoUrl: parsed.data.profilePhotoUrl || null,
          },
          include: {
            user: { select: { id: true, name: true, email: true } },
            academicYear: true,
            semester: true,
          },
        });
      }

      const saved = await tx.studentProfile.upsert({
        where: { userId: apiUser.id },
        update: {
          enrollmentNo,
          contactNumber: sanitizeText(parsed.data.contactNumber),
          course: sanitizeText(parsed.data.course),
          department: sanitizeText(parsed.data.department),
          semesterId: parsed.data.semesterId,
          academicYearId: parsed.data.academicYearId,
          profilePhotoUrl: parsed.data.profilePhotoUrl || null,
        },
        create: {
          userId: apiUser.id,
          enrollmentNo,
          contactNumber: sanitizeText(parsed.data.contactNumber),
          course: sanitizeText(parsed.data.course),
          department: sanitizeText(parsed.data.department),
          semesterId: parsed.data.semesterId,
          academicYearId: parsed.data.academicYearId,
          profilePhotoUrl: parsed.data.profilePhotoUrl || null,
        },
        include: {
          user: { select: { id: true, name: true, email: true } },
          academicYear: true,
          semester: true,
        },
      });

      // Link any pending team invitations matching this student's enrollment number
      await tx.internshipMember.updateMany({
        where: {
          enrollmentNo,
          studentId: null,
        },
        data: { studentId: saved.id },
      });

      return saved;
    });

    await logAudit({
      actorId: apiUser.id,
      action: "STUDENT_PROFILE_UPDATED",
      entityType: "StudentProfile",
      entityId: updated.id,
    });

    return NextResponse.json({
      profile: updated,
      academicLocked: existing?.isAcademicLocked ?? false,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
