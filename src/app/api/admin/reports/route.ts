import { NextResponse } from "next/server";
import type { WeeklyReportStatus } from "@prisma/client";
import { handleApiError, requireApiUser } from "@/lib/permissions";
import { queryAdminReports } from "@/services/admin-queries.service";

export async function GET(req: Request) {
  try {
    await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const { searchParams } = new URL(req.url);

    const data = await queryAdminReports({
      search: searchParams.get("search") ?? "",
      companyId: searchParams.get("companyId") || undefined,
      weekNumber: searchParams.get("weekNumber")
        ? Number(searchParams.get("weekNumber"))
        : undefined,
      status: (searchParams.get("status") || undefined) as
        | WeeklyReportStatus
        | undefined,
      page: Number(searchParams.get("page") ?? "1"),
      pageSize: Number(searchParams.get("pageSize") ?? "15"),
    });

    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}
