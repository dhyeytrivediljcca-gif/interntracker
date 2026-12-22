import { prisma } from "@/lib/db/prisma";

export async function getStudentProfilePageData(userId: string) {
  const [profile, academicYears] = await Promise.all([
    prisma.studentProfile.findUnique({
      where: { userId },
      select: {
        id: true,
        enrollmentNo: true,
        contactNumber: true,
        course: true,
        department: true,
        academicYearId: true,
        semesterId: true,
        profilePhotoUrl: true,
        isAcademicLocked: true,
        user: {
          select: { id: true, name: true, email: true, emailVerified: true },
        },
        academicYear: { select: { id: true, name: true } },
        semester: { select: { id: true, name: true, number: true } },
      },
    }),
    prisma.academicYear.findMany({
      orderBy: [{ isDefault: "desc" }, { name: "desc" }],
      select: {
        id: true,
        name: true,
        isDefault: true,
        semesters: {
          where: { isActive: true },
          orderBy: { number: "asc" },
          select: { id: true, name: true, number: true },
        },
      },
    }),
  ]);

  return { profile, academicYears };
}
