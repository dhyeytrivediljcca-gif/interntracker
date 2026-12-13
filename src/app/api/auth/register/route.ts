import crypto from "crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { sendEmail } from "@/lib/email";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { sanitizeText } from "@/lib/security/sanitize";
import { registerSchema } from "@/lib/validations/auth";
import { logAudit } from "@/services/audit.service";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req.headers);
    const rate = checkRateLimit(`register:${ip}`, {
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many registration attempts. Please try again in ${rate.retryAfterSeconds}s.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid registration input",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const name = sanitizeText(parsed.data.name);

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email address already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const defaultYear = await prisma.academicYear.findFirst({
      where: { isDefault: true },
    });

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name,
          email,
          passwordHash,
          role: "STUDENT",
          studentProfile: {
            create: {
              academicYearId: defaultYear?.id ?? null,
            },
          },
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      });

      // Link any pending team invitations sent to this email before the student registered
      const profile = await tx.studentProfile.findUnique({
        where: { userId: created.id },
        select: { id: true },
      });
      if (profile) {
        await tx.internshipMember.updateMany({
          where: { email, studentId: null },
          data: { studentId: profile.id },
        });
      }

      return created;
    });

    // Optional email verification token when EMAIL_PROVIDER is configured
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");
    await prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const verifyUrl = `${appUrl}/api/auth/verify-email?token=${rawToken}`;
    await sendEmail({
      to: user.email,
      subject: "Welcome to InternTrack — Verify Your Email",
      text: `Hello ${user.name},\n\nWelcome to InternTrack! Verify your email here: ${verifyUrl}`,
      html: `<p>Hello ${user.name},</p><p>Welcome to <strong>InternTrack</strong>.</p><p><a href="${verifyUrl}">Verify your email address</a></p>`,
    }).catch(() => undefined);

    await logAudit({
      actorId: user.id,
      action: "STUDENT_REGISTERED",
      entityType: "User",
      entityId: user.id,
      ipAddress: ip,
    });

    return NextResponse.json(
      { message: "Registration successful. You can now sign in.", user },
      { status: 201 }
    );
  } catch (error) {
    console.error("[Register Error]", error);
    return NextResponse.json(
      { error: "Unable to complete registration." },
      { status: 500 }
    );
  }
}
