import { NextResponse } from "next/server";
import { handleApiError, HttpError, requireApiUser } from "@/lib/permissions";
import { internshipRegistrationSchema } from "@/lib/validations/internship";
import {
  getStudentCurrentInternship,
  registerOrUpdateInternship,
} from "@/services/internship.service";

export async function GET() {
  try {
    const apiUser = await requireApiUser(["STUDENT"]);
    if (!apiUser.studentProfile) {
      return NextResponse.json({ internship: null });
    }
    const internship = await getStudentCurrentInternship(
      apiUser.studentProfile.id
    );
    return NextResponse.json({ internship });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const apiUser = await requireApiUser(["STUDENT"]);
    if (!apiUser.studentProfile) {
      throw new HttpError(400, "Complete your student profile first.");
    }

    const body = await req.json().catch(() => null);
    const parsed = internshipRegistrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid internship registration data",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const internship = await registerOrUpdateInternship({
      actorUserId: apiUser.id,
      studentProfileId: apiUser.studentProfile.id,
      input: parsed.data,
    });

    return NextResponse.json({ internship }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && !(error instanceof HttpError)) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return handleApiError(error);
  }
}
