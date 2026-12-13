import { NextResponse } from "next/server";
import type { InternshipStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, requireApiUser } from "@/lib/permissions";

export async function GET(req: Request) {
  try {
    await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") ?? "").trim();
    const status = (searchParams.get("status") || undefined) as InternshipStatus | undefined;
    const academicYearId = searchParams.get("academicYearId") || undefined;
    const semesterId = searchParams.get("semesterId") || undefined;
    const companyId = searchParams.get("companyId") || undefined;
    const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
    const pageSize = Math.min(100, Math.max(5, Number(searchParams.get("pageSize") ?? "15")));

    const where: Prisma.InternshipWhereInput = {};
    if (status) where.status = status;
    if (academicYearId) where.academicYearId = academicYearId;
    if (semesterId) where.semesterId = semesterId;
    if (companyId) where.companyId = companyId;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { role: { contains: search, mode: "insensitive" } },
        { company: { name: { contains: search, mode: "insensitive" } } },
        { leader: { enrollmentNo: { contains: search, mode: "insensitive" } } },
        { leader: { user: { name: { contains: search, mode: "insensitive" } } } },
      ];
    }

    const [total, items] = await Promise.all([
      prisma.internship.count({ where }),
      prisma.internship.findMany({
        where,
        orderBy: [{ submittedAt: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          company: { select: { id: true, name: true } },
          academicYear: { select: { id: true, name: true } },
          semester: { select: { id: true, name: true } },
          leader: {
            include: { user: { select: { name: true, email: true } } },
          },
          members: { select: { id: true, invitationStatus: true } },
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
