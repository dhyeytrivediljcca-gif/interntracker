import type { InternshipStatus, Prisma, WeeklyReportStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export async function queryAdminStudents(filters: {
  page?: number;
  pageSize?: number;
  search?: string;
  semesterId?: string;
  academicYearId?: string;
  companyId?: string;
  status?: InternshipStatus;
  sortBy?: string;
  sortDir?: "asc" | "desc";
} = {}) {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(100, Math.max(5, filters.pageSize ?? 15));
  const search = (filters.search ?? "").trim();
  const sortBy = filters.sortBy || "createdAt";
  const sortDir = filters.sortDir === "asc" ? "asc" : "desc";

  const where: Prisma.StudentProfileWhereInput = {};
  if (search) {
    where.OR = [
      { enrollmentNo: { contains: search, mode: "insensitive" } },
      { user: { name: { contains: search, mode: "insensitive" } } },
      { user: { email: { contains: search, mode: "insensitive" } } },
    ];
  }
  if (filters.semesterId) where.semesterId = filters.semesterId;
  if (filters.academicYearId) where.academicYearId = filters.academicYearId;

  if (filters.companyId || filters.status) {
    const internshipMatch: Prisma.InternshipWhereInput = {};
    if (filters.companyId) internshipMatch.companyId = filters.companyId;
    if (filters.status) internshipMatch.status = filters.status;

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
      select: {
        id: true,
        enrollmentNo: true,
        contactNumber: true,
        course: true,
        department: true,
        isAcademicLocked: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            isActive: true,
          },
        },
        academicYear: { select: { id: true, name: true } },
        semester: { select: { id: true, name: true } },
        ledInternships: {
          where: { status: { not: "REJECTED" } },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            id: true,
            title: true,
            role: true,
            status: true,
            company: { select: { id: true, name: true } },
          },
        },
        memberships: {
          where: {
            invitationStatus: "CONFIRMED",
            internship: { status: { not: "REJECTED" } },
          },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            internship: {
              select: {
                id: true,
                title: true,
                role: true,
                status: true,
                company: { select: { id: true, name: true } },
              },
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

  return {
    items,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    },
  };
}

export async function queryAdminInternships(filters: {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: InternshipStatus;
  academicYearId?: string;
  semesterId?: string;
  companyId?: string;
} = {}) {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(100, Math.max(5, filters.pageSize ?? 15));
  const search = (filters.search ?? "").trim();

  const where: Prisma.InternshipWhereInput = {};
  if (filters.status) where.status = filters.status;
  if (filters.academicYearId) where.academicYearId = filters.academicYearId;
  if (filters.semesterId) where.semesterId = filters.semesterId;
  if (filters.companyId) where.companyId = filters.companyId;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { role: { contains: search, mode: "insensitive" } },
      { company: { name: { contains: search, mode: "insensitive" } } },
      { leader: { enrollmentNo: { contains: search, mode: "insensitive" } } },
      { leader: { user: { name: { contains: search, mode: "insensitive" } } } },
    ];
  }

  const [total, rawItems] = await Promise.all([
    prisma.internship.count({ where }),
    prisma.internship.findMany({
      where,
      orderBy: [{ submittedAt: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        title: true,
        role: true,
        type: true,
        mode: true,
        status: true,
        startDate: true,
        endDate: true,
        company: { select: { id: true, name: true } },
        academicYear: { select: { id: true, name: true } },
        semester: { select: { id: true, name: true } },
        leader: {
          select: {
            enrollmentNo: true,
            user: { select: { name: true, email: true } },
          },
        },
        members: { select: { id: true, invitationStatus: true } },
      },
    }),
  ]);

  const items = rawItems.map((item) => ({
    ...item,
    startDate: item.startDate.toISOString(),
    endDate: item.endDate.toISOString(),
  }));

  return {
    items,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    },
  };
}

