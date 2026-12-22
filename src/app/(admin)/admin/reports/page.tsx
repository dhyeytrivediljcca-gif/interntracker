import { AdminReportsClient } from "@/components/admin/reports-client";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPage } from "@/lib/permissions";
import { queryAdminReports } from "@/services/admin-queries.service";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  await requireAdminPage();
  const [initialData, companies] = await Promise.all([
    queryAdminReports({ page: 1, pageSize: 15 }),
    prisma.company.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return <AdminReportsClient initialData={initialData} companies={companies} />;
}
