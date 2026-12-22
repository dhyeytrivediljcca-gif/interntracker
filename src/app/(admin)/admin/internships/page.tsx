import { InternshipsClient } from "@/components/admin/internships-client";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPage } from "@/lib/permissions";
import { queryAdminInternships } from "@/services/admin-queries.service";

export const dynamic = "force-dynamic";

export default async function AdminInternshipsPage() {
  await requireAdminPage();

  const [initialData, academicYears, companies] = await Promise.all([
    queryAdminInternships({ page: 1, pageSize: 15 }),
    prisma.academicYear.findMany({
      orderBy: [{ isDefault: "desc" }, { name: "desc" }],
      select: {
        id: true,
        name: true,
        semesters: {
          orderBy: { number: "asc" },
          select: { id: true, name: true },
        },
      },
    }),
    prisma.company.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <InternshipsClient
      initialData={initialData}
      academicYears={academicYears}
      companies={companies}
    />
  );
}
