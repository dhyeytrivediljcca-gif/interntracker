import { AnalyticsHubClient } from "@/components/admin/analytics-hub-client";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPage } from "@/lib/permissions";
import { getAdminAnalytics } from "@/services/analytics.service";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  await requireAdminPage();

  const [analytics, academicYears, companies] = await Promise.all([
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
  ]);

  return (
    <AnalyticsHubClient
      initialCharts={analytics.charts}
      academicYears={academicYears}
      companies={companies}
    />
  );
}
