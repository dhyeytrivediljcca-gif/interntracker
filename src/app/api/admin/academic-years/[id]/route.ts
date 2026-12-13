import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, requireApiUser } from "@/lib/permissions";
import { logAudit } from "@/services/audit.service";

const patchYearSchema = z.object({
  isActive: z.boolean().optional(),
  isDefault: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = patchYearSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (parsed.data.isDefault) {
        await tx.academicYear.updateMany({ data: { isDefault: false } });
      }
      if (parsed.data.isActive) {
        await tx.academicYear.updateMany({ data: { isActive: false } });
      }
      return tx.academicYear.update({
        where: { id },
        data: parsed.data,
      });
    });

    await logAudit({
      actorId: admin.id,
      action: "ACADEMIC_YEAR_UPDATED",
      entityType: "AcademicYear",
      entityId: updated.id,
      metadata: parsed.data,
    });

    return NextResponse.json({ academicYear: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
