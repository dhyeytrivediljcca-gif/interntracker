import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, requireApiUser } from "@/lib/permissions";
import { semesterSchema } from "@/lib/validations/admin";
import { logAudit } from "@/services/audit.service";

const toggleSemesterSchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean(),
});

export async function POST(req: Request) {
  try {
    const admin = await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const body = await req.json().catch(() => null);
    const parsed = semesterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid semester data" },
        { status: 400 }
      );
    }

    const semester = await prisma.semester.create({
      data: parsed.data,
    });

    await logAudit({
      actorId: admin.id,
      action: "SEMESTER_CREATED",
      entityType: "Semester",
      entityId: semester.id,
      metadata: parsed.data,
    });

    return NextResponse.json({ semester }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const body = await req.json().catch(() => null);
    const parsed = toggleSemesterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const semester = await prisma.semester.update({
      where: { id: parsed.data.id },
      data: { isActive: parsed.data.isActive },
    });

    await logAudit({
      actorId: admin.id,
      action: "SEMESTER_UPDATED",
      entityType: "Semester",
      entityId: semester.id,
      metadata: { isActive: parsed.data.isActive },
    });

    return NextResponse.json({ semester });
  } catch (error) {
    return handleApiError(error);
  }
}
