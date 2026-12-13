import { AdminReportsClient } from "@/components/admin/reports-client";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPage } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  await requireAdminPage();
  const companies = await prisma.company.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return <AdminReportsClient companies={companies} />;
}
