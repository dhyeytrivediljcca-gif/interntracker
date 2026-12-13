import { NextResponse } from "next/server";
import type { Prisma, WeeklyReportStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, requireApiUser } from "@/lib/permissions";

export async function GET(req: Request) {
  try {
    await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const { searchParams } = new URL(req.url);

    const search = (searchParams.get("search") ?? "").trim();
    const companyId = searchParams.get("companyId") || undefined;
    const weekNumber = searchParams.get("weekNumber")
      ? Number(searchParams.get("weekNumber"))
      : undefined;
    const status = (searchParams.get("status") || undefined) as
      | WeeklyReportStatus
      | undefined;
    const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
    const pageSize = Math.min(
      100,
      Math.max(5, Number(searchParams.get("pageSize") ?? "15"))
    );

    const where: Prisma.WeeklyReportWhereInput = {};
    if (status) where.status = status;
    if (weekNumber && !Number.isNaN(weekNumber)) where.weekNumber = weekNumber;
    if (companyId) where.internship = { companyId };
    if (search) {
      where.OR = [
        { student: { enrollmentNo: { contains: search, mode: "insensitive" } } },
        { student: { user: { name: { contains: search, mode: "insensitive" } } } },
        { internship: { company: { name: { contains: search, mode: "insensitive" } } } },
      ];
    }

    const [total, items] = await Promise.all([
      prisma.weeklyReport.count({ where }),
      prisma.weeklyReport.findMany({
        where,
        orderBy: [{ submittedAt: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          student: {
            include: { user: { select: { id: true, name: true, email: true } } },
          },
          internship: {
            include: {
              company: { select: { id: true, name: true } },
            },
          },
          feedbacks: {
            orderBy: { createdAt: "desc" },
            include: {
              admin: { include: { user: { select: { name: true } } } },
            },
          },
          documents: {
            select: {
              id: true,
              originalName: true,
              mimeType: true,
              sizeBytes: true,
            },
          },
        },
      }),
    ]);

    return NextResponse.json({
      items,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
