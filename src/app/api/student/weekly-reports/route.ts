import { NextResponse } from "next/server";
import { handleApiError, HttpError, requireApiUser } from "@/lib/permissions";
import { weeklyReportSchema } from "@/lib/validations/weekly-report";
import {
  getStudentWeeklyReportingContext,
  upsertStudentWeeklyReport,
} from "@/services/weekly-report.service";

export async function GET() {
  try {
    const apiUser = await requireApiUser(["STUDENT"]);
    if (!apiUser.studentProfile) {
      return NextResponse.json({ internship: null, currentWeek: 1, slots: [] });
    }
    const data = await getStudentWeeklyReportingContext(apiUser.studentProfile.id);
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const apiUser = await requireApiUser(["STUDENT"]);
    if (!apiUser.studentProfile) {
      throw new HttpError(400, "Student profile not found.");
    }

    const body = await req.json().catch(() => null);
    const parsed = weeklyReportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid weekly report data",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const report = await upsertStudentWeeklyReport({
      actorUserId: apiUser.id,
      actorName: apiUser.name,
      studentProfileId: apiUser.studentProfile.id,
      input: parsed.data,
    });

    return NextResponse.json({ report }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && !(error instanceof HttpError)) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return handleApiError(error);
  }
}
