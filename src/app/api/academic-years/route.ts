import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, requireApiUser } from "@/lib/permissions";
import { academicYearSchema } from "@/lib/validations/admin";
import { logAudit } from "@/services/audit.service";

export async function GET() {
  try {
    await requireApiUser();
    const years = await prisma.academicYear.findMany({
      orderBy: [{ isDefault: "desc" }, { name: "desc" }],
      include: {
        semesters: {
          orderBy: { number: "asc" },
        },
      },
    });
    return NextResponse.json({ academicYears: years });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const body = await req.json().catch(() => null);
    const parsed = academicYearSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid academic year data" },
        { status: 400 }
      );
    }

    const existing = await prisma.academicYear.findUnique({
      where: { name: parsed.data.name },
    });
    if (existing) {
      return NextResponse.json(
        { error: `Academic year ${parsed.data.name} already exists.` },
        { status: 409 }
      );
    }

    const created = await prisma.$transaction(async (tx) => {
      if (parsed.data.isDefault) {
        await tx.academicYear.updateMany({ data: { isDefault: false } });
      }
      if (parsed.data.isActive) {
        await tx.academicYear.updateMany({ data: { isActive: false } });
      }
      const year = await tx.academicYear.create({
        data: {
          name: parsed.data.name,
          startDate: new Date(parsed.data.startDate),
          endDate: new Date(parsed.data.endDate),
          isActive: parsed.data.isActive,
          isDefault: parsed.data.isDefault,
          semesters: {
            create: [
              { name: "Semester 6", number: 6, isActive: true },
              { name: "Semester 7", number: 7, isActive: true },
              { name: "Semester 8", number: 8, isActive: true },
            ],
          },
        },
        include: { semesters: true },
      });
      return year;
    });

    await logAudit({
      actorId: user.id,
      action: "ACADEMIC_YEAR_CREATED",
      entityType: "AcademicYear",
      entityId: created.id,
      metadata: { name: created.name },
    });

    return NextResponse.json({ academicYear: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
