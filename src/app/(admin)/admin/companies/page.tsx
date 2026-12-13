import { CompaniesClient } from "@/components/admin/companies-client";
import { requireAdminPage } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function AdminCompaniesPage() {
  await requireAdminPage();
  return <CompaniesClient />;
}
