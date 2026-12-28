import { NextResponse } from "next/server";
import { InternshipStatus } from "@prisma/client";
import { handleApiError, requireApiUser } from "@/lib/permissions";
import { parseEnum } from "@/lib/utils/query";
import { getAdminAnalytics } from "@/services/analytics.service";

export async function GET(req: Request) {
  try {
    await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const { searchParams } = new URL(req.url);

    const data = await getAdminAnalytics({
      academicYearId: searchParams.get("academicYearId") || undefined,
      semesterId: searchParams.get("semesterId") || undefined,
      department: searchParams.get("department") || undefined,
      companyId: searchParams.get("companyId") || undefined,
      status: parseEnum(InternshipStatus, searchParams.get("status")),
    });

    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}
