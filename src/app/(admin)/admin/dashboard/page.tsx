import {
  AdminDashboardClient,
  type RecentActivityItem,
} from "@/components/admin/dashboard-client";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPage } from "@/lib/permissions";
import { getAdminAnalytics } from "@/services/analytics.service";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireAdminPage();

  const [initialData, academicYears, companies, logs] = await Promise.all([
    getAdminAnalytics(),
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
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        actor: { select: { name: true } },
      },
    }),
  ]);

  const recentActivities: RecentActivityItem[] = logs.map((l) => ({
    id: l.id,
    action: l.action,
    entityType: l.entityType,
    actorName: l.actor?.name ?? "System",
    createdAt: l.createdAt.toISOString(),
  }));

  return (
    <AdminDashboardClient
      initialData={initialData}
      filterOptions={{ academicYears, companies }}
      recentActivities={recentActivities}
    />
  );
}
