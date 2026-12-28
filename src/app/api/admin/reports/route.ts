import { NextResponse } from "next/server";
import { WeeklyReportStatus } from "@prisma/client";
import { handleApiError, requireApiUser } from "@/lib/permissions";
import { parseEnum, parsePositiveInt } from "@/lib/utils/query";
import { queryAdminReports } from "@/services/admin-queries.service";

export async function GET(req: Request) {
  try {
    await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const { searchParams } = new URL(req.url);

    const data = await queryAdminReports({
      search: searchParams.get("search") ?? "",
      companyId: searchParams.get("companyId") || undefined,
      weekNumber: parsePositiveInt(searchParams.get("weekNumber"), 0) || undefined,
      status: parseEnum(WeeklyReportStatus, searchParams.get("status")),
      page: parsePositiveInt(searchParams.get("page"), 1),
      pageSize: parsePositiveInt(searchParams.get("pageSize"), 15),
    });

    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}
