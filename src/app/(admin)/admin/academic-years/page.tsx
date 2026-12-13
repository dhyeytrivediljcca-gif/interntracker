import { AcademicYearsClient } from "@/components/admin/academic-years-client";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPage } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function AdminAcademicYearsPage() {
  await requireAdminPage();

  const years = await prisma.academicYear.findMany({
    orderBy: [{ isDefault: "desc" }, { name: "desc" }],
    include: {
      semesters: { orderBy: { number: "asc" } },
    },
  });

  return (
    <AcademicYearsClient
      initialYears={years.map((y) => ({
        id: y.id,
        name: y.name,
        startDate: y.startDate.toISOString(),
        endDate: y.endDate.toISOString(),
        isActive: y.isActive,
        isDefault: y.isDefault,
        semesters: y.semesters,
      }))}
    />
  );
}
