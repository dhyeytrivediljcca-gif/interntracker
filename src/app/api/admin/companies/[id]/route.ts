import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, requireApiUser } from "@/lib/permissions";
import { logAudit } from "@/services/audit.service";

import { PHONE_10_REGEX } from "@/lib/validations/common";

const patchCompanySchema = z.object({
  isVerified: z.boolean().optional(),
  contactPerson: z.string().trim().max(100).optional(),
  contactPersonPhone: z
    .string()
    .trim()
    .regex(PHONE_10_REGEX, "Enter a valid 10-digit phone number (optional +91)")
    .optional(),
  contactPersonEmail: z.string().trim().toLowerCase().email().optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const { id } = await context.params;

    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        internships: {
          orderBy: { createdAt: "desc" },
          include: {
            semester: true,
            academicYear: true,
            leader: {
              include: { user: { select: { name: true, email: true } } },
            },
            members: {
              orderBy: [{ isLeader: "desc" }, { createdAt: "asc" }],
            },
          },
        },
      },
    });

    if (!company) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    const now = new Date();
    let totalStudents = 0;
    let activeInternships = 0;
    let completedInternships = 0;
    let pendingInternships = 0;

    for (const item of company.internships) {
      const confirmedMembers = item.members.filter(
        (m) => m.invitationStatus === "CONFIRMED"
      );
      totalStudents += Math.max(1, confirmedMembers.length);

      if (
        item.status === "COMPLETED" ||
        (item.status === "APPROVED" && item.endDate < now)
      ) {
        completedInternships += 1;
      } else if (item.status === "APPROVED") {
        activeInternships += 1;
      } else if (item.status === "SUBMITTED" || item.status === "UNDER_REVIEW") {
        pendingInternships += 1;
      }
    }

    return NextResponse.json({
      company,
      stats: {
        totalStudents,
        activeInternships,
        completedInternships,
        pendingInternships,
        totalInternships: company.internships.length,
      },
    });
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
    const parsed = patchCompanySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const updated = await prisma.company.update({
      where: { id },
      data: parsed.data,
    });

    await logAudit({
      actorId: admin.id,
      action: "COMPANY_UPDATED",
      entityType: "Company",
      entityId: updated.id,
      metadata: parsed.data,
    });

    return NextResponse.json({ company: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
