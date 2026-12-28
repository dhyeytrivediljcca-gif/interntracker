import { NextResponse } from "next/server";
import { InternshipStatus } from "@prisma/client";
import { handleApiError, requireApiUser } from "@/lib/permissions";
import { parseEnum, parsePositiveInt } from "@/lib/utils/query";
import { queryAdminInternships } from "@/services/admin-queries.service";

export async function GET(req: Request) {
  try {
    await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const { searchParams } = new URL(req.url);
    const data = await queryAdminInternships({
      search: searchParams.get("search") ?? "",
      status: parseEnum(InternshipStatus, searchParams.get("status")),
      academicYearId: searchParams.get("academicYearId") || undefined,
      semesterId: searchParams.get("semesterId") || undefined,
      companyId: searchParams.get("companyId") || undefined,
      page: parsePositiveInt(searchParams.get("page"), 1),
      pageSize: parsePositiveInt(searchParams.get("pageSize"), 15),
    });

    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}
