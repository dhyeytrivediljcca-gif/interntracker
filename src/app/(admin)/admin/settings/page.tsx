import { AdminSettingsClient } from "@/components/admin/settings-client";
import { requireAdminPage } from "@/lib/permissions";
import { getAdminSettingsOverview } from "@/services/admin-queries.service";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [{ user }, initialData] = await Promise.all([
    requireAdminPage(),
    getAdminSettingsOverview(),
  ]);
  return (
    <AdminSettingsClient
      currentUserRole={user.role}
      initialData={initialData}
    />
  );
}
