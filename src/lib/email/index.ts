import nodemailer from "nodemailer";

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface EmailSendResult {
  sent: boolean;
  provider: string;
  reason?: string;
}

/**
 * Dispatches transactional emails when EMAIL_PROVIDER is configured ("resend" or "smtp").
 * Defaults to "console" in local development so workflows remain functional without credentials.
 */
export async function sendEmail(payload: EmailPayload): Promise<EmailSendResult> {
  const provider = (process.env.EMAIL_PROVIDER ?? "console").toLowerCase();
  const from = process.env.EMAIL_FROM ?? "InternTrack <noreply@college.edu>";

  if (provider === "resend") {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return {
        sent: false,
        provider: "resend",
        reason: "RESEND_API_KEY is not configured",
      };
    }
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [payload.to],
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
      }),
    });
    if (!res.ok) {
      const errorText = await res.text().catch(() => "Unknown error");
      return { sent: false, provider: "resend", reason: errorText };
    }
    return { sent: true, provider: "resend" };
  }

  if (provider === "smtp") {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT ?? "587");
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    if (!host || !user || !pass) {
      return {
        sent: false,
        provider: "smtp",
        reason: "SMTP_HOST, SMTP_USER, or SMTP_PASS is not configured",
      };
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: process.env.SMTP_SECURE === "true" || port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
    });

    return { sent: true, provider: "smtp" };
  }

  if (process.env.NODE_ENV !== "production") {
    console.info(`[InternTrack Email:console] To=${payload.to} | Subject=${payload.subject}`);
  }
  return { sent: true, provider: "console" };
}
