import crypto from "crypto";
import { NextResponse } from "next/server";
import type { DocumentType } from "@prisma/client";
import { SITE_CONFIG } from "@/config/site";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, requireApiUser } from "@/lib/permissions";
import { sanitizeFilename } from "@/lib/security/sanitize";
import { verifyFileSignature } from "@/lib/storage";

const ALLOWED_DOC_TYPES: DocumentType[] = [
  "OFFER_LETTER",
  "WEEKLY_REPORT_ATTACHMENT",
  "COMPLETION_CERTIFICATE",
  "OTHER",
];

export async function POST(req: Request) {
  try {
    const user = await requireApiUser();
    const formData = await req.formData();
    const file = formData.get("file");
    const rawType = String(formData.get("documentType") ?? "OTHER");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File is required" }, { status: 400 });
    }

    if (!ALLOWED_DOC_TYPES.includes(rawType as DocumentType)) {
      return NextResponse.json(
        { error: "Invalid document type" },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > SITE_CONFIG.maxUploadBytes) {
      return NextResponse.json(
        { error: `File size must be between 1 byte and ${SITE_CONFIG.maxUploadLabel}.` },
        { status: 400 }
      );
    }

    if (
      !(SITE_CONFIG.allowedUploadMimeTypes as readonly string[]).includes(
        file.type
      )
    ) {
      return NextResponse.json(
        { error: "Only PDF, PNG, JPEG, and WebP files are permitted." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!verifyFileSignature(buffer, file.type)) {
      return NextResponse.json(
        { error: "File content does not match its declared file type." },
        { status: 400 }
      );
    }

    const folderMap: Record<
      DocumentType,
      "offer-letters" | "weekly-reports" | "certificates" | "other"
    > = {
      OFFER_LETTER: "offer-letters",
      WEEKLY_REPORT_ATTACHMENT: "weekly-reports",
      COMPLETION_CERTIFICATE: "certificates",
      OTHER: "other",
    };

    const documentType = rawType as DocumentType;
    const originalName = sanitizeFilename(file.name);

    // The nested create writes metadata and file bytes in one transaction
    const doc = await prisma.internshipDocument.create({
      data: {
        uploadedById: user.id,
        documentType,
        originalName,
        storageKey: `${folderMap[documentType]}/${crypto.randomUUID()}-${originalName}`,
        mimeType: file.type,
        sizeBytes: buffer.byteLength,
        content: { create: { data: buffer } },
      },
      select: {
        id: true,
        documentType: true,
        originalName: true,
        mimeType: true,
        sizeBytes: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ document: doc }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
