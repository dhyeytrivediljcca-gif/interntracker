import { CompaniesClient } from "@/components/admin/companies-client";
import { requireAdminPage } from "@/lib/permissions";
import { queryAdminCompanies } from "@/services/admin-queries.service";

export const dynamic = "force-dynamic";

export default async function AdminCompaniesPage() {
  await requireAdminPage();
  const initialCompanies = await queryAdminCompanies();
  return <CompaniesClient initialCompanies={initialCompanies} />;
}
