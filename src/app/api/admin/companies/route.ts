import { NextResponse } from "next/server";
import { handleApiError, requireApiUser } from "@/lib/permissions";
import { queryAdminCompanies } from "@/services/admin-queries.service";

export async function GET(req: Request) {
  try {
    await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const { searchParams } = new URL(req.url);
    const companies = await queryAdminCompanies({
      search: searchParams.get("search") ?? "",
      verified: searchParams.get("verified"),
    });

    return NextResponse.json({ companies });
  } catch (error) {
    return handleApiError(error);
  }
}
