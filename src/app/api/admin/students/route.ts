import { NextResponse } from "next/server";
import { InternshipStatus } from "@prisma/client";
import { handleApiError, requireApiUser } from "@/lib/permissions";
import { parseEnum, parsePositiveInt } from "@/lib/utils/query";
import { queryAdminStudents } from "@/services/admin-queries.service";

export async function GET(req: Request) {
  try {
    await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const { searchParams } = new URL(req.url);

    const data = await queryAdminStudents({
      page: parsePositiveInt(searchParams.get("page"), 1),
      pageSize: parsePositiveInt(searchParams.get("pageSize"), 15),
      search: searchParams.get("search") ?? "",
      semesterId: searchParams.get("semesterId") || undefined,
      academicYearId: searchParams.get("academicYearId") || undefined,
      companyId: searchParams.get("companyId") || undefined,
      status: parseEnum(InternshipStatus, searchParams.get("status")),
      sortBy: searchParams.get("sortBy") || "createdAt",
      sortDir: searchParams.get("sortDir") === "asc" ? "asc" : "desc",
    });

    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}
