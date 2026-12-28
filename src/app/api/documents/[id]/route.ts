import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import {
  handleApiError,
  isAdminRole,
  requireApiUser,
} from "@/lib/permissions";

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

    const content = await prisma.internshipDocumentContent.findUnique({
      where: { documentId: doc.id },
      select: { data: true },
    });
    if (!content) {
      return NextResponse.json(
        { error: "This file is no longer available. Please upload it again." },
        { status: 404 }
      );
    }

    return new NextResponse(new Uint8Array(content.data), {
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
