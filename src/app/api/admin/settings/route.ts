import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, requireApiUser } from "@/lib/permissions";
import { createAdminSchema } from "@/lib/validations/admin";
import { logAudit } from "@/services/audit.service";

const settingsUpdateSchema = z.object({
  collegeName: z.string().trim().min(2).max(160),
  weeklyReportDeadlineDay: z.string().trim().min(2).max(20),
  allowStudentSelfRegistration: z.boolean(),
});

export async function GET() {
  try {
    await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const [rawSettings, adminUsers] = await Promise.all([
      prisma.systemSetting.findMany(),
      prisma.user.findMany({
        where: { role: { in: ["ADMIN", "SUPER_ADMIN"] } },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          lastLoginAt: true,
          adminProfile: {
            select: {
              employeeCode: true,
              department: true,
              designation: true,
            },
          },
        },
      }),
    ]);

    const settingsMap = Object.fromEntries(
      rawSettings.map((s) => [s.key, s.value])
    );

    return NextResponse.json({
      settings: {
        collegeName: settingsMap.collegeName ?? "Engineering College Internship Cell",
        weeklyReportDeadlineDay: settingsMap.weeklyReportDeadlineDay ?? "Sunday",
        allowStudentSelfRegistration:
          (settingsMap.allowStudentSelfRegistration ?? "true") === "true",
      },
      adminUsers,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireApiUser(["SUPER_ADMIN"]);
    const body = await req.json().catch(() => null);
    const parsed = settingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid settings data" }, { status: 400 });
    }

    const entries: Array<[string, string]> = [
      ["collegeName", parsed.data.collegeName],
      ["weeklyReportDeadlineDay", parsed.data.weeklyReportDeadlineDay],
      [
        "allowStudentSelfRegistration",
        String(parsed.data.allowStudentSelfRegistration),
      ],
    ];

    await prisma.$transaction(
      entries.map(([key, value]) =>
        prisma.systemSetting.upsert({
          where: { key },
          update: { value },
          create: { key, value },
        })
      )
    );

    await logAudit({
      actorId: admin.id,
      action: "SYSTEM_SETTINGS_UPDATED",
      entityType: "SystemSetting",
      entityId: "global",
      metadata: parsed.data,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const superAdmin = await requireApiUser(["SUPER_ADMIN"]);
    const body = await req.json().catch(() => null);
    const parsed = createAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid admin account data" },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email: parsed.data.email },
    });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const created = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash,
        role: parsed.data.role,
        emailVerified: new Date(),
        adminProfile: {
          create: {
            employeeCode: parsed.data.employeeCode || null,
            department: parsed.data.department || null,
            designation: parsed.data.designation || null,
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    await logAudit({
      actorId: superAdmin.id,
      action: "ADMIN_ACCOUNT_CREATED",
      entityType: "User",
      entityId: created.id,
      metadata: { role: created.role, email: created.email },
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
