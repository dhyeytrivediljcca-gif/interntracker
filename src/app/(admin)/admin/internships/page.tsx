import { InternshipsClient } from "@/components/admin/internships-client";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPage } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function AdminInternshipsPage() {
  await requireAdminPage();

  const [academicYears, companies] = await Promise.all([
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
    <InternshipsClient academicYears={academicYears} companies={companies} />
  );
}
