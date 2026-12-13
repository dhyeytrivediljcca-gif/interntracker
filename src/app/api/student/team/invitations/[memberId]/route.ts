import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError, HttpError, requireApiUser } from "@/lib/permissions";
import { respondToTeamInvitation } from "@/services/internship.service";

const decisionSchema = z.object({
  decision: z.enum(["CONFIRMED", "DECLINED"]),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ memberId: string }> }
) {
  try {
    const apiUser = await requireApiUser(["STUDENT"]);
    if (!apiUser.studentProfile) {
      throw new HttpError(400, "Student profile not found.");
    }
    const { memberId } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = decisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid decision" }, { status: 400 });
    }

    const member = await respondToTeamInvitation({
      actorUserId: apiUser.id,
      studentProfileId: apiUser.studentProfile.id,
      memberId,
      decision: parsed.data.decision,
    });

    return NextResponse.json({ member });
  } catch (error) {
    if (error instanceof Error && !(error instanceof HttpError)) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return handleApiError(error);
  }
}