export async function queryAdminReports(filters: {
  id?: string;
  page?: number;
  pageSize?: number;
  search?: string;
  companyId?: string;
  weekNumber?: number;
  status?: WeeklyReportStatus;
} = {}) {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(100, Math.max(5, filters.pageSize ?? 15));
  const search = (filters.search ?? "").trim();

  const where: Prisma.WeeklyReportWhereInput = {};
  if (filters.id) where.id = filters.id;
  if (filters.status) where.status = filters.status;
  if (filters.weekNumber && !Number.isNaN(filters.weekNumber)) {
    where.weekNumber = filters.weekNumber;
  }
  if (filters.companyId) where.internship = { companyId: filters.companyId };
  if (search) {
    where.OR = [
      { student: { enrollmentNo: { contains: search, mode: "insensitive" } } },
      { student: { user: { name: { contains: search, mode: "insensitive" } } } },
      {
        internship: {
          company: { name: { contains: search, mode: "insensitive" } },
        },
      },
    ];
  }

  const [total, rawItems] = await Promise.all([
    prisma.weeklyReport.count({ where }),
    prisma.weeklyReport.findMany({
      where,
      orderBy: [{ submittedAt: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        weekNumber: true,
        weekStartDate: true,
        weekEndDate: true,
        tasksAssigned: true,
        activitiesPerformed: true,
        keyLearnings: true,
        additionalRemarks: true,
        status: true,
        isLocked: true,
        submittedAt: true,
        student: {
          select: {
            enrollmentNo: true,
            user: { select: { id: true, name: true, email: true } },
          },
        },
        internship: {
          select: {
            id: true,
            title: true,
            company: { select: { id: true, name: true } },
          },
        },
        feedbacks: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            decision: true,
            comment: true,
            createdAt: true,
            admin: { select: { user: { select: { name: true } } } },
          },
        },
        documents: {
          select: {
            id: true,
            originalName: true,
          },
        },
      },
    }),
  ]);

  const items = rawItems.map((r) => ({
    ...r,
    weekStartDate: r.weekStartDate.toISOString(),
    weekEndDate: r.weekEndDate.toISOString(),
    submittedAt: r.submittedAt ? r.submittedAt.toISOString() : null,
    feedbacks: r.feedbacks.map((f) => ({
      ...f,
      createdAt: f.createdAt.toISOString(),
    })),
  }));

  return {
    items,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    },
  };
}

export async function queryAdminCompanies(filters: {
  search?: string;
  verified?: string | null;
} = {}) {
  const search = (filters.search ?? "").trim();
  const companies = await prisma.company.findMany({
    where: {
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { address: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(filters.verified === "true"
        ? { isVerified: true }
        : filters.verified === "false"
          ? { isVerified: false }
          : {}),
    },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      address: true,
      phone: true,
      email: true,
      website: true,
      contactPerson: true,
      contactPersonPhone: true,
      contactPersonEmail: true,
      registrationDate: true,
      isVerified: true,
      internships: {
        select: {
          status: true,
          endDate: true,
          _count: {
            select: {
              members: { where: { invitationStatus: "CONFIRMED" } },
            },
          },
        },
      },
    },
  });

  const now = new Date();
  return companies.map((company) => {
    let activeInternships = 0;
    let completedInternships = 0;
    let pendingInternships = 0;
    let totalStudents = 0;

    for (const internship of company.internships) {
      totalStudents += Math.max(1, internship._count.members);

      if (
        internship.status === "COMPLETED" ||
        (internship.status === "APPROVED" && internship.endDate < now)
      ) {
        completedInternships += 1;
      } else if (internship.status === "APPROVED") {
        activeInternships += 1;
      } else if (
        internship.status === "SUBMITTED" ||
        internship.status === "UNDER_REVIEW"
      ) {
        pendingInternships += 1;
      }
    }

    return {
      id: company.id,
      name: company.name,
      address: company.address,
      phone: company.phone,
      email: company.email,
      website: company.website,
      contactPerson: company.contactPerson,
      contactPersonPhone: company.contactPersonPhone,
      contactPersonEmail: company.contactPersonEmail,
      registrationDate: company.registrationDate
        ? company.registrationDate.toISOString()
        : null,
      isVerified: company.isVerified,
      internshipCount: company.internships.length,
      totalStudents,
      activeInternships,
      completedInternships,
      pendingInternships,
    };
  });
}

export async function getAdminSettingsOverview() {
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

  const settingsMap = Object.fromEntries(rawSettings.map((s) => [s.key, s.value]));

  return {
    settings: {
      collegeName: settingsMap.collegeName ?? "Engineering College Internship Cell",
      weeklyReportDeadlineDay: settingsMap.weeklyReportDeadlineDay ?? "Sunday",
      allowStudentSelfRegistration:
        (settingsMap.allowStudentSelfRegistration ?? "true") === "true",
    },
    adminUsers,
  };
}
