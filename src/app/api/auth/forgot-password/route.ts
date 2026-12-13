import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { sendEmail } from "@/lib/email";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { logAudit } from "@/services/audit.service";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req.headers);
    const rate = checkRateLimit(`forgot:${ip}`, {
      limit: 6,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many requests. Please try again in ${rate.retryAfterSeconds}s.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Valid email is required" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true, isActive: true },
    });

    let devPreviewUrl: string | undefined;

    if (user && user.isActive) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");

      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
        },
      });

      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
      const resetUrl = `${appUrl}/reset-password?token=${rawToken}`;

      await sendEmail({
        to: user.email,
        subject: "InternTrack Password Reset",
        text: `Hello ${user.name},\n\nReset your InternTrack password using this link (valid for 1 hour): ${resetUrl}`,
        html: `<p>Hello ${user.name},</p><p>Click below to reset your InternTrack password (valid for 1 hour):</p><p><a href="${resetUrl}">Reset Password</a></p>`,
      });

      if ((process.env.EMAIL_PROVIDER ?? "console") === "console") {
        devPreviewUrl = resetUrl;
      }

      await logAudit({
        actorId: user.id,
        action: "PASSWORD_RESET_REQUESTED",
        entityType: "User",
        entityId: user.id,
        ipAddress: ip,
      });
    }

    // Always return generic success message to prevent user enumeration
    return NextResponse.json({
      message:
        "If an account exists for that email address, a password reset link has been sent.",
      ...(process.env.NODE_ENV !== "production" && devPreviewUrl
        ? { devPreviewUrl }
        : {}),
    });
  } catch (error) {
    console.error("[ForgotPassword Error]", error);
    return NextResponse.json(
      { error: "Unable to process password reset request." },
      { status: 500 }
    );
  }
}
