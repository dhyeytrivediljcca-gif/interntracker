import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, requireApiUser } from "@/lib/permissions";
import { changePasswordSchema } from "@/lib/validations/auth";
import { logAudit } from "@/services/audit.service";

export async function POST(req: Request) {
  try {
    const apiUser = await requireApiUser();
    const body = await req.json().catch(() => null);
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid password fields" },
        { status: 400 }
      );
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: apiUser.id },
      select: { passwordHash: true },
    });
    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const matches = await bcrypt.compare(
      parsed.data.currentPassword,
      dbUser.passwordHash
    );
    if (!matches) {
      return NextResponse.json(
        { error: "Current password is incorrect" },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    await prisma.user.update({
      where: { id: apiUser.id },
      data: { passwordHash },
    });

    await logAudit({
      actorId: apiUser.id,
      action: "PASSWORD_CHANGED",
      entityType: "User",
      entityId: apiUser.id,
    });

    return NextResponse.json({ message: "Password updated successfully." });
  } catch (error) {
    return handleApiError(error);
  }
}
