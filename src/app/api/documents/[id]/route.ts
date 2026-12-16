import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import {
  handleApiError,
  isAdminRole,
  requireApiUser,
} from "@/lib/permissions";
import { readPrivateFile } from "@/lib/storage";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireApiUser();
    const { id } = await context.params;

    const doc = await prisma.internshipDocument.findUnique({
      where: { id },
      include: {
        internship: {
          include: {
            members: {
              where: { invitationStatus: "CONFIRMED" },
              select: { studentId: true },
            },
          },
        },
        weeklyReport: {
          select: { studentId: true },
        },
      },
    });

    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const adminAllowed = isAdminRole(user.role);
    const studentId = user.studentProfile?.id;
    const isUploader = doc.uploadedById === user.id;
    const isInternshipParticipant =
      Boolean(studentId) &&
      (doc.internship?.studentId === studentId ||
        doc.internship?.members.some((m) => m.studentId === studentId) ||
        doc.weeklyReport?.studentId === studentId);

    if (!adminAllowed && !isUploader && !isInternshipParticipant) {
      return NextResponse.json(
        { error: "Forbidden: you cannot access this private document" },
        { status: 403 }
      );
    }

    let fileBuffer: Buffer;
    try {
      fileBuffer = await readPrivateFile(doc.storageKey);
    } catch {
      return NextResponse.json(
        { error: "Uploaded file is no longer available on this server." },
        { status: 404 }
      );
    }

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": doc.mimeType,
        "Content-Disposition": `inline; filename="${doc.originalName}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
