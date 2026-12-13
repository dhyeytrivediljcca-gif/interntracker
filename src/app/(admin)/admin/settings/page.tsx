import { AdminSettingsClient } from "@/components/admin/settings-client";
import { requireAdminPage } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const { user } = await requireAdminPage();
  return <AdminSettingsClient currentUserRole={user.role} />;
}
