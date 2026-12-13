import { NextResponse } from "next/server";
import type { InternshipStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, requireApiUser } from "@/lib/permissions";

export async function GET(req: Request) {
  try {
    await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const { searchParams } = new URL(req.url);

    const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
    const pageSize = Math.min(100, Math.max(5, Number(searchParams.get("pageSize") ?? "15")));
    const search = (searchParams.get("search") ?? "").trim();
    const semesterId = searchParams.get("semesterId") || undefined;
    const academicYearId = searchParams.get("academicYearId") || undefined;
    const companyId = searchParams.get("companyId") || undefined;
    const status = (searchParams.get("status") || undefined) as InternshipStatus | undefined;
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortDir = searchParams.get("sortDir") === "asc" ? "asc" : "desc";

    const where: Prisma.StudentProfileWhereInput = {};

    if (search) {
      where.OR = [
        { enrollmentNo: { contains: search, mode: "insensitive" } },
        { user: { name: { contains: search, mode: "insensitive" } } },
        { user: { email: { contains: search, mode: "insensitive" } } },
      ];
    }
    if (semesterId) where.semesterId = semesterId;
    if (academicYearId) where.academicYearId = academicYearId;

    if (companyId || status) {
      const internshipMatch: Prisma.InternshipWhereInput = {};
      if (companyId) internshipMatch.companyId = companyId;
      if (status) internshipMatch.status = status;

      where.AND = [
        {
          OR: [
            { ledInternships: { some: internshipMatch } },
            {
              memberships: {
                some: {
                  invitationStatus: "CONFIRMED",
                  internship: internshipMatch,
                },
              },
            },
          ],
        },
      ];
    }

    let orderBy: Prisma.StudentProfileOrderByWithRelationInput = { createdAt: sortDir };
    if (sortBy === "name") orderBy = { user: { name: sortDir } };
    else if (sortBy === "enrollmentNo") orderBy = { enrollmentNo: sortDir };

    const [total, students] = await Promise.all([
      prisma.studentProfile.count({ where }),
      prisma.studentProfile.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              isActive: true,
              createdAt: true,
            },
          },
          academicYear: { select: { id: true, name: true } },
          semester: { select: { id: true, name: true, number: true } },
          ledInternships: {
            where: { status: { not: "REJECTED" } },
            orderBy: { createdAt: "desc" },
            take: 1,
            include: { company: { select: { id: true, name: true } } },
          },
          memberships: {
            where: {
              invitationStatus: "CONFIRMED",
              internship: { status: { not: "REJECTED" } },
            },
            orderBy: { createdAt: "desc" },
            take: 1,
            include: {
              internship: {
                include: { company: { select: { id: true, name: true } } },
              },
            },
          },
        },
      }),
    ]);

    const items = students.map((s) => {
      const activeInternship =
        s.ledInternships[0] ?? s.memberships[0]?.internship ?? null;
      return {
        id: s.id,
        userId: s.user.id,
        name: s.user.name,
        email: s.user.email,
        isActive: s.user.isActive,
        enrollmentNo: s.enrollmentNo,
        contactNumber: s.contactNumber,
        course: s.course,
        department: s.department,
        isAcademicLocked: s.isAcademicLocked,
        academicYear: s.academicYear,
        semester: s.semester,
        internship: activeInternship
          ? {
              id: activeInternship.id,
              title: activeInternship.title,
              role: activeInternship.role,
              status: activeInternship.status,
              company: activeInternship.company,
            }
          : null,
      };
    });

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
