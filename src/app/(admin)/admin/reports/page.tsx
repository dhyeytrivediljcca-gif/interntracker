import { AdminReportsClient } from "@/components/admin/reports-client";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPage } from "@/lib/permissions";
import { queryAdminReports } from "@/services/admin-queries.service";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requireAdminPage();
  // Notification links point at one report: /admin/reports?reportId=...
  const { reportId } = await searchParams;
  const linkedId = typeof reportId === "string" ? reportId : undefined;

  const [initialData, companies, linked] = await Promise.all([
    queryAdminReports({ page: 1, pageSize: 15 }),
    prisma.company.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    linkedId ? queryAdminReports({ id: linkedId }) : null,
  ]);

  return (
    <AdminReportsClient
      key={linkedId ?? "all"}
      initialData={initialData}
      companies={companies}
      initialReport={linked?.items[0] ?? null}
    />
  );
}
